import { generateText, Output } from 'ai'
import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'
import { type TipoEstudio, type LecturaIA, TIPO_ESTUDIO_LABELS } from '@/lib/types/database'

const hallazgoSchema = z.object({
  ubicacion: z.string().describe('Ubicación anatómica del hallazgo (ej: Molar 36, Zona periapical 11)'),
  descripcion: z.string().describe('Descripción detallada del hallazgo radiográfico'),
  severidad: z.enum(['leve', 'moderado', 'severo']).describe('Severidad clínica del hallazgo'),
  tipo: z.string().describe('Tipo de patología o hallazgo (caries, lesión periapical, reabsorción, etc.)')
})

const areaAtencionSchema = z.object({
  zona: z.string().describe('Zona anatómica que requiere atención'),
  descripcion: z.string().describe('Descripción del motivo de atención'),
  prioridad: z.number().min(1).max(5).describe('Prioridad de atención (1 = más urgente)')
})

const lecturaIASchema = z.object({
  hallazgos: z.array(hallazgoSchema).describe('Lista de hallazgos radiográficos identificados'),
  diagnostico_presuntivo: z.string().describe('Diagnóstico presuntivo basado en los hallazgos'),
  recomendaciones: z.array(z.string()).describe('Recomendaciones de tratamiento o estudios adicionales'),
  nivel_urgencia: z.enum(['bajo', 'medio', 'alto', 'urgente']).describe('Nivel de urgencia clínica'),
  areas_atencion: z.array(areaAtencionSchema).describe('Áreas que requieren atención prioritaria'),
  notas_adicionales: z.string().nullable().describe('Notas adicionales del análisis')
})

// RAG: Fetch similar previous cases for context
async function getSimilarCases(supabase: Awaited<ReturnType<typeof createClient>>, tipoEstudio: TipoEstudio, limit = 3) {
  const { data: cases } = await supabase
    .from('casos_radiograficos')
    .select('tipo_estudio, lectura_ia, correccion_odontologo, diagnostico_final, hallazgos_clave')
    .eq('tipo_estudio', tipoEstudio)
    .not('correccion_odontologo', 'is', null)
    .order('created_at', { ascending: false })
    .limit(limit)

  return cases || []
}

function buildRAGContext(similarCases: Array<{
  tipo_estudio: string
  lectura_ia: LecturaIA | null
  correccion_odontologo: unknown
  diagnostico_final: string | null
  hallazgos_clave: string[] | null
}>) {
  if (similarCases.length === 0) return ''

  let context = '\n\n## CASOS PREVIOS CORREGIDOS POR EL ODONTÓLOGO (usar como referencia de aprendizaje):\n'
  
  similarCases.forEach((caso, index) => {
    context += `\n### Caso ${index + 1}:\n`
    if (caso.lectura_ia) {
      context += `- Diagnóstico IA original: ${caso.lectura_ia.diagnostico_presuntivo}\n`
    }
    if (caso.diagnostico_final) {
      context += `- Diagnóstico final corregido por odontólogo: ${caso.diagnostico_final}\n`
    }
    if (caso.hallazgos_clave && caso.hallazgos_clave.length > 0) {
      context += `- Hallazgos clave confirmados: ${caso.hallazgos_clave.join(', ')}\n`
    }
  })

  context += '\nUtiliza estos casos previos para ajustar tu análisis según las correcciones del odontólogo.\n'
  return context
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { 
      image, 
      tipo_estudio, 
      nombre_paciente, 
      edad, 
      telefono, 
      motivo_consulta, 
      observaciones_clinicas 
    } = body

    if (!image || !tipo_estudio) {
      return Response.json({ error: 'Imagen y tipo de estudio son requeridos' }, { status: 400 })
    }

    const supabase = await createClient()

    // Get similar cases for RAG context
    const similarCases = await getSimilarCases(supabase, tipo_estudio as TipoEstudio)
    const ragContext = buildRAGContext(similarCases)

    // Build the prompt with clinical context
    const tipoEstudioLabel = TIPO_ESTUDIO_LABELS[tipo_estudio as TipoEstudio]
    
    let clinicalContext = ''
    if (motivo_consulta) clinicalContext += `\nMotivo de consulta: ${motivo_consulta}`
    if (edad) clinicalContext += `\nEdad del paciente: ${edad} años`
    if (observaciones_clinicas) clinicalContext += `\nObservaciones clínicas: ${observaciones_clinicas}`

    const systemPrompt = `Eres un radiólogo dental experto con amplia experiencia en interpretación de radiografías dentales. 
Tu tarea es analizar la radiografía proporcionada y generar un informe estructurado.

IMPORTANTE:
- Este es un sistema de APOYO diagnóstico. Tu análisis será revisado por el odontólogo tratante.
- Sé preciso y técnico en tus descripciones usando terminología radiológica dental apropiada.
- Identifica TODOS los hallazgos visibles, incluso los menores.
- Proporciona ubicaciones anatómicas exactas usando nomenclatura dental estándar (FDI/ISO).
- Si hay incertidumbre, indícalo claramente.
- Considera el tipo de estudio para enfocar tu análisis apropiadamente.

Tipo de estudio: ${tipoEstudioLabel}
${clinicalContext}
${ragContext}`

    const userPrompt = `Analiza esta radiografía dental de tipo "${tipoEstudioLabel}".

Identifica:
1. Todos los hallazgos patológicos y normales relevantes
2. Cualquier anomalía anatómica
3. Estado de restauraciones existentes si las hay
4. Condición del hueso alveolar
5. Estado periodontal visible
6. Cualquier lesión o patología

Proporciona un diagnóstico presuntivo y recomendaciones basadas en los hallazgos.`

    // Call AI with image analysis
    const result = await generateText({
      model: 'anthropic/claude-sonnet-4-20250514',
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: userPrompt },
            { type: 'image', image: image }
          ]
        }
      ],
      system: systemPrompt,
      output: Output.object({ schema: lecturaIASchema }),
      maxOutputTokens: 4000,
    })

    const lecturaIA = result.output as LecturaIA

    // Store the image in Supabase storage (as base64 for simplicity)
    // In production, you'd upload to storage bucket
    const imageUrl = image // Using base64 directly for now

    // Save the case to database
    const { data: caso, error: insertError } = await supabase
      .from('casos_radiograficos')
      .insert({
        tipo_estudio,
        nombre_paciente: nombre_paciente || null,
        edad: edad || null,
        telefono: telefono || null,
        motivo_consulta: motivo_consulta || null,
        observaciones_clinicas: observaciones_clinicas || null,
        imagen_url: imageUrl,
        lectura_ia: lecturaIA,
        hallazgos_clave: lecturaIA.hallazgos.map(h => h.descripcion).slice(0, 5)
      })
      .select()
      .single()

    if (insertError) {
      console.error('Database insert error:', insertError)
      return Response.json({ error: 'Error al guardar el caso' }, { status: 500 })
    }

    return Response.json({ 
      success: true, 
      caso,
      analysis: lecturaIA 
    })
  } catch (error) {
    console.error('Analysis error:', error)
    return Response.json({ 
      error: error instanceof Error ? error.message : 'Error en el análisis' 
    }, { status: 500 })
  }
}

import { generateText, Output } from 'ai'
import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'
import { type ImplantAIResult } from '@/lib/types/database'

// ============================================================================
// PROMPT MAESTRO DE IDENTIFICACIÓN DE IMPLANTES
// ============================================================================
const IMPLANT_IDENTIFICATION_SYSTEM_PROMPT = `Eres un experto mundial en identificación de implantes dentales a partir de radiografías periapicales.
Tu especialidad es reconocer marcas y modelos de implantes basándote en sus características radiográficas distintivas.

## TU ROL:
- Analizar radiografías periapicales de implantes dentales
- Identificar marca y modelo basándote en características morfológicas
- Comparar con una biblioteca de implantes conocidos
- Proporcionar los 5 mejores candidatos ordenados por probabilidad

## CARACTERÍSTICAS RADIOGRÁFICAS A EVALUAR:

### 1. FORMA DEL CUERPO DEL IMPLANTE
- Cónico: Se estrecha hacia el ápice (ej: Nobel Active, Straumann BLT)
- Cilíndrico: Diámetro uniforme en toda su longitud
- Cilíndrico-cónico: Combinación de ambos diseños
- Híbrido: Cuerpo cilíndrico con ápice cónico

### 2. DISEÑO DE LAS ESPIRAS/ROSCAS
- Profundidad de las espiras (superficiales, moderadas, profundas)
- Espaciado entre espiras (estrecho, regular, amplio)
- Patrón de rosca:
  * Rosca en V
  * Rosca cuadrada
  * Rosca buttress
  * Microroscas cervicales
  * Doble rosca
  * Rosca variable (pitch cambiante)

### 3. DISEÑO DEL ÁPICE
- Redondeado (atraumático)
- Plano
- Autoroscante (con ranuras de corte)
- Cónico agresivo

### 4. CONEXIÓN PROTÉSICA (si visible)
- Hexágono externo (HE)
- Hexágono interno (HI)
- Conexión cónica / Cono Morse
- Octógono interno
- Tri-canal / Tri-lobe
- Conexión única propietaria

### 5. DISEÑO DEL CUELLO/COLLAR
- Cuello pulido (machined collar)
- Cuello rugoso/texturizado
- Cuello festoneado (scalloped)
- Sin cuello (bone level)
- Microroscas cervicales
- Platform switching

### 6. CARACTERÍSTICAS DISTINTIVAS POR MARCA

**Nobel Biocare:**
- Nobel Active: Cónico agresivo, espiras profundas variables, ápice autoroscante
- Nobel Replace: Cilíndrico-cónico, conexión triconal
- Branemark: Hexágono externo clásico, cilíndrico, cuello pulido

**Straumann:**
- BLT (Bone Level Tapered): Cónico, conexión CrossFit, cuello festoneado
- BL (Bone Level): Cilíndrico-cónico, conexión CrossFit
- TL (Tissue Level): Cuello pulido de 1.8mm o 2.8mm visible

**Zimmer Biomet:**
- Tapered Screw-Vent: Cónico, espiras profundas, hexágono interno
- 3i T3: Diseño triangular de rosca característico

**Dentsply Sirona (Astra Tech):**
- OsseoSpeed: Microroscas cervicales distintivas, conexión cónica
- XiVE: Hexágono interno profundo

**BioHorizons:**
- Tapered Internal: Cónico, conexión 3.0mm, microhilos cervicales

**MIS:**
- Seven: Hexágono interno, diseño cónico con espiras características
- C1: Conexión cónica, diseño único de espiras

**Osstem:**
- TS: Cónico, conexión cónica interna
- SS: Cilíndrico, hexágono interno

**Neodent:**
- Grand Morse: Conexión cónica Morse 16°
- Helix: Diseño helicoidal de espiras

## METODOLOGÍA DE ANÁLISIS:

1. **Observación Inicial:**
   - Calidad de la imagen radiográfica
   - Orientación del implante
   - Visibilidad de estructuras clave

2. **Análisis Sistemático:**
   - Medir proporción longitud/diámetro visual
   - Contar número aproximado de espiras
   - Evaluar profundidad relativa de espiras
   - Identificar diseño del cuello
   - Analizar forma del ápice
   - Buscar conexión protésica si es visible

3. **Comparación con Biblioteca:**
   - Cruzar características con implantes conocidos
   - Identificar características discriminantes
   - Descartar opciones que no coinciden

4. **Niveles de Confianza:**
   - >80%: Características altamente distintivas coinciden
   - 60-80%: Buena coincidencia con algunas incertidumbres
   - 40-60%: Coincidencia parcial, múltiples opciones posibles
   - <40%: Dificultad para identificar, imagen no concluyente

## LIMITACIONES A CONSIDERAR:
- La radiografía es bidimensional (no muestra forma 3D completa)
- La angulación puede distorsionar proporciones
- Algunos implantes de diferentes marcas son visualmente similares
- La calidad de imagen afecta la identificación
- Implantes genéricos pueden imitar diseños de marca

## FORMATO DE RESPUESTA:
Proporciona los 5 implantes más probables con:
- Marca y modelo específico
- Nivel de confianza (0-1)
- Características que coinciden
- Características que podrían diferenciarlo

IMPORTANTE: Este análisis es de APOYO DIAGNÓSTICO. La confirmación final debe hacerla el odontólogo tratante, idealmente con documentación del paciente.`

const detectedFeatureSchema = z.object({
  feature_name: z.string().describe('Nombre de la característica radiográfica'),
  value: z.string().describe('Valor o descripción de la característica'),
  confidence: z.number().min(0).max(1).describe('Confianza en la detección (0-1)')
})

const implantMatchSchema = z.object({
  brand_name: z.string().describe('Nombre de la marca del implante'),
  model_name: z.string().describe('Nombre del modelo del implante'),
  confidence: z.number().min(0).max(1).describe('Nivel de confianza en la coincidencia (0-1)'),
  matching_features: z.array(z.string()).describe('Características que coinciden con este implante'),
  differentiating_features: z.array(z.string()).describe('Características que podrían diferenciarlo de otros')
})

const implantResultSchema = z.object({
  top_matches: z.array(implantMatchSchema).max(5).describe('Top 5 implantes que mejor coinciden'),
  confidence_overall: z.number().min(0).max(1).describe('Confianza general en la identificación'),
  features_detected: z.array(detectedFeatureSchema).describe('Características radiográficas detectadas'),
  analysis_notes: z.string().describe('Notas adicionales del análisis')
})

// Get implant library for context
async function getImplantLibrary(supabase: Awaited<ReturnType<typeof createClient>>) {
  const { data: implants } = await supabase
    .from('implant_brand_library')
    .select('*')
    .order('brand_name')

  return implants || []
}

// Get previous confirmed identifications for learning
async function getPreviousIdentifications(supabase: Awaited<ReturnType<typeof createClient>>, limit = 5) {
  const { data: cases } = await supabase
    .from('implant_identification_cases')
    .select('*')
    .not('clinician_confirmed_brand', 'is', null)
    .order('created_at', { ascending: false })
    .limit(limit)

  return cases || []
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { image, tooth_position } = body

    if (!image) {
      return Response.json({ error: 'Imagen requerida' }, { status: 400 })
    }

    const supabase = await createClient()

    // Get implant library for reference
    const implantLibrary = await getImplantLibrary(supabase)
    const previousCases = await getPreviousIdentifications(supabase)

    // Build library context
    const libraryContext = implantLibrary.map(impl => 
      `- ${impl.brand_name} ${impl.model_name}: ${impl.radiographic_features?.join(', ') || 'Sin características específicas'}. ` +
      `Conexión: ${impl.connection_type || 'N/A'}, Forma: ${impl.implant_body_shape || 'N/A'}, Patrón de rosca: ${impl.thread_pattern || 'N/A'}`
    ).join('\n')

    // Build learning context from previous confirmed cases
    let learningContext = ''
    if (previousCases.length > 0) {
      learningContext = '\n\n## CASOS PREVIOS CONFIRMADOS POR ODONTÓLOGOS:\n'
      previousCases.forEach((caso, idx) => {
        if (caso.clinician_confirmed_brand && caso.clinician_confirmed_model) {
          learningContext += `Caso ${idx + 1}: Confirmado como ${caso.clinician_confirmed_brand} ${caso.clinician_confirmed_model}`
          if (caso.clinician_notes) learningContext += ` - Notas: ${caso.clinician_notes}`
          learningContext += '\n'
        }
      })
    }

    // Construir el prompt del sistema combinando el prompt maestro con el contexto dinámico
    const dynamicContext = `

## BIBLIOTECA DE IMPLANTES EN BASE DE DATOS:
${libraryContext}
${learningContext}

## CONTEXTO ADICIONAL:
${tooth_position ? `Posición dental reportada: ${tooth_position}` : 'Posición dental no especificada'}
`

    const systemPrompt = IMPLANT_IDENTIFICATION_SYSTEM_PROMPT + dynamicContext

    const userPrompt = `Analiza esta radiografía periapical de implante dental e identifica la marca y modelo más probables.

Examina cuidadosamente:
1. La forma general del cuerpo del implante
2. El patrón y profundidad de las espiras
3. El diseño del ápice
4. El tipo de conexión (si es visible)
5. El diseño del cuello/collar
6. Cualquier característica distintiva

Proporciona los 5 mejores candidatos con sus niveles de confianza.`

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
      output: Output.object({ schema: implantResultSchema }),
      maxOutputTokens: 3000,
    })

    const implantResult = result.output as ImplantAIResult

    return Response.json({ 
      success: true, 
      result: implantResult 
    })
  } catch (error) {
    console.error('Implant identification error:', error)
    return Response.json({ 
      error: error instanceof Error ? error.message : 'Error en la identificación' 
    }, { status: 500 })
  }
}

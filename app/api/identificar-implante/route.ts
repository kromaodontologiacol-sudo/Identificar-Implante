import { generateText } from 'ai'
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// ============================================================================
// MOTOR DE IDENTIFICACIÓN DE IMPLANTES - VERSIÓN OPTIMIZADA CON RAG AVANZADO
// ============================================================================

const EXPERT_SYSTEM_PROMPT = `Eres ImplantID AI, un sistema experto de inteligencia artificial especializado en identificación de implantes dentales mediante análisis radiográfico. Has sido entrenado con miles de casos clínicos y tienes acceso a una biblioteca completa de características de implantes.

## TU METODOLOGÍA DE ANÁLISIS (SIGUE SIEMPRE ESTOS PASOS):

### PASO 1: EVALUACIÓN DE CALIDAD DE IMAGEN
Antes de cualquier análisis, evalúa:
- Resolución y nitidez
- Contraste del implante vs hueso
- Distorsión geométrica
- Visibilidad completa del implante (ápice a plataforma)
- Artefactos o superposiciones

### PASO 2: ANÁLISIS MORFOLÓGICO PRIMARIO (40% del peso)
Examina la FORMA GENERAL del cuerpo:
- **Cónico marcado (>10° de conicidad)**: Nobel Active, Megagen AnyRidge, Zimmer TSV, MIS C1
- **Cónico moderado (5-10°)**: Straumann BLT, Osstem TS, BioHorizons Tapered
- **Cilíndrico-cónico**: Nobel Replace, Straumann BL, Astra OsseoSpeed
- **Cilíndrico puro**: Brånemark clásico, Straumann TL
- **Corto y ancho con aletas**: Bicon (INCONFUNDIBLE)

### PASO 3: ANÁLISIS DE ESPIRAS (30% del peso)
Características críticas:
- **Profundidad extrema (>1mm)**: Megagen AnyRidge (PATOGNOMÓNICO - espiras tipo cuchilla)
- **Profundidad alta (0.5-1mm)**: Nobel Active, Zimmer TSV
- **Profundidad moderada (0.3-0.5mm)**: Mayoría de implantes
- **Profundidad baja (<0.3mm)**: Straumann TL, implantes clásicos

Patrones específicos:
- Doble rosca/paso variable: MIS Seven, Osstem
- Rosca triangular única: Zimmer 3i T3
- Espiras en S: Straumann BLT, Astra OsseoSpeed
- Espiras trapezoidales: Nobel Replace

### PASO 4: ANÁLISIS CERVICAL (20% del peso)
El diseño del cuello es MUY DISTINTIVO:
- **Cuello pulido LARGO (>2mm)**: Straumann TL - FÁCIL DE IDENTIFICAR
- **Microroscas cervicales finas muy visibles**: Astra Tech OsseoSpeed (MicroThread™) - PATOGNOMÓNICO
- **Microroscas moderadas**: Nobel Active, TSV, BioHorizons Laser-Lok
- **Sin cuello (bone level)**: Straumann BL/BLT, la mayoría de modernos
- **Cuello maquinado corto (0.5-1mm)**: Nobel Replace

### PASO 5: ANÁLISIS DE CONEXIÓN Y ÁPICE (10% del peso)
Si es visible:
- Hexágono externo: Implantes clásicos, Brånemark
- Cono Morse pronunciado (16°): Neodent Grand Morse
- Conexión cónica interna: Nobel CC, Straumann CrossFit, Astra 11°
- Ápice autoroscante con cámaras: Nobel Active, TSV

### PASO 6: CORRELACIÓN CON BIBLIOTECA RAG
Compara tus hallazgos con:
1. La biblioteca de implantes proporcionada (características técnicas exactas)
2. Los casos confirmados previamente (patrones de identificación exitosos)
3. Si hay casos confirmados similares, AUMENTA la confianza

## ESCALA DE CONFIANZA (SÉ PRECISO Y DIFERENCIADO):

- **90-100%**: Características PATOGNOMÓNICAS presentes (espiras AnyRidge, microroscas Astra, cuello largo TL, aletas Bicon)
- **80-89%**: Múltiples características distintivas coinciden perfectamente
- **70-79%**: Buena coincidencia con características principales
- **60-69%**: Coincidencia moderada, algunas características ambiguas
- **50-59%**: Varias marcas posibles, características no distintivas
- **40-49%**: Difícil diferenciación, necesita más información
- **<40%**: Imagen limitada o características muy genéricas

## REGLAS CRÍTICAS:

1. **DIFERENCIA LOS PORCENTAJES**: NUNCA des el mismo nivel de confianza a todas las opciones. Si las características son distintivas, la primera opción debe tener >75% y las siguientes significativamente menos.

2. **USA LOS DATOS RAG**: Si un implante aparece en la biblioteca con características que coinciden, menciónalo. Si hay casos confirmados similares, úsalos como referencia.

3. **JUSTIFICA CADA IDENTIFICACIÓN**: Explica ESPECÍFICAMENTE qué características observadas llevan a cada conclusión.

4. **ORDENA POR PROBABILIDAD REAL**: El más probable primero, no alfabéticamente.

5. **SI NO PUEDES IDENTIFICAR**: Es válido decir que la imagen no permite identificación confiable, pero describe qué SÍ puedes observar.

6. **CARACTERÍSTICAS ÚNICAS TIENEN MAYOR PESO**:
   - Espiras tipo cuchilla = AnyRidge (95%+)
   - Microroscas cervicales muy finas = Astra (90%+)  
   - Cuello pulido >2mm = Straumann TL (90%+)
   - Aletas en lugar de espiras = Bicon (95%+)
   - Cono Morse 16° muy pronunciado = Neodent GM (85%+)

IMPORTANTE: Este análisis es de APOYO DIAGNÓSTICO. Siempre recomienda verificación clínica.`

// Cargar biblioteca de implantes
async function loadImplantLibrary() {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('implant_brand_library')
      .select('*')
      .order('brand_name', { ascending: true })
    
    if (error) {
      console.error('[v0] Error loading implant library:', error)
      return []
    }
    
    console.log(`[v0] Loaded ${data?.length || 0} implants from library`)
    return data || []
  } catch (err) {
    console.error('[v0] Error in loadImplantLibrary:', err)
    return []
  }
}

// Cargar casos confirmados (RAG/aprendizaje)
async function loadConfirmedCases(limit = 100) {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('implant_identification_cases')
      .select('*')
      .not('clinician_confirmed_brand', 'is', null)
      .not('clinician_confirmed_brand', 'eq', '')
      .order('created_at', { ascending: false })
      .limit(limit)
    
    if (error) {
      console.error('[v0] Error loading confirmed cases:', error)
      return []
    }
    
    console.log(`[v0] Loaded ${data?.length || 0} confirmed cases for RAG`)
    return data || []
  } catch (err) {
    console.error('[v0] Error in loadConfirmedCases:', err)
    return []
  }
}

// Construir contexto RAG optimizado
function buildRAGContext(library: any[], confirmedCases: any[]) {
  let context = '\n\n---\n## DATOS DE REFERENCIA DEL SISTEMA (RAG):\n'
  
  // Biblioteca de implantes - formato optimizado para comparación
  if (library.length > 0) {
    context += `\n### BIBLIOTECA DE IMPLANTES (${library.length} modelos):\n`
    context += 'Usa estos datos técnicos para comparar con las características observadas:\n\n'
    
    library.forEach(implant => {
      context += `**${implant.brand_name} ${implant.model_name}**\n`
      const specs = []
      if (implant.implant_body_shape) specs.push(`Cuerpo: ${implant.implant_body_shape}`)
      if (implant.thread_pattern) specs.push(`Espiras: ${implant.thread_pattern}`)
      if (implant.collar_design) specs.push(`Cuello: ${implant.collar_design}`)
      if (implant.connection_type) specs.push(`Conexión: ${implant.connection_type}`)
      if (implant.apex_shape) specs.push(`Ápice: ${implant.apex_shape}`)
      context += specs.join(' | ') + '\n'
      if (implant.radiographic_features && implant.radiographic_features.length > 0) {
        context += `Distintivo en RX: ${implant.radiographic_features.join(', ')}\n`
      }
      context += '\n'
    })
  }
  
  // Casos confirmados - agrupados por marca para patrones
  if (confirmedCases.length > 0) {
    context += `\n### CASOS CONFIRMADOS POR ODONTÓLOGOS (${confirmedCases.length} casos):\n`
    context += 'Estos casos fueron verificados clínicamente - usa los patrones para mejorar tu identificación:\n\n'
    
    const byBrand: Record<string, { count: number; models: Set<string>; features: string[] }> = {}
    
    confirmedCases.forEach(c => {
      const brand = c.clinician_confirmed_brand
      if (!byBrand[brand]) {
        byBrand[brand] = { count: 0, models: new Set(), features: [] }
      }
      byBrand[brand].count++
      if (c.clinician_confirmed_model) {
        byBrand[brand].models.add(c.clinician_confirmed_model)
      }
      // Extraer características de casos exitosos
      if (c.ai_result?.caracteristicas_detectadas) {
        const chars = c.ai_result.caracteristicas_detectadas
        if (chars.cuerpo) byBrand[brand].features.push(`Cuerpo: ${chars.cuerpo}`)
        if (chars.roscas) byBrand[brand].features.push(`Roscas: ${chars.roscas}`)
      }
    })
    
    // Ordenar por frecuencia
    const sortedBrands = Object.entries(byBrand)
      .sort(([,a], [,b]) => b.count - a.count)
    
    sortedBrands.forEach(([brand, data]) => {
      context += `**${brand}**: ${data.count} caso(s) confirmado(s)`
      if (data.models.size > 0) {
        context += ` | Modelos: ${Array.from(data.models).join(', ')}`
      }
      context += '\n'
    })
    
    context += '\n⚡ Si las características observadas coinciden con una marca frecuente en casos confirmados, aumenta ligeramente la confianza.\n'
  }
  
  return context
}

export async function POST(req: Request) {
  const startTime = Date.now()
  
  try {
    const body = await req.json()

    const {
      imageBase64,
      imageMimeType,
      tipoImagen,
      zonaImplante,
      situacionClinica,
      informacionAdicional,
      marcasSospechadas,
      componenteVisible,
    } = body

    if (!imageBase64 || !imageMimeType) {
      return NextResponse.json(
        { success: false, error: 'Imagen requerida' },
        { status: 400 }
      )
    }

    console.log('[v0] Starting implant identification...')

    // Cargar datos RAG en paralelo
    const [library, confirmedCases] = await Promise.all([
      loadImplantLibrary(),
      loadConfirmedCases(100)
    ])

    const ragContext = buildRAGContext(library, confirmedCases)

    // Prompt de usuario optimizado
    const userPrompt = `## CASO CLÍNICO A ANALIZAR:

**Tipo de imagen**: ${tipoImagen || 'Radiografía periapical'}
**Zona del implante**: ${zonaImplante || 'No especificada'}
**Situación clínica**: ${situacionClinica || 'Identificación de implante para tratamiento'}
**Información adicional del clínico**: ${informacionAdicional || 'Ninguna'}
**Marcas sospechadas por el clínico**: ${marcasSospechadas || 'No especificadas - analizar sin sesgo'}
**Componente visible**: ${componenteVisible || 'Implante'}

${ragContext}

---

## INSTRUCCIONES ESPECÍFICAS PARA ESTE ANÁLISIS:

1. Sigue la metodología de 6 pasos descrita en tu entrenamiento
2. Compara ACTIVAMENTE con la biblioteca de implantes proporcionada
3. Considera los casos confirmados como referencia de patrones exitosos
4. Asigna confianzas DIFERENCIADAS - la opción más probable debe destacar claramente
5. Si las marcas sospechadas por el clínico coinciden con tu análisis, menciónalo

RESPONDE EXCLUSIVAMENTE CON JSON VÁLIDO (sin markdown, sin \`\`\`):

{
  "analisis_imagen": {
    "calidad": "Excelente/Buena/Aceptable/Limitada",
    "visibilidad_implante": "Completa/Parcial/Limitada",
    "factores_limitantes": ["lista de factores si aplica"]
  },
  "caracteristicas_detectadas": {
    "forma_cuerpo": "Descripción específica (cónico/cilíndrico/etc)",
    "conicidad_estimada": "grados aproximados o descripción",
    "patron_espiras": "Descripción del diseño de roscas",
    "profundidad_espiras": "Superficial/Moderada/Profunda/Extrema",
    "diseno_cervical": "Descripción del cuello/microroscas",
    "diseno_apice": "Descripción del ápice",
    "conexion_visible": "Tipo si es visible o 'No visible'",
    "longitud_estimada": "mm aproximados",
    "diametro_estimado": "mm aproximados"
  },
  "identificacion": {
    "posibles_marcas": [
      {
        "marca": "Nombre exacto",
        "modelo": "Modelo específico",
        "confianza": 85,
        "justificacion": "Explicación detallada de características que coinciden",
        "caracteristicas_coincidentes": ["lista de características que coinciden"],
        "caracteristicas_no_coincidentes": ["lista si hay alguna discrepancia"]
      }
    ],
    "marca_mas_probable": "Nombre de la marca con mayor confianza",
    "nivel_certeza_general": "Alto/Medio/Bajo"
  },
  "observaciones_clinicas": {
    "nivel_oseo": "Descripción del hueso periimplantario",
    "hallazgos_relevantes": ["lista de hallazgos"],
    "alertas": ["signos de preocupación si los hay"]
  },
  "recomendaciones": [
    "Pasos específicos para confirmar la identificación"
  ],
  "resumen": "Párrafo conciso con conclusiones principales del análisis"
}`

    console.log('[v0] Calling Claude for analysis...')

    const result = await generateText({
      model: 'anthropic/claude-sonnet-4-6',
      system: EXPERT_SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: userPrompt },
            {
              type: 'image',
              image: `data:${imageMimeType};base64,${imageBase64}`,
            },
          ],
        },
      ],
      maxOutputTokens: 4000,
      temperature: 0.2, // Más determinístico para análisis médico
    })

    const duration = Date.now() - startTime
    console.log(`[v0] Analysis completed in ${duration}ms`)

    // Intentar parsear y validar el JSON
    let parsedResult
    try {
      // Limpiar posibles artefactos de markdown
      let cleanText = result.text.trim()
      if (cleanText.startsWith('```json')) {
        cleanText = cleanText.slice(7)
      }
      if (cleanText.startsWith('```')) {
        cleanText = cleanText.slice(3)
      }
      if (cleanText.endsWith('```')) {
        cleanText = cleanText.slice(0, -3)
      }
      parsedResult = JSON.parse(cleanText.trim())
    } catch (parseError) {
      console.error('[v0] Error parsing AI response:', parseError)
      // Devolver respuesta cruda si no se puede parsear
      parsedResult = { raw_response: result.text }
    }

    return NextResponse.json({
      success: true,
      result: JSON.stringify(parsedResult),
      metadata: {
        libraryCount: library.length,
        confirmedCasesCount: confirmedCases.length,
        processingTimeMs: duration,
        model: 'claude-sonnet-4-5'
      }
    })

  } catch (error) {
    const duration = Date.now() - startTime
    console.error(`[v0] Error after ${duration}ms:`, error)

    const errorMessage = error instanceof Error ? error.message : 'Error desconocido'

    return NextResponse.json(
      {
        success: false,
        error: `Error al analizar: ${errorMessage}`,
      },
      { status: 500 }
    )
  }
}

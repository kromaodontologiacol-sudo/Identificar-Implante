// Database types for Lector de Radiografias

export type TipoEstudio = 
  | 'panoramica' 
  | 'periapical' 
  | 'bitewing' 
  | 'oclusal' 
  | 'cbct' 
  | 'periapical_implante'

export interface CasoRadiografico {
  id: string
  tipo_estudio: TipoEstudio
  nombre_paciente: string | null
  edad: number | null
  telefono: string | null
  motivo_consulta: string | null
  observaciones_clinicas: string | null
  imagen_url: string
  lectura_ia: LecturaIA | null
  correccion_odontologo: CorreccionOdontologo | null
  diagnostico_final: string | null
  hallazgos_clave: string[] | null
  created_at: string
}

export interface LecturaIA {
  hallazgos: Hallazgo[]
  diagnostico_presuntivo: string
  recomendaciones: string[]
  nivel_urgencia: 'bajo' | 'medio' | 'alto' | 'urgente'
  areas_atencion: AreaAtencion[]
  notas_adicionales?: string
}

export interface Hallazgo {
  ubicacion: string
  descripcion: string
  severidad: 'leve' | 'moderado' | 'severo'
  tipo: string
}

export interface AreaAtencion {
  zona: string
  descripcion: string
  prioridad: number
}

export interface CorreccionOdontologo {
  hallazgos_corregidos: Hallazgo[]
  hallazgos_agregados: Hallazgo[]
  hallazgos_eliminados: string[]
  diagnostico_corregido: string
  notas_correccion: string
  fecha_correccion: string
}

export interface ImplantBrand {
  id: string
  brand_name: string
  model_name: string
  connection_type: string | null
  platform: string | null
  implant_body_shape: string | null
  thread_pattern: string | null
  apex_shape: string | null
  collar_design: string | null
  internal_geometry: string | null
  radiographic_features: string[] | null
  reference_image_url: string | null
  notes: string | null
  created_at: string
}

export interface ImplantIdentificationCase {
  id: string
  radiograph_url: string
  tooth_position: string | null
  ai_result: ImplantAIResult | null
  clinician_confirmed_brand: string | null
  clinician_confirmed_model: string | null
  clinician_notes: string | null
  created_at: string
}

export interface ImplantAIResult {
  top_matches: ImplantMatch[]
  confidence_overall: number
  features_detected: DetectedFeature[]
  analysis_notes: string
}

export interface ImplantMatch {
  brand_name: string
  model_name: string
  confidence: number
  matching_features: string[]
  differentiating_features: string[]
}

export interface DetectedFeature {
  feature_name: string
  value: string
  confidence: number
}

// Form types for creating new cases
export interface NewCasoRadiografico {
  tipo_estudio: TipoEstudio
  nombre_paciente?: string
  edad?: number
  telefono?: string
  motivo_consulta?: string
  observaciones_clinicas?: string
  imagen_url: string
}

export interface NewImplantIdentificationCase {
  radiograph_url: string
  tooth_position?: string
}

// Study type labels in Spanish
export const TIPO_ESTUDIO_LABELS: Record<TipoEstudio, string> = {
  panoramica: 'Radiografía Panorámica',
  periapical: 'Radiografía Periapical',
  bitewing: 'Radiografía Bitewing (Aleta de Mordida)',
  oclusal: 'Radiografía Oclusal',
  cbct: 'Tomografía Cone Beam (CBCT)',
  periapical_implante: 'Radiografía Periapical de Implante'
}

export const TIPO_ESTUDIO_DESCRIPTIONS: Record<TipoEstudio, string> = {
  panoramica: 'Vista completa de maxilares, mandíbula, ATM y estructuras adyacentes',
  periapical: 'Vista detallada de 2-3 dientes con raíces y hueso periapical',
  bitewing: 'Vista de coronas dentales superiores e inferiores para detectar caries interproximales',
  oclusal: 'Vista del arco dental completo desde arriba o abajo',
  cbct: 'Imagen 3D volumétrica para planificación quirúrgica e implantes',
  periapical_implante: 'Vista detallada del implante y tejido óseo circundante'
}

import { createClient } from '@/lib/supabase/server'
import { type CorreccionOdontologo, type Hallazgo } from '@/lib/types/database'

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    
    const {
      hallazgos_corregidos,
      hallazgos_agregados,
      hallazgos_eliminados,
      diagnostico_corregido,
      notas_correccion
    } = body

    const supabase = await createClient()

    // Build the correction object
    const correccion: CorreccionOdontologo = {
      hallazgos_corregidos: hallazgos_corregidos || [],
      hallazgos_agregados: hallazgos_agregados || [],
      hallazgos_eliminados: hallazgos_eliminados || [],
      diagnostico_corregido: diagnostico_corregido || '',
      notas_correccion: notas_correccion || '',
      fecha_correccion: new Date().toISOString()
    }

    // Combine all hallazgos for the final list
    const allHallazgos: Hallazgo[] = [
      ...correccion.hallazgos_corregidos,
      ...correccion.hallazgos_agregados
    ]

    // Update the case with correction
    const { data, error } = await supabase
      .from('casos_radiograficos')
      .update({
        correccion_odontologo: correccion,
        diagnostico_final: diagnostico_corregido || null,
        hallazgos_clave: allHallazgos.map(h => h.descripcion).slice(0, 5)
      })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Update error:', error)
      return Response.json({ error: 'Error al guardar corrección' }, { status: 500 })
    }

    return Response.json({ success: true, caso: data })
  } catch (error) {
    console.error('Correction error:', error)
    return Response.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

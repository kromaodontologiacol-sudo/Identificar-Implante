import { createClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = await createClient()

    const { data: cases, error } = await supabase
      .from('implant_identification_cases')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50)

    if (error) {
      console.error('Database error:', error)
      return Response.json({ error: 'Error al obtener casos' }, { status: 500 })
    }

    return Response.json({ cases })
  } catch (error) {
    console.error('GET implant cases error:', error)
    return Response.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const {
      radiograph_url,
      tooth_position,
      ai_result,
      clinician_confirmed_brand,
      clinician_confirmed_model,
      clinician_notes
    } = body

    if (!radiograph_url) {
      return Response.json({ error: 'URL de radiografía requerida' }, { status: 400 })
    }

    const supabase = await createClient()

    const { data, error } = await supabase
      .from('implant_identification_cases')
      .insert({
        radiograph_url,
        tooth_position: tooth_position || null,
        ai_result: ai_result || null,
        clinician_confirmed_brand: clinician_confirmed_brand || null,
        clinician_confirmed_model: clinician_confirmed_model || null,
        clinician_notes: clinician_notes || null
      })
      .select()
      .single()

    if (error) {
      console.error('Insert error:', error)
      return Response.json({ error: 'Error al guardar caso' }, { status: 500 })
    }

    return Response.json({ success: true, caso: data })
  } catch (error) {
    console.error('POST implant case error:', error)
    return Response.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

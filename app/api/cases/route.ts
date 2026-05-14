import { createClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = await createClient()

    const { data: cases, error } = await supabase
      .from('casos_radiograficos')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50)

    if (error) {
      console.error('Database error:', error)
      return Response.json({ error: 'Error al obtener casos' }, { status: 500 })
    }

    return Response.json({ cases })
  } catch (error) {
    console.error('GET cases error:', error)
    return Response.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}

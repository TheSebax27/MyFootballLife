// Edge Function: delete-account
//
// Borra la cuenta del usuario autenticado (y todos sus datos) de forma segura.
// El cliente nunca tiene la service_role key: la petición llega con el JWT del
// usuario, esta función valida quién es (createClient con el JWT, nunca confiando
// en un id que venga en el body), limpia su storage, y recién ahí usa la
// service_role key — que solo vive en el entorno de la función — para borrar el
// usuario de auth.users. El borrado de `profiles` y todo lo que cuelga de ahí
// (careers, seasons, matches, etc.) ocurre solo por los `on delete cascade` ya
// definidos en las migraciones.
//
// Deploy: supabase functions deploy delete-account
// (SUPABASE_URL, SUPABASE_ANON_KEY y SUPABASE_SERVICE_ROLE_KEY ya están
// disponibles automáticamente dentro de toda Edge Function de Supabase.)

import { createClient } from 'npm:@supabase/supabase-js@2'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const AVATAR_BUCKETS = ['avatars', 'career-covers', 'club-logos']

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS })
  }

  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return json({ error: 'Falta el header Authorization.' }, 401)
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

    // Cliente "como el usuario": valida el JWT y nos da su identidad real.
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    })

    const { data: userData, error: userError } = await userClient.auth.getUser()
    if (userError || !userData.user) {
      return json({ error: 'Sesión inválida o expirada.' }, 401)
    }

    const userId = userData.user.id

    // Cliente admin: solo se usa a partir de acá, nunca llega al navegador.
    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })

    // Limpieza de Storage — las tablas (profiles, careers, seasons, matches, ...)
    // se borran solas por los "on delete cascade" al borrar el usuario más abajo.
    for (const bucket of AVATAR_BUCKETS) {
      const { data: files } = await adminClient.storage.from(bucket).list(userId)
      if (files && files.length > 0) {
        const paths = files.map((f) => `${userId}/${f.name}`)
        await adminClient.storage.from(bucket).remove(paths)
      }
    }

    const { error: deleteError } = await adminClient.auth.admin.deleteUser(userId)
    if (deleteError) {
      return json({ error: 'No se pudo eliminar la cuenta. Intenta nuevamente.' }, 500)
    }

    return json({ success: true }, 200)
  } catch {
    return json({ error: 'Error inesperado al eliminar la cuenta.' }, 500)
  }
})

function json(body: unknown, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  })
}

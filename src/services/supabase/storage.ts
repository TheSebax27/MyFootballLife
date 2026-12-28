import { supabase } from '@/services/supabase/client'

export async function uploadToFootballAssets(file: File, folder: string): Promise<string> {
  const ext = file.name.split('.').pop()
  const path = `${folder}/${Date.now()}.${ext}`
  const { error } = await supabase.storage.from('football-assets').upload(path, file, { upsert: true })
  if (error) throw new Error(error.message)
  const { data } = supabase.storage.from('football-assets').getPublicUrl(path)
  return data.publicUrl
}

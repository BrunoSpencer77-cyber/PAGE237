import { supabase } from '../config/supabase';

export async function uploadBusinessPhotos(files: File[], folder: string): Promise<string[]> {
  if (!files.length) return [];
  if (!supabase) throw new Error('Le stockage des photos n’est pas configuré.');

  const { data, error: userError } = await supabase.auth.getUser();
  if (userError || !data.user) throw userError || new Error('Connectez-vous pour publier des photos.');

  const uploaded: string[] = [];
  const paths: string[] = [];
  try {
    for (const [index, file] of files.entries()) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        throw new Error('Utilisez des photos JPG, PNG ou WebP.');
      }
      if (file.size > 5 * 1024 * 1024) {
        throw new Error('Chaque photo doit faire 5 Mo maximum.');
      }

      const extension = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
      const unique = typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${index}`;
      const path = `${data.user.id}/services/${folder}/${unique}.${extension}`;
      const { error: uploadError } = await supabase.storage
        .from('business-assets')
        .upload(path, file, { upsert: false, contentType: file.type, cacheControl: '3600' });
      if (uploadError) throw uploadError;
      paths.push(path);
      uploaded.push(supabase.storage.from('business-assets').getPublicUrl(path).data.publicUrl);
    }
    return uploaded;
  } catch (error) {
    if (paths.length) await supabase.storage.from('business-assets').remove(paths);
    throw error;
  }
}

export async function deleteBusinessPhotos(publicUrls: string[]): Promise<void> {
  if (!supabase || !publicUrls.length) return;
  const prefix = '/object/public/business-assets/';
  const paths = publicUrls.flatMap(url => {
    const index = url.indexOf(prefix);
    if (index < 0) return [];
    return [decodeURIComponent(url.slice(index + prefix.length).split('?')[0])];
  });
  if (paths.length) await supabase.storage.from('business-assets').remove(paths);
}

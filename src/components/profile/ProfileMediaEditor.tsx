import React, { useRef, useState } from 'react';
import { AlertCircle, Check, ImagePlus, LoaderCircle, Upload, UserRound } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { supabase } from '../../config/supabase';
import { PhotoZoom } from '../common/PhotoGallery';

type PhotoKind = 'avatar' | 'cover';

export const ProfileMediaEditor: React.FC = () => {
  const { currentUser, setCurrentUser } = useApp();
  const avatarInput = useRef<HTMLInputElement>(null);
  const coverInput = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState<PhotoKind | null>(null);
  const [message, setMessage] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const uploadPhoto = async (kind: PhotoKind, file?: File) => {
    if (!file || !currentUser) return;
    setMessage(null);

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setMessage({ kind: 'error', text: 'Choisis une image JPG, PNG ou WebP.' });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setMessage({ kind: 'error', text: 'L’image doit faire 5 Mo maximum.' });
      return;
    }
    if (!supabase) {
      setMessage({ kind: 'error', text: 'Le stockage des photos n’est pas configuré pour le moment.' });
      return;
    }

    setUploading(kind);
    try {
      const { data: authData, error: userError } = await supabase.auth.getUser();
      if (userError || !authData.user) throw userError || new Error('Connecte-toi pour modifier ton profil.');

      const path = `${authData.user.id}/profile/${kind}`;
      const { error: uploadError } = await supabase.storage
        .from('business-assets')
        .upload(path, file, { upsert: true, contentType: file.type, cacheControl: '3600' });
      if (uploadError) throw uploadError;

      const publicUrl = `${supabase.storage.from('business-assets').getPublicUrl(path).data.publicUrl}?v=${Date.now()}`;
      const metadataKey = kind === 'avatar' ? 'avatar_url' : 'cover_url';
      const { error: metadataError } = await supabase.auth.updateUser({
        data: { ...authData.user.user_metadata, [metadataKey]: publicUrl },
      });
      if (metadataError) throw metadataError;

      if (kind === 'avatar') {
        const { error: profileError } = await supabase
          .from('profiles')
          .update({ photo_url: publicUrl })
          .eq('id', authData.user.id);
        if (profileError) console.warn('Photo de profil mise à jour dans Auth; synchronisation de profiles différée.', profileError);
      }

      setCurrentUser({
        ...currentUser,
        ...(kind === 'avatar' ? { photoURL: publicUrl } : { coverURL: publicUrl }),
      });
      setMessage({ kind: 'success', text: kind === 'avatar' ? 'Photo de profil mise à jour.' : 'Photo de couverture mise à jour.' });
    } catch (error) {
      console.error('Échec de la mise à jour de la photo de profil :', error);
      setMessage({ kind: 'error', text: 'La photo n’a pas pu être enregistrée. Réessaie dans un instant.' });
    } finally {
      setUploading(null);
    }
  };

  if (!currentUser) return null;

  return (
    <section aria-labelledby="profile-media-title" className="space-y-5">
      <div>
        <h3 id="profile-media-title" className="text-lg font-bold text-slate-950">Photo de profil</h3>
        <p className="mt-1 text-sm text-slate-600">Ajoute une photo et une image de couverture à ton compte.</p>
      </div>

      <div className="relative isolate rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="relative h-36 overflow-hidden rounded-t-2xl bg-gradient-to-br from-emerald-950 via-emerald-800 to-emerald-700 sm:h-44">
          {currentUser.coverURL && <PhotoZoom src={currentUser.coverURL} alt="Photo de couverture" className="absolute inset-0 h-full w-full" imageClassName="h-full w-full object-cover" />}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 to-transparent" />
          <button
            type="button"
            onClick={() => coverInput.current?.click()}
            disabled={uploading !== null}
            className="absolute right-3 top-3 inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/30 bg-white/95 px-3 text-sm font-semibold text-slate-900 shadow-sm transition-colors hover:bg-white disabled:cursor-wait disabled:opacity-70"
            aria-label="Modifier la photo de couverture"
          >
            {uploading === 'cover' ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" aria-hidden="true" />}
            <span>{uploading === 'cover' ? 'Enregistrement…' : 'Changer la couverture'}</span>
          </button>
        </div>

        <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-end sm:justify-between sm:px-5 sm:pb-5">
          <div className="flex min-w-0 items-center gap-4 sm:-mt-12">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-4 border-white bg-emerald-50 text-emerald-900 shadow-md sm:h-24 sm:w-24">
              {currentUser.photoURL
                ? <PhotoZoom src={currentUser.photoURL} alt={`Photo de ${currentUser.displayName}`} className="h-full w-full" imageClassName="h-full w-full object-cover" />
                : <div className="flex h-full w-full items-center justify-center"><UserRound className="h-9 w-9" aria-hidden="true" /></div>}
            </div>
            <div className="min-w-0 sm:pb-1">
              <p className="truncate font-semibold text-slate-950">{currentUser.displayName}</p>
              <p className="truncate text-sm text-slate-600">{currentUser.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => avatarInput.current?.click()}
            disabled={uploading !== null}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#005C3E] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#004730] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 disabled:cursor-wait disabled:opacity-70"
            aria-label="Modifier la photo de profil"
          >
            {uploading === 'avatar' ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" aria-hidden="true" />}
            <span>{uploading === 'avatar' ? 'Enregistrement…' : 'Changer la photo'}</span>
          </button>
        </div>
      </div>

      <p className="text-xs leading-5 text-slate-600">JPG, PNG ou WebP · 5 Mo maximum. La nouvelle image remplace celle affichée sur ton compte.</p>
      {message && (
        <p role={message.kind === 'error' ? 'alert' : 'status'} className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm ${message.kind === 'error' ? 'bg-rose-50 text-rose-800' : 'bg-emerald-50 text-emerald-800'}`}>
          {message.kind === 'error' ? <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" /> : <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
          {message.text}
        </p>
      )}

      <input ref={avatarInput} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(event) => { void uploadPhoto('avatar', event.target.files?.[0]); event.currentTarget.value = ''; }} />
      <input ref={coverInput} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(event) => { void uploadPhoto('cover', event.target.files?.[0]); event.currentTarget.value = ''; }} />
    </section>
  );
};

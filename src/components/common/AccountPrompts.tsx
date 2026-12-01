import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { User } from '../../types';
import { supabase } from '../../config/supabase';

const CONSENT_KEY = 'page237-cookie-choice-v1';
const referralOptions = [
  'Instagram',
  'Facebook',
  'TikTok',
  'WhatsApp',
  'Recherche Google',
  'Un ami ou ma famille',
  'Affiche ou flyer',
  'Autre',
  'Je ne sais plus',
];

interface AccountPromptsProps {
  user: User | null;
  authModalOpen: boolean;
}

export const AccountPrompts: React.FC<AccountPromptsProps> = ({ user, authModalOpen }) => {
  const [consent, setConsent] = useState(() => localStorage.getItem(CONSENT_KEY));
  const [customizing, setCustomizing] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [personalization, setPersonalization] = useState(false);
  const [showReferral, setShowReferral] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(consent || '{}');
      setAnalytics(saved.analytics === true);
      setPersonalization(saved.personalization === true);
    } catch {
      setAnalytics(false);
      setPersonalization(false);
    }
  }, [consent]);

  useEffect(() => {
    const openSettings = () => setCustomizing(true);
    window.addEventListener('page237:manage-cookies', openSettings);
    return () => window.removeEventListener('page237:manage-cookies', openSettings);
  }, []);

  useEffect(() => {
    if (!user || user.role === 'VISITOR' || authModalOpen || !consent) {
      setShowReferral(false);
      return;
    }
    const referralKey = `page237-referral-source:${user.id}`;
    setShowReferral(!localStorage.getItem(referralKey));
  }, [user, authModalOpen, consent]);

  if (!user || user.role === 'VISITOR' || authModalOpen) return null;

  const saveConsent = (analyticsAllowed: boolean, personalizationAllowed: boolean) => {
    const saved = JSON.stringify({ necessary: true, analytics: analyticsAllowed, personalization: personalizationAllowed, savedAt: new Date().toISOString() });
    localStorage.setItem(CONSENT_KEY, saved);
    setConsent(saved);
    setCustomizing(false);
  };

  const saveReferral = async (source?: string) => {
    const referralKey = `page237-referral-source:${user.id}`;
    localStorage.setItem(referralKey, source || 'skipped');
    if (source && supabase) {
      try {
        const { data } = await supabase.auth.getUser();
        if (data.user?.id === user.id) {
          await supabase.auth.updateUser({ data: { ...data.user.user_metadata, referral_source: source } });
        }
      } catch {
        // The one-time prompt remains dismissed even if the metadata sync is unavailable.
      }
    }
    setShowReferral(false);
  };

  return (
    <>
      {!consent && (
        <aside className="fixed inset-x-3 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-[70] rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_12px_40px_rgba(15,23,42,0.18)] sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-[min(26rem,calc(100vw-2.5rem))]" aria-label="Choix des cookies">
          <p className="text-sm font-semibold text-slate-950">Votre vie privée, votre choix</p>
          <p className="mt-1 text-xs leading-5 text-slate-600">PAGE237 utilise le stockage nécessaire à la connexion. Vous pouvez choisir les usages facultatifs.</p>
          {customizing && (
            <div className="mt-3 space-y-2 rounded-xl bg-slate-50 p-3 text-xs">
              <div className="flex items-center justify-between gap-3"><span>Fonctionnement du compte</span><span className="font-semibold text-emerald-800">Toujours actif</span></div>
              <label className="flex items-center justify-between gap-3"><span>Mesure d’audience</span><input type="checkbox" checked={analytics} onChange={event => setAnalytics(event.target.checked)} /></label>
              <label className="flex items-center justify-between gap-3"><span>Personnalisation</span><input type="checkbox" checked={personalization} onChange={event => setPersonalization(event.target.checked)} /></label>
            </div>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => saveConsent(true, true)} className="min-h-9 rounded-lg bg-[#155b40] px-3 text-xs font-semibold text-white hover:bg-[#104b34]">Tout accepter</button>
            <button type="button" onClick={() => saveConsent(false, false)} className="min-h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50">Tout refuser</button>
            {customizing ? (
              <button type="button" onClick={() => saveConsent(analytics, personalization)} className="min-h-9 rounded-lg px-3 text-xs font-semibold text-[#155b40] hover:bg-emerald-50">Enregistrer</button>
            ) : (
              <button type="button" onClick={() => setCustomizing(true)} className="min-h-9 rounded-lg px-3 text-xs font-semibold text-slate-700 hover:bg-slate-100">Personnaliser</button>
            )}
          </div>
        </aside>
      )}

      {consent && customizing && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center bg-slate-950/35 p-3 sm:items-center" role="presentation" onClick={() => setCustomizing(false)}>
          <section role="dialog" aria-modal="true" aria-label="Préférences de cookies" className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl" onClick={event => event.stopPropagation()}>
            <div className="flex items-start justify-between gap-4"><div><h2 className="text-base font-semibold text-slate-950">Préférences de confidentialité</h2><p className="mt-1 text-sm text-slate-600">Les éléments nécessaires au compte restent actifs.</p></div><button type="button" onClick={() => setCustomizing(false)} aria-label="Fermer" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X className="h-4 w-4" /></button></div>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4"><span>Fonctionnement du compte</span><span className="text-xs font-semibold text-emerald-800">Toujours actif</span></div>
              <label className="flex items-center justify-between gap-4"><span>Mesure d’audience</span><input type="checkbox" checked={analytics} onChange={event => setAnalytics(event.target.checked)} /></label>
              <label className="flex items-center justify-between gap-4"><span>Personnalisation</span><input type="checkbox" checked={personalization} onChange={event => setPersonalization(event.target.checked)} /></label>
            </div>
            <button type="button" onClick={() => saveConsent(analytics, personalization)} className="mt-5 min-h-11 w-full rounded-xl bg-[#155b40] px-4 text-sm font-semibold text-white hover:bg-[#104b34]">Enregistrer mes choix</button>
          </section>
        </div>
      )}

      {consent && showReferral && (
        <aside className="fixed inset-x-3 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-[69] rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_12px_40px_rgba(15,23,42,0.18)] sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-[min(26rem,calc(100vw-2.5rem))]" aria-label="Comment avez-vous connu PAGE237 ?">
          <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-semibold text-slate-950">Comment avez-vous connu PAGE237 ?</p><p className="mt-1 text-xs text-slate-600">Une réponse rapide nous aide à mieux faire connaître le site.</p></div><button type="button" onClick={() => void saveReferral()} aria-label="Ignorer la question" className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"><X className="h-4 w-4" /></button></div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {referralOptions.map(option => <button key={option} type="button" onClick={() => void saveReferral(option)} className="min-h-9 rounded-lg border border-slate-200 px-2 text-left text-xs font-medium text-slate-700 transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-[#155b40]">{option}</button>)}
          </div>
          <button type="button" onClick={() => void saveReferral()} className="mt-2 w-full py-1 text-xs text-slate-500 hover:text-slate-800">Ignorer</button>
        </aside>
      )}
    </>
  );
};

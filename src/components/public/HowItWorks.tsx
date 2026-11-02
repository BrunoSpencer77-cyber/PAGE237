import React from 'react';
import { useApp } from '../../context/AppContext';
import { Search, MessageSquare, CalendarCheck, ShieldCheck, ArrowRight, Building, Smartphone } from 'lucide-react';

export const HowItWorks: React.FC = () => {
  const { setActiveView } = useApp();

  const steps = [
    {
      step: '01',
      title: 'Recherchez & Filtrez',
      desc: 'Trouvez rapidement le professionnel qu\'il vous faut à Douala, Yaoundé, Bafoussam ou Garoua par catégorie, quartier et réputation.',
      icon: Search,
      badge: 'Proximité +237'
    },
    {
      step: '02',
      title: 'Comparez & Contactez Directement',
      desc: 'Accédez aux tarifs indicatifs en Franc CFA (XAF), aux horaires d\'ouverture et échangez instantanément par WhatsApp ou téléphone.',
      icon: MessageSquare,
      badge: 'Zéro intermédiaire'
    },
    {
      step: '03',
      title: 'Demandez un Devis ou Réservez',
      desc: 'Prenez rendez-vous en ligne, soumettez votre cahier des charges et partagez votre évaluation authentique pour enrichir la communauté.',
      icon: CalendarCheck,
      badge: 'Avis vérifiés'
    }
  ];

  return (
    <div className="py-20 bg-slate-50 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#005C3E]/10 text-[#005C3E] text-xs font-bold">
            Simplicité & Transparence
          </div>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Comment fonctionne PAGE_237 ?
          </h2>
          <p className="text-slate-600 text-sm leading-relaxed">
            Une mise en relation directe, pensée pour les réalités du Cameroun : numéros réels, validation des opérateurs et contact fluide.
          </p>
        </div>

        {/* 3 Steps Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {steps.map((s, index) => {
            const Icon = s.icon;
            return (
              <div 
                key={index}
                className="relative bg-white rounded-2xl p-7 border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-12 h-12 rounded-xl bg-emerald-50 text-[#005C3E] flex items-center justify-center font-bold">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-3xl font-black text-slate-200 tracking-tighter">
                      {s.step}
                    </span>
                  </div>
                  <span className="text-[11px] font-bold text-[#E5A910] uppercase tracking-wider">
                    {s.badge}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 mt-1 mb-2">
                    {s.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {s.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Call to action for local businesses */}
        <div className="bg-gradient-to-r from-[#005C3E] to-[#04442E] rounded-3xl p-8 sm:p-12 text-white shadow-xl flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="max-w-2xl space-y-3 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E5A910]/20 text-[#E5A910] text-xs font-bold">
              <ShieldCheck className="w-4 h-4" />
              Programme de Vérification Manuelle des Professionnels
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Développez la visibilité de votre entreprise au Cameroun
            </h3>
            <p className="text-sm text-emerald-100/90 leading-relaxed">
              Inscrivez votre établissement sur PAGE_237, soumettez votre RCCM ou NIU pour obtenir le badge de confiance officiel, recevez des demandes de devis et acceptez les réservations en toute sécurité.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto shrink-0">
            <button
              onClick={() => setActiveView('pro-dashboard')}
              className="px-6 py-3.5 rounded-xl font-bold text-sm bg-[#E5A910] hover:bg-[#D49800] text-slate-950 shadow-md transition-all flex items-center justify-center gap-2"
            >
              <Building className="w-4 h-4" />
              Créer ma fiche pro
            </button>
            <button
              onClick={() => setActiveView('explore')}
              className="px-6 py-3.5 rounded-xl font-bold text-sm bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all flex items-center justify-center gap-2"
            >
              Explorer l'annuaire
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { useApp } from '../../context/AppContext';
import { ExternalLink, Sparkles } from 'lucide-react';

interface SponsoredBannersProps {
  onSelectPro?: (proId: string) => void;
}

export const SponsoredBanners: React.FC<SponsoredBannersProps> = ({ onSelectPro }) => {
  const { campaigns, logInteraction, setSelectedProId, setActiveView } = useApp();

  const activeCampaigns = campaigns.filter(c => c.status === 'ACTIVE');
  if (activeCampaigns.length === 0) return null;

  const handleCampaignClick = (camp: typeof campaigns[0]) => {
    logInteraction(camp.professionalId, 'website_click');
    if (camp.professionalId) {
      if (onSelectPro) {
        onSelectPro(camp.professionalId);
      } else {
        setSelectedProId(camp.professionalId);
        setActiveView('company-profile');
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    }
  };

  return (
    <section className="py-8 bg-amber-50/50 border-y border-amber-200/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 mb-4">
          <span className="flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider text-[#B45309] bg-[#E5A910]/20 px-2 py-0.5 rounded">
            <Sparkles className="w-3 h-3 text-[#B45309]" />
            Annonces & Offres Sponsorisées
          </span>
          <span className="text-[11px] text-slate-500">
            Campagnes publicitaires vérifiées par l'équipe PAGE_237
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {activeCampaigns.map((camp) => (
            <div
              key={camp.id}
              onClick={() => handleCampaignClick(camp)}
              className="group relative rounded-2xl overflow-hidden border border-amber-200 bg-white hover:border-[#005C3E] shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col sm:flex-row items-center"
            >
              <div className="w-full sm:w-48 h-36 bg-slate-100 shrink-0 overflow-hidden">
                <img 
                  src={camp.bannerUrl} 
                  alt={camp.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
                />
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded uppercase">
                    {camp.professionalName}
                  </span>
                  <h4 className="font-bold text-slate-900 text-sm mt-1.5 group-hover:text-[#005C3E] transition-colors leading-snug">
                    {camp.title}
                  </h4>
                </div>

                <div className="mt-3 flex items-center justify-between text-xs text-slate-500 font-medium">
                  <span className="text-emerald-700 font-bold flex items-center gap-1">
                    Découvrir l'offre
                    <ExternalLink className="w-3 h-3" />
                  </span>
                  <span className="text-[10px] text-slate-400">Diffusion garantie</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

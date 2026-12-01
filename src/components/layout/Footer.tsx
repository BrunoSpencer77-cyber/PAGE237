import React from 'react';
import { useApp } from '../../context/AppContext';
import { Logo } from '../common/Logo';
import { MapPin, Phone, Mail, HeartHandshake } from 'lucide-react';

export const Footer: React.FC = () => {
  const { setActiveView, setSelectedCity } = useApp();

  const handleCityClick = (city: string) => {
    setSelectedCity(city);
    setActiveView('explore');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#03261A] text-slate-300 border-t border-emerald-950 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-emerald-900/60">
          {/* Brand info */}
          <div className="lg:col-span-2 space-y-4">
            <Logo variant="dark" size="lg" />
            <p className="text-slate-300 text-sm leading-relaxed max-w-sm">
              PAGE_237 est la plateforme numérique de référence pour découvrir, contacter et valoriser les professionnels, commerces et prestataires de services au Cameroun (+237).
            </p>
            <div className="flex flex-col gap-2 pt-2 text-xs text-emerald-300/90 font-medium">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#E5A910]" />
                <span>Plateforme au service des particuliers et professionnels du Cameroun</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#E5A910]" />
                <a href="tel:+237698393507" className="hover:text-white transition-colors">Assistance : +237 698 39 35 07</a>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#E5A910]" />
                <a href="mailto:page237cm@gmail.com" className="hover:text-white transition-colors">page237cm@gmail.com</a>
              </div>
            </div>
          </div>

          {/* Column 1: Découvrir les villes */}
          <div>
            <h4 className="text-white font-bold text-sm tracking-wide uppercase mb-4 text-[#E5A910]">
              Villes du Cameroun
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li>
                <button onClick={() => handleCityClick('Douala')} className="hover:text-white transition-colors">
                  Professionnels à Douala (Akwa, Bonanjo, Makepe)
                </button>
              </li>
              <li>
                <button onClick={() => handleCityClick('Yaoundé')} className="hover:text-white transition-colors">
                  Professionnels à Yaoundé (Bastos, Centre-ville)
                </button>
              </li>
              <li>
                <button onClick={() => handleCityClick('Bafoussam')} className="hover:text-white transition-colors">
                  Services à Bafoussam (Tamdja, Djeleng)
                </button>
              </li>
              <li>
                <button onClick={() => handleCityClick('Garoua')} className="hover:text-white transition-colors">
                  Entreprises à Garoua & Grand Nord
                </button>
              </li>
              <li>
                <button onClick={() => handleCityClick('Bamenda')} className="hover:text-white transition-colors">
                  Professionnels à Bamenda
                </button>
              </li>
              <li>
                <button onClick={() => handleCityClick('Kribi')} className="hover:text-white transition-colors">
                  Hôtellerie & Tourisme à Kribi & Limbe
                </button>
              </li>
            </ul>
          </div>

          {/* Column 2: Espace Professionnels */}
          <div>
            <h4 className="text-white font-bold text-sm tracking-wide uppercase mb-4 text-[#E5A910]">
              Professionnels
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li>
                <button onClick={() => setActiveView('pro-dashboard')} className="hover:text-white transition-colors font-medium text-emerald-400">
                  Inscrire mon entreprise
                </button>
              </li>
              <li>
                <button onClick={() => setActiveView('pro-dashboard')} className="hover:text-white transition-colors">
                  Abonnements & Formules Pro (FCFA)
                </button>
              </li>
              <li>
                <button onClick={() => setActiveView('pro-dashboard')} className="hover:text-white transition-colors">
                  Vérification manuelle d'établissement
                </button>
              </li>
              <li>
                <button onClick={() => setActiveView('pro-dashboard')} className="hover:text-white transition-colors">
                  Campagnes publicitaires & Bannières
                </button>
              </li>
              <li>
                <button onClick={() => setActiveView('how-it-works')} className="hover:text-white transition-colors">
                  Fonctionnement des paiements
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Institutionnel & Légal */}
          <div>
            <h4 className="text-white font-bold text-sm tracking-wide uppercase mb-4 text-[#E5A910]">
              Informations & Légal
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li>
                <button onClick={() => setActiveView('about')} className="hover:text-white transition-colors">
                  À propos de PAGE_237
                </button>
              </li>
              <li>
                <button onClick={() => setActiveView('how-it-works')} className="hover:text-white transition-colors">
                  Comment ça marche
                </button>
              </li>
              <li>
                <button onClick={() => setActiveView('terms')} className="hover:text-white transition-colors">
                  Conditions d’utilisation (CGU)
                </button>
              </li>
              <li>
                <button onClick={() => setActiveView('sales-terms')} className="hover:text-white transition-colors">
                  Conditions de vente (CGV)
                </button>
              </li>
              <li>
                <button onClick={() => setActiveView('privacy')} className="hover:text-white transition-colors">
                  Politique de confidentialité
                </button>
              </li>
              <li>
                <button onClick={() => setActiveView('cookies')} className="hover:text-white transition-colors">
                  Politique Cookies
                </button>
                <button onClick={() => window.dispatchEvent(new Event('page237:manage-cookies'))} className="hover:text-white transition-colors">
                  Gérer mes choix
                </button>
              </li>
              <li>
                <button onClick={() => setActiveView('faq')} className="hover:text-white transition-colors">
                  Centre d'aide & FAQ
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-slate-300">PAGE_237 © {new Date().getFullYear()}</span>
            <span>•</span>
            <span>Tous droits réservés au Cameroun (+237)</span>
            <span>•</span>
            <span className="text-[#E5A910]">Devise : Franc CFA (XAF)</span>
          </div>

          <div className="flex items-center gap-4 text-[11px] text-slate-400">
            <span className="flex items-center gap-1 text-[#E5A910]">
              <HeartHandshake className="w-3.5 h-3.5" /> Fait pour l'économie locale camerounaise
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

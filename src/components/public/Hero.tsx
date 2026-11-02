import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { verifyCameroonPhoneWithPython } from '../../services/pythonApi';
import { CitySelectDropdown } from '../common/CitySelectDropdown';
import { 
  Search, Building2, ShieldCheck, Sparkles, PhoneCall, CheckCircle2,
  ChevronLeft, ChevronRight, MapPin, Eye, Camera, Settings2
} from 'lucide-react';

export const Hero: React.FC = () => {
  const { 
    searchQuery, setSearchQuery, selectedCity, setSelectedCity, 
    setActiveView, heroSlides, currentUser 
  } = useApp();

  const [phoneTestInput, setPhoneTestInput] = useState('');
  const [phoneTestResult, setPhoneTestResult] = useState<any>(null);
  const [testingPhone, setTestingPhone] = useState(false);

  // Active slides (only active ones)
  const activeSlides = (heroSlides && heroSlides.length > 0) 
    ? heroSlides.filter(s => s.active) 
    : [];

  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Auto-advance carousel every 4.5 seconds
  useEffect(() => {
    if (activeSlides.length <= 1 || isPaused) return;

    const timer = setInterval(() => {
      setCurrentSlideIndex((prev) => (prev + 1) % activeSlides.length);
    }, 4500);

    return () => clearInterval(timer);
  }, [activeSlides.length, isPaused]);

  const handlePrevSlide = () => {
    setCurrentSlideIndex((prev) => (prev === 0 ? activeSlides.length - 1 : prev - 1));
  };

  const handleNextSlide = () => {
    setCurrentSlideIndex((prev) => (prev + 1) % activeSlides.length);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveView('explore');
  };

  const handleTestPhone = async () => {
    if (!phoneTestInput.trim()) return;
    setTestingPhone(true);
    const result = await verifyCameroonPhoneWithPython(phoneTestInput);
    setPhoneTestResult(result);
    setTestingPhone(false);
  };

  const currentSlide = activeSlides[currentSlideIndex] || activeSlides[0];

  return (
    <div className="relative overflow-hidden bg-gradient-to-b from-[#023523] via-[#005C3E] to-[#01412B] text-white py-12 lg:py-20">
      {/* Subtle geometric pattern overlay representing Cameroonian grids */}
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#E5A910_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none"></div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* LEFT COLUMN: GAUCHE VERTE AVEC LES BONS PROFESSIONNELS & RECHERCHE */}
          <div className="lg:col-span-7 space-y-6 text-left">
            {/* Mobile Minimal Hero View (iPhone Clean & Direct) */}
            <div className="md:hidden space-y-3 py-2 text-left">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[11px] text-emerald-200">
                <span className="w-2 h-2 rounded-full bg-[#E5A910] animate-pulse"></span>
                <span>Cameroun (+237) • Certifié</span>
              </div>
              <h1 className="text-2xl font-black text-white leading-tight">
                Les bons professionnels, <span className="text-[#E5A910]">près de vous</span> au Cameroun.
              </h1>
              <p className="text-xs text-emerald-100/90 leading-relaxed">
                Trouvez les entreprises et prestataires vérifiés à Douala, Yaoundé et dans tout le pays.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setActiveView('explore')}
                  className="w-full min-h-[46px] rounded-2xl bg-[#E5A910] hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center justify-center gap-2 shadow-lg active:scale-98 transition-all"
                >
                  <Search className="w-4 h-4 stroke-[2.5]" />
                  <span>Explorer les professionnels & offres</span>
                </button>
              </div>
            </div>

            {/* Desktop Full Hero Content & Search (Hidden on Mobile) */}
            <div className="hidden md:block space-y-6">
              {/* Official national badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs text-emerald-200">
                <span className="w-2 h-2 rounded-full bg-[#E5A910] animate-ping"></span>
                <span>Plateforme Nationale de Référence • Indicatif +237</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-5xl font-extrabold tracking-tight leading-tight">
                Les bons professionnels, <br />
                <span className="text-[#E5A910] underline decoration-[#E5A910]/40 decoration-wavy decoration-2">près de vous</span> au Cameroun.
              </h1>

              <p className="text-sm sm:text-base text-emerald-100/90 leading-relaxed max-w-xl">
                Découvrez les entreprises et les prestataires de services locaux à Douala, Yaoundé, Bafoussam et dans tout le pays. Comparez les prestations, contactez directement par WhatsApp et trouvez le service qu’il vous faut.
              </p>
              {/* Prominent Search Bar */}
              <form 
                onSubmit={handleSearchSubmit}
                className="bg-white p-2.5 rounded-2xl shadow-2xl flex flex-row gap-2 border border-slate-100 text-slate-800 text-left"
              >
                {/* Keyword or Activity field */}
                <div className="flex-1 flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 focus-within:border-[#005C3E] focus-within:bg-white transition-all">
                  <Search className="w-5 h-5 text-slate-400 shrink-0" />
                  <input 
                    type="text" 
                    placeholder="Quel professionnel ou service cherchez-vous ?"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-transparent text-sm focus:outline-none text-slate-900 placeholder:text-slate-400 font-medium"
                  />
                </div>

                {/* City Location field */}
                <div className="w-52 flex items-center rounded-xl bg-slate-50 border border-slate-200/80 focus-within:border-[#005C3E] focus-within:bg-white transition-all">
                  <CitySelectDropdown
                    value={selectedCity}
                    onChange={setSelectedCity}
                    variant="hero"
                    className="w-full"
                  />
                </div>

                {/* Search Submit Button */}
                <button
                  type="submit"
                  className="px-5 py-3 rounded-xl font-bold text-sm bg-[#005C3E] hover:bg-[#086F4B] text-white shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer"
                >
                  <Search className="w-4 h-4" />
                  Rechercher
                </button>
              </form>

              {/* Quick Filter Tags */}
              <div className="flex flex-wrap items-center gap-1.5 text-xs text-emerald-200">
                <span className="text-slate-300 font-medium">Recherches fréquentes :</span>
                {['Cliniques Douala', 'Avocats Bonanjo', 'Ndolè Yaoundé', 'Informatique Bastos', 'Mécanique Bafoussam'].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => {
                      setSearchQuery(tag.split(' ')[0]);
                      if (tag.includes('Douala')) setSelectedCity('Douala');
                      if (tag.includes('Yaoundé')) setSelectedCity('Yaoundé');
                      if (tag.includes('Bafoussam')) setSelectedCity('Bafoussam');
                      setActiveView('explore');
                    }}
                    className="bg-white/10 hover:bg-white/20 px-2.5 py-1 rounded-full text-white text-[11px] transition-colors cursor-pointer"
                  >
                    {tag}
                  </button>
                ))}
              </div>

              {/* Secondary Pro CTA Buttons */}
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setActiveView('pro-dashboard')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#E5A910] hover:bg-[#D49800] text-slate-950 font-bold text-xs shadow-md transition-all cursor-pointer"
                >
                  <Building2 className="w-4 h-4" />
                  Vous êtes professionnel ? Rejoignez PAGE_237
                </button>

                <button
                  type="button"
                  onClick={() => setActiveView('how-it-works')}
                  className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-medium transition-colors cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4 text-[#E5A910]" />
                  Vérification manuelle (+237)
                </button>
              </div>

              {/* Interactive Python Operator Detection Bar */}
              <div className="pt-2 max-w-xl bg-black/25 backdrop-blur-md rounded-xl p-3 border border-emerald-500/20 text-xs">
                <div className="flex flex-row items-center gap-2">
                  <span className="font-semibold text-emerald-300 flex items-center gap-1.5 shrink-0">
                    <Sparkles className="w-4 h-4 text-[#E5A910]" />
                    Moteur Python (+237) :
                  </span>
                  <div className="flex-1 w-full flex items-center gap-1.5 bg-white/10 rounded-lg px-2 py-1">
                    <PhoneCall className="w-3.5 h-3.5 text-slate-300" />
                    <input 
                      type="text" 
                      placeholder="Tester un numéro camerounais (ex: 698393507)" 
                      value={phoneTestInput}
                      onChange={(e) => setPhoneTestInput(e.target.value)}
                      className="bg-transparent text-white placeholder:text-slate-400 focus:outline-none w-full text-xs"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleTestPhone}
                    disabled={testingPhone}
                    className="px-3 py-1 bg-[#E5A910] text-slate-950 font-bold rounded-lg hover:bg-amber-400 transition-colors shrink-0 cursor-pointer"
                  >
                    {testingPhone ? 'Analyse...' : 'Valider'}
                  </button>
                </div>

                {phoneTestResult && (
                  <div className="mt-2.5 pt-2 border-t border-emerald-500/30 flex items-center justify-between text-left">
                    {phoneTestResult.valid ? (
                      <div className="flex items-center gap-2 text-emerald-200">
                        <CheckCircle2 className="w-4 h-4 text-[#E5A910] shrink-0" />
                        <span>
                          <strong>{phoneTestResult.operator}</strong> — {phoneTestResult.formatted_international} ({phoneTestResult.wallet_type || 'Mobile Money supporté'})
                        </span>
                      </div>
                    ) : (
                      <span className="text-amber-300">
                        {phoneTestResult.error || 'Numéro camerounais invalide'}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: DIAPORAMA (Hidden on Mobile, Visible on Desktop) */}
          <div 
            className="hidden md:block lg:col-span-5 relative"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            {/* Outer Frame with glowing border */}
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border-2 border-white/20 bg-slate-900 group">
              {/* Image Container with aspect ratio */}
              <div className="relative h-72 sm:h-96 lg:h-[460px] w-full overflow-hidden">
                {currentSlide && (
                  <img
                    key={currentSlide.id}
                    src={currentSlide.imageUrl}
                    alt={currentSlide.title}
                    className="w-full h-full object-cover transform duration-700 ease-out group-hover:scale-105"
                  />
                )}

                {/* Gradient vignette for legible text */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/20 pointer-events-none"></div>

                {/* Top Badge: City & Region */}
                <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/50 backdrop-blur-md text-white text-xs font-bold border border-white/20 shadow-md">
                    <MapPin className="w-3.5 h-3.5 text-[#E5A910]" />
                    <span>{currentSlide?.city} • Région du {currentSlide?.region}</span>
                  </div>

                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-600/90 text-white text-[10px] font-black uppercase tracking-wider backdrop-blur-md border border-emerald-400/40">
                    Cameroun (+237)
                  </span>
                </div>

                {/* Bottom Slide Info */}
                <div className="absolute bottom-12 left-5 right-5 text-left text-white space-y-1.5 pointer-events-none">
                  <h3 className="text-lg sm:text-xl font-extrabold tracking-tight drop-shadow-md text-white">
                    {currentSlide?.title}
                  </h3>
                  {currentSlide?.description && (
                    <p className="text-xs text-emerald-100/90 line-clamp-2 leading-relaxed drop-shadow-sm font-medium">
                      {currentSlide.description}
                    </p>
                  )}
                </div>

                {/* Left / Right Carousel Controls */}
                <button
                  type="button"
                  onClick={handlePrevSlide}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/40 hover:bg-black/70 text-white backdrop-blur-md flex items-center justify-center transition-all opacity-80 hover:opacity-100 hover:scale-110 border border-white/20"
                  aria-label="Photo précédente"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={handleNextSlide}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/40 hover:bg-black/70 text-white backdrop-blur-md flex items-center justify-center transition-all opacity-80 hover:opacity-100 hover:scale-110 border border-white/20"
                  aria-label="Photo suivante"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>

                {/* Slide indicator dots */}
                <div className="absolute bottom-3 left-0 right-0 flex items-center justify-center gap-1.5 z-10">
                  {activeSlides.map((slide, idx) => (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setCurrentSlideIndex(idx)}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        idx === currentSlideIndex 
                          ? 'w-6 bg-[#E5A910]' 
                          : 'w-2 bg-white/50 hover:bg-white/80'
                      }`}
                      aria-label={`Aller à la diapositive ${idx + 1}`}
                    />
                  ))}
                </div>
              </div>

              {/* Super Admin Shortcut Badge if logged in as Super Admin */}
              {currentUser?.role === 'SUPER_ADMIN' && (
                <div className="bg-slate-900/95 border-t border-white/10 px-4 py-2.5 flex items-center justify-between text-xs text-slate-300">
                  <span className="flex items-center gap-1.5 font-bold text-emerald-400">
                    <Camera className="w-3.5 h-3.5 text-[#E5A910]" />
                    Diaporama géré par le Super Admin
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveView('super-admin')}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#E5A910] hover:text-amber-300 underline"
                  >
                    <Settings2 className="w-3 h-3" />
                    Modifier les photos
                  </button>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

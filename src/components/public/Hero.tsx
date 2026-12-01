import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { CitySelectDropdown } from '../common/CitySelectDropdown';
import {
  ArrowRight,
  Building2,
  Camera,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Search,
  Settings2,
  ShieldCheck,
} from 'lucide-react';

export const Hero: React.FC = () => {
  const {
    searchQuery,
    setSearchQuery,
    selectedCity,
    setSelectedCity,
    setActiveView,
    heroSlides,
    currentUser,
  } = useApp();

  const activeSlides = (heroSlides || []).filter((slide) => slide.active);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const slideIndex = activeSlides.length ? currentSlideIndex % activeSlides.length : 0;
  const currentSlide = activeSlides[slideIndex];

  useEffect(() => {
    if (activeSlides.length < 2 || isPaused) return;
    const timer = window.setInterval(() => {
      setCurrentSlideIndex((index) => (index + 1) % activeSlides.length);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [activeSlides.length, isPaused]);

  const showSlide = (index: number) => {
    if (!activeSlides.length) return;
    setCurrentSlideIndex((index + activeSlides.length) % activeSlides.length);
  };

  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setActiveView('explore');
  };

  return (
    <motion.section
      aria-labelledby="home-title"
      className="relative overflow-hidden border-b border-[#e5e5dd] bg-[#f8f8f4] text-[#1c2922]"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="mx-auto grid max-w-7xl items-center gap-9 px-4 py-9 sm:px-6 sm:py-12 md:grid-cols-12 md:gap-10 md:py-16 lg:px-8 lg:py-20">
        <div className="md:col-span-7 lg:pr-4">
          <div className="mb-5 flex items-center gap-2 text-[11px] font-semibold tracking-[0.12em] text-[#28694f] uppercase sm:text-xs">
            <span className="h-px w-7 bg-[#d4a629]" aria-hidden="true" />
            L’annuaire local du Cameroun
          </div>

          <h1
            id="home-title"
            className="max-w-3xl font-display text-[2.7rem] leading-[0.99] tracking-[-0.045em] text-[#17241d] sm:text-6xl lg:text-[4.5rem]"
          >
            Trouvez le bon professionnel,{' '}
            <span className="text-[#236448]">près de chez vous.</span>
          </h1>

          <p className="mt-5 max-w-xl text-[15px] leading-7 text-[#5d675f] sm:text-base">
            Parcourez les services et commerces du Cameroun. Comparez les offres, puis échangez directement avec le professionnel.
          </p>

          <form
            onSubmit={handleSearchSubmit}
            className="mt-8 hidden max-w-3xl items-center gap-2 rounded-2xl border border-[#e2e4dc] bg-white p-2 shadow-[0_12px_32px_rgba(28,41,34,0.06)] md:flex"
            role="search"
          >
            <label className="flex min-w-0 flex-1 items-center gap-3 rounded-xl px-3 py-2.5 focus-within:bg-[#f7f8f5]">
              <Search className="h-5 w-5 shrink-0 text-[#718077]" aria-hidden="true" />
              <span className="sr-only">Service ou professionnel recherché</span>
              <input
                type="search"
                placeholder="Un service, une entreprise…"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                className="w-full min-w-0 bg-transparent text-sm text-[#26332b] outline-none placeholder:text-[#929a93]"
              />
            </label>

            <span className="h-8 w-px bg-[#e7e9e3]" aria-hidden="true" />

            <div className="w-44 shrink-0 px-1">
              <CitySelectDropdown
                value={selectedCity}
                onChange={setSelectedCity}
                variant="hero"
                className="w-full"
              />
            </div>

            <button
              type="submit"
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#155b40] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#104b34] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155b40]"
            >
              Rechercher
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#657168] md:mt-4">
            <span className="hidden font-medium text-[#7a837c] md:inline">Suggestions :</span>
            {[
              { label: 'Cliniques', query: 'Clinique' },
              { label: 'Artisans', query: 'Artisan' },
              { label: 'Restaurants', query: 'Restaurant' },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  setSearchQuery(item.query);
                  setActiveView('explore');
                }}
                className="border-b border-[#b9c4bb] pb-0.5 transition-colors hover:border-[#155b40] hover:text-[#155b40]"
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            <button
              type="button"
              onClick={() => setActiveView('explore')}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#155b40] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#104b34] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155b40] md:hidden"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              Explorer le répertoire
            </button>
            <button
              type="button"
              onClick={() => setActiveView('devenir-vendeur')}
              className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-[#245f46] transition-colors hover:text-[#103f2d]"
            >
              <Building2 className="h-4 w-4" aria-hidden="true" />
              Je propose un service
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setActiveView('how-it-works')}
              className="inline-flex min-h-10 items-center gap-2 text-sm text-[#657168] transition-colors hover:text-[#245f46]"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Comment ça marche
            </button>
          </div>
        </div>

        <div
          className="relative md:col-span-5"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocus={() => setIsPaused(true)}
        >
          <div className="relative aspect-[1.38/1] min-h-[250px] overflow-hidden rounded-[1.35rem] bg-[#e5ece6] md:aspect-[0.88/1] md:min-h-[430px] md:rounded-[1.6rem]">
            {currentSlide?.imageUrl ? (
              <AnimatePresence mode="wait">
                <motion.img
                  key={currentSlide.id}
                  src={currentSlide.imageUrl}
                  alt={currentSlide.title}
                  className="absolute inset-0 h-full w-full object-cover"
                  initial={{ opacity: 0, scale: 1.025 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45, ease: 'easeOut' }}
                />
              </AnimatePresence>
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-[linear-gradient(135deg,#e4ece5_0%,#d9e5dc_100%)]">
                <div className="absolute inset-0 opacity-50 [background-image:linear-gradient(30deg,transparent_48%,#b8cabe_49%,#b8cabe_50%,transparent_51%),linear-gradient(150deg,transparent_48%,#c3d3c7_49%,#c3d3c7_50%,transparent_51%)] [background-size:84px_72px]" />
                <div className="relative flex h-20 w-20 items-center justify-center rounded-full border border-white/80 bg-white/80 text-[#28694f] shadow-sm">
                  <MapPin className="h-9 w-9" strokeWidth={1.5} aria-hidden="true" />
                </div>
              </div>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-[#10261b]/75 via-transparent to-[#10261b]/10" aria-hidden="true" />

            <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full border border-white/60 bg-white/90 px-3 py-2 text-xs font-medium text-[#28382e] shadow-sm backdrop-blur-sm md:left-5 md:top-5">
              <MapPin className="h-3.5 w-3.5 text-[#28694f]" aria-hidden="true" />
              {currentSlide ? `${currentSlide.city} · ${currentSlide.region}` : 'Partout au Cameroun'}
            </div>

            <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3 text-white md:bottom-6 md:left-6 md:right-6">
              <div className="min-w-0">
                <div className="mb-1 text-[10px] font-semibold tracking-[0.14em] text-white/75 uppercase">À découvrir</div>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentSlide?.id || 'fallback'}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -3 }}
                    transition={{ duration: 0.28 }}
                  >
                    <h2 className="line-clamp-2 font-display text-xl leading-tight tracking-[-0.02em] md:text-2xl">
                      {currentSlide?.title || 'Les bonnes adresses, partout au Cameroun'}
                    </h2>
                    {currentSlide?.description && (
                      <p className="mt-1.5 line-clamp-2 max-w-md text-xs leading-5 text-white/80 md:text-sm">
                        {currentSlide.description}
                      </p>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {activeSlides.length > 1 && (
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => showSlide(slideIndex - 1)}
                    aria-label="Photo précédente"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/35 bg-black/20 text-white transition-colors hover:bg-black/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => showSlide(slideIndex + 1)}
                    aria-label="Photo suivante"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/35 bg-black/20 text-white transition-colors hover:bg-black/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {activeSlides.length > 1 && (
            <div className="mt-3 flex justify-center gap-1.5" aria-label="Choisir une photo">
              {activeSlides.map((slide, index) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => showSlide(index)}
                  aria-label={`Afficher la photo ${index + 1}`}
                  aria-current={index === slideIndex ? 'true' : undefined}
                  className={`h-1.5 rounded-full transition-[width,background-color] ${index === slideIndex ? 'w-6 bg-[#28694f]' : 'w-1.5 bg-[#bdc9bf] hover:bg-[#718b7a]'}`}
                />
              ))}
            </div>
          )}

          {currentUser?.role === 'SUPER_ADMIN' && (
            <div className="mt-3 flex items-center justify-between text-xs text-[#68756c]">
              <span className="inline-flex items-center gap-1.5">
                <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                Photos de l’accueil
              </span>
              <button
                type="button"
                onClick={() => setActiveView('super-admin')}
                className="inline-flex items-center gap-1.5 font-medium text-[#245f46] hover:underline"
              >
                <Settings2 className="h-3.5 w-3.5" aria-hidden="true" />
                Modifier
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.section>
  );
};

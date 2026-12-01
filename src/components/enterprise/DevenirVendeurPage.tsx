import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CAMEROON_CITIES, SUBSCRIPTION_PLANS } from '../../data/initialData';
import { MetalBadge } from '../common/MetalBadge';
import { 
  Building2, CheckCircle2, ShieldCheck, ArrowRight, ArrowLeft, 
  Sparkles, Award, Crown, MapPin, Phone, Clock, FileText, Image as ImageIcon,
  AlertCircle
} from 'lucide-react';
import { deleteBusinessPhotos, uploadBusinessPhotos } from '../../services/businessPhotos';

export interface DevenirVendeurPageProps {
  onBack?: () => void;
  onCompleted?: () => void;
  onOpenAuth?: (mode?: 'login' | 'register') => void;
}

export const DevenirVendeurPage: React.FC<DevenirVendeurPageProps> = ({
  onBack,
  onCompleted,
  onOpenAuth
}) => {
  const { 
    currentUser, 
    categories, 
    registerNewEnterprise, 
    setActiveView, 
    checkEnterpriseNameSimilarity
  } = useApp();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedPlan, setSelectedPlan] = useState<'free' | 'plan_3000' | 'plan_5000' | 'plan_10000'>('plan_5000');

  // Form states
  const [name, setName] = useState('');
  const [category, setCategory] = useState(categories[0]?.name || 'Santé & Bien-être');
  const [subcategory, setSubcategory] = useState('');
  const [city, setCity] = useState(CAMEROON_CITIES[0].name);
  const [neighborhood, setNeighborhood] = useState(CAMEROON_CITIES[0].neighborhoods[0]);
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState(currentUser?.phoneNumber || '+237 6 ');
  const [whatsapp, setWhatsapp] = useState(currentUser?.phoneNumber || '+237 6 ');
  const [description, setDescription] = useState('');
  const [businessHours, setBusinessHours] = useState('Lun - Sam : 08h00 - 18h30');
  
  // First service/offer
  const [initialServiceName, setInitialServiceName] = useState('');
  const [initialServicePrice, setInitialServicePrice] = useState('15000');
  const [initialServicePhotos, setInitialServicePhotos] = useState<Array<{ file: File; preview: string }>>([]);

  const [similarityWarning, setSimilarityWarning] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const plans = SUBSCRIPTION_PLANS.map((plan) => ({
    id: plan.tier,
    tier: plan.badgeMetal || plan.tier,
    name: plan.name,
    subtitle: plan.subtitle,
    price: plan.priceXAF === 0
      ? 'Gratuit'
      : `${new Intl.NumberFormat('fr-FR').format(plan.priceXAF)} FCFA ${plan.period}`,
    icon: plan.tier === 'free' ? Sparkles : plan.badgeMetal === 'OR' ? Crown : plan.badgeMetal === 'ARGENT' ? ShieldCheck : Award,
    recommended: plan.recommended,
    features: plan.features,
  }));

  const handleNameChange = (val: string) => {
    setName(val);
    if (val.trim().length >= 4) {
      const sim = checkEnterpriseNameSimilarity(val);
      if (!sim.isAllowed) {
        setSimilarityWarning(`Ce nom est très similaire à "${sim.similarName}" (${sim.similarityScore}%). Veuillez choisir un nom unique.`);
      } else {
        setSimilarityWarning(null);
      }
    } else {
      setSimilarityWarning(null);
    }
  };

  const handleProceedToForm = () => {
    if (!currentUser || currentUser.role === 'VISITOR') {
      if (onOpenAuth) {
        onOpenAuth('register');
      } else {
        setActiveView('home');
      }
      return;
    }
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!name.trim()) {
      setErrorMsg('Veuillez indiquer le nom de votre entreprise.');
      return;
    }

    if (similarityWarning) {
      setErrorMsg(similarityWarning);
      return;
    }

    if (initialServicePhotos.length && !initialServiceName.trim()) {
      setErrorMsg('Ajoutez un titre à votre offre pour publier ses photos.');
      return;
    }

    setIsSubmitting(true);

    let servicePhotoUrls: string[] = [];
    try {
      if (initialServiceName.trim()) {
        servicePhotoUrls = await uploadBusinessPhotos(initialServicePhotos.map(photo => photo.file), `first-offer-${Date.now()}`);
      }
    } catch (error) {
      setIsSubmitting(false);
      setErrorMsg(error instanceof Error ? error.message : 'Les photos n’ont pas pu être envoyées. Vérifiez le stockage Supabase.');
      return;
    }

    const result = registerNewEnterprise({
      name: name.trim(),
      category,
      subcategory: subcategory.trim() || 'Services & Prestations',
      city,
      neighborhood,
      address: address.trim() || `${neighborhood}, ${city}`,
      phone: phone.trim(),
      whatsapp: whatsapp.trim() || phone.trim(),
      description: description.trim() || `Établissement ${name} au service des clients à ${city}.`,
      businessHours,
      planTier: selectedPlan,
      badgeMetal: selectedPlan === 'free' ? undefined : selectedPlan === 'plan_10000' ? 'OR' : selectedPlan === 'plan_5000' ? 'ARGENT' : 'BRONZE',
      services: initialServiceName.trim() ? [
        {
          id: `srv-${Date.now()}-init`,
          professionalId: '',
          title: initialServiceName.trim(),
          description: 'Prestation principale sur rendez-vous (+237)',
          priceXAF: parseInt(initialServicePrice) || 15000,
          durationMinutes: 60,
          category,
          images: servicePhotoUrls.length ? servicePhotoUrls : undefined,
          featuredImage: servicePhotoUrls[0]
        }
      ] : undefined
    });

    setIsSubmitting(false);

    if (!result.success) {
      await deleteBusinessPhotos(servicePhotoUrls);
      setErrorMsg(result.error || 'Erreur lors de l\'enregistrement de votre entreprise.');
      return;
    }

    initialServicePhotos.forEach(photo => URL.revokeObjectURL(photo.preview));
    setStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="bg-slate-50 min-h-screen py-10 sm:py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header Breadcrumb & Title */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <button
            type="button"
            onClick={() => onBack ? onBack() : setActiveView('home')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#005C3E] transition-colors mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Retour à l'accueil</span>
          </button>
          
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-[#005C3E] text-xs font-extrabold">
            <Sparkles className="w-3.5 h-3.5 text-[#E5A910]" />
            <span>Procédure Officielle • Devenir Vendeur au Cameroun (+237)</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Inscrire votre Entreprise sur PAGE 237
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Rejoignez le réseau officiel des prestataires camerounais certifiés. Choisissez votre formule, complétez vos informations et accédez à votre Tableau de Bord Administrateur.
          </p>

          {/* Stepper */}
          <div className="flex items-center justify-center gap-3 pt-4">
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold ${
              step === 1 ? 'bg-[#005C3E] text-white shadow-xs' : 'bg-slate-200 text-slate-700'
            }`}>
              <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-[11px]">1</span>
              <span>Choix de la formule</span>
            </div>

            <div className="w-6 h-0.5 bg-slate-300" />

            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold ${
              step === 2 ? 'bg-[#005C3E] text-white shadow-xs' : 'bg-slate-200 text-slate-700'
            }`}>
              <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-[11px]">2</span>
              <span>Informations entreprise</span>
            </div>

            <div className="w-6 h-0.5 bg-slate-300" />

            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold ${
              step === 3 ? 'bg-[#005C3E] text-white shadow-xs' : 'bg-slate-200 text-slate-700'
            }`}>
              <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-[11px]">3</span>
              <span>Activation Administrateur</span>
            </div>
          </div>
        </div>

        {/* STEP 1: CHOIX DE L'ABONNEMENT */}
        {step === 1 && (
          <div className="space-y-8 animate-in fade-in duration-300">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {plans.map((p) => {
                const IconComponent = p.icon;
                const isSelected = selectedPlan === p.id;

                return (
                  <div
                    key={p.id}
                    className={`rounded-3xl p-6 sm:p-7 border-2 transition-all relative flex flex-col justify-between ${
                      isSelected 
                        ? 'border-[#005C3E] shadow-xl bg-white scale-102 ring-4 ring-emerald-500/10' 
                        : 'border-slate-200 bg-white/80 hover:border-slate-300 hover:shadow-md'
                    }`}
                  >
                    {p.recommended && (
                      <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1 bg-[#005C3E] text-white text-[11px] font-black rounded-full uppercase tracking-wider shadow-md">
                        Recommandé
                      </span>
                    )}

                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                          p.tier === 'OR' ? 'bg-amber-100 text-amber-800' : p.tier === 'ARGENT' ? 'bg-slate-100 text-slate-800' : p.tier === 'free' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-50 text-amber-900'
                        }`}>
                          <IconComponent className="w-6 h-6" />
                        </div>
                        {p.tier === 'free'
                          ? <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-800">Découverte</span>
                          : <MetalBadge tier={p.tier} size="sm" />}
                      </div>

                      <h3 className="text-lg font-black text-slate-900">{p.name}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">{p.subtitle}</p>

                      <div className="mt-4 mb-6">
                        <span className="text-2xl font-black text-[#005C3E]">{p.price}</span>
                      </div>

                      <div className="space-y-2.5 border-t border-slate-100 pt-5">
                        {p.features.map((feat, idx) => (
                          <div key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                            <CheckCircle2 className="w-4 h-4 text-[#005C3E] shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-6 mt-6 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => setSelectedPlan(p.id)}
                        aria-pressed={isSelected}
                        className={`w-full py-3 px-4 rounded-xl font-black text-xs transition-all flex items-center justify-center gap-2 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#005C3E] ${
                          isSelected 
                            ? 'bg-[#005C3E] text-white shadow-md hover:bg-[#086F4B]' 
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                        }`}
                      >
                        <span>{isSelected ? 'Formule sélectionnée' : 'Choisir cette formule'}</span>
                        {isSelected && <CheckCircle2 className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="text-center pt-4">
              <button
                type="button"
                onClick={handleProceedToForm}
                className="px-8 py-4 bg-[#005C3E] hover:bg-[#086F4B] text-white font-black text-sm rounded-2xl shadow-xl transition-all inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Continuer avec la formule sélectionnée</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: FORMULAIRE ENTREPRISE */}
        {step === 2 && (
          <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-xl space-y-8 animate-in fade-in duration-300">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-xl font-black text-slate-900">Renseignez votre Établissement</h3>
                <p className="text-xs text-slate-500 mt-1">Formule sélectionnée : <span className="font-bold text-[#005C3E]">{plans.find(p => p.id === selectedPlan)?.name}</span></p>
              </div>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Changer d'abonnement</span>
              </button>
            </div>

            {errorMsg && (
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {similarityWarning && (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>{similarityWarning}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Nom */}
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-bold text-slate-800">
                  Nom officiel de l'entreprise ou du commerce *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="Ex: Hôtel Sawa Bonanjo, Clinique Medix, Salon Diva..."
                  className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-[#005C3E] text-xs font-semibold"
                />
              </div>

              {/* Secteur / Catégorie */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800">
                  Secteur d'activité principal *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-[#005C3E] text-xs bg-white"
                >
                  {categories.map(c => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>

              {/* Sous-catégorie */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800">
                  Spécialité / Sous-catégorie
                </label>
                <input
                  type="text"
                  value={subcategory}
                  onChange={(e) => setSubcategory(e.target.value)}
                  placeholder="Ex: Hébergement, Chirurgie dentaire, Coiffure mixte..."
                  className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-[#005C3E] text-xs"
                />
              </div>

              {/* Ville */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800">
                  Ville au Cameroun *
                </label>
                <select
                  value={city}
                  onChange={(e) => {
                    setCity(e.target.value);
                    const cityData = CAMEROON_CITIES.find(c => c.name === e.target.value);
                    if (cityData && cityData.neighborhoods.length > 0) {
                      setNeighborhood(cityData.neighborhoods[0]);
                    }
                  }}
                  className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-[#005C3E] text-xs bg-white"
                >
                  {CAMEROON_CITIES.map(c => (
                    <option key={c.name} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>

              {/* Quartier */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800">
                  Quartier à {city} *
                </label>
                <select
                  value={neighborhood}
                  onChange={(e) => setNeighborhood(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-[#005C3E] text-xs bg-white"
                >
                  {CAMEROON_CITIES.find(c => c.name === city)?.neighborhoods.map(nh => (
                    <option key={nh} value={nh}>{nh}</option>
                  ))}
                </select>
              </div>

              {/* Adresse physique */}
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-bold text-slate-800">
                  Adresse physique & Repère local *
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Ex: Face Boulangerie Saker, Boulevard de la Liberté"
                  className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-[#005C3E] text-xs"
                />
              </div>

              {/* Téléphone */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800">
                  Numéro de téléphone d'appel (+237) *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+237 6 77 00 00 00"
                  className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-[#005C3E] text-xs font-mono"
                />
              </div>

              {/* WhatsApp */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800">
                  Numéro WhatsApp commercial (+237) *
                </label>
                <input
                  type="tel"
                  required
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="+237 6 98 00 00 00"
                  className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-[#005C3E] text-xs font-mono"
                />
              </div>

              {/* Description */}
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-bold text-slate-800">
                  Description détaillée de votre activité *
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Présentez vos services, votre expérience, vos équipements..."
                  className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-[#005C3E] text-xs"
                />
              </div>

              {/* Horaires */}
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-bold text-slate-800">
                  Horaires d'ouverture
                </label>
                <input
                  type="text"
                  value={businessHours}
                  onChange={(e) => setBusinessHours(e.target.value)}
                  placeholder="Lun - Sam : 08h00 - 18h30 (ou 24h/24)"
                  className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-[#005C3E] text-xs"
                />
              </div>

              {/* Première proposition / offre */}
              <div className="space-y-3 md:col-span-2 p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                <h4 className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#E5A910]" />
                  <span>Votre première proposition / offre (Recommandé)</span>
                </h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-700">Titre de la proposition</label>
                    <input
                      type="text"
                      value={initialServiceName}
                      onChange={(e) => setInitialServiceName(e.target.value)}
                      placeholder="Ex: Chambre Standard avec Douche"
                      className="w-full mt-1 p-2 bg-white rounded-xl border border-slate-200 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-700">Prix (FCFA)</label>
                    <input
                      type="number"
                      value={initialServicePrice}
                      onChange={(e) => setInitialServicePrice(e.target.value)}
                      placeholder="15000"
                      className="w-full mt-1 p-2 bg-white rounded-xl border border-slate-200 text-xs"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700">Photos de l’offre <span className="font-normal text-slate-500">({initialServicePhotos.length}/5)</span></label>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    onChange={(event) => {
                      const files = Array.from(event.target.files || []);
                      event.currentTarget.value = '';
                      const accepted = files.filter(file => ['image/jpeg', 'image/png', 'image/webp'].includes(file.type) && file.size <= 5 * 1024 * 1024);
                      const remaining = Math.max(0, 5 - initialServicePhotos.length);
                      if (accepted.length !== files.length || accepted.length > remaining) {
                        setErrorMsg('Ajoutez au maximum 5 photos JPG, PNG ou WebP (5 Mo chacune).');
                      } else {
                        setErrorMsg(null);
                      }
                      setInitialServicePhotos(previous => [...previous, ...accepted.slice(0, remaining).map(file => ({ file, preview: URL.createObjectURL(file) }))]);
                    }}
                    className="w-full mt-1 p-2 bg-white rounded-xl border border-slate-200 text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-2 file:font-semibold file:text-[#155b40]"
                  />
                  <p className="mt-1 text-[11px] text-slate-500">Facultatif — jusqu’à 5 photos, 5 Mo chacune.</p>
                  {initialServicePhotos.length > 0 && <div className="mt-2 grid grid-cols-5 gap-2">
                    {initialServicePhotos.map((photo, index) => (
                      <div key={`${photo.file.name}-${index}`} className="relative aspect-square overflow-hidden rounded-lg">
                        <img src={photo.preview} alt={`Photo ${index + 1}`} className="h-full w-full object-cover" />
                        <button type="button" onClick={() => { URL.revokeObjectURL(photo.preview); setInitialServicePhotos(previous => previous.filter((_, photoIndex) => photoIndex !== index)); }} className="absolute inset-x-1 bottom-1 rounded bg-black/70 py-1 text-[9px] font-semibold text-white">Retirer</button>
                      </div>
                    ))}
                  </div>}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-5 py-3 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Retour
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="px-8 py-3.5 rounded-xl bg-[#005C3E] hover:bg-[#086F4B] text-white text-xs font-black shadow-lg transition-all flex items-center gap-2 cursor-pointer"
              >
                {isSubmitting ? (
                  <span>Enregistrement en cours...</span>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Valider & Inscrire mon entreprise</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: CONFIRMATION & PASSAGE AU RÔLE ADMINISTRATEUR */}
        {step === 3 && (
          <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-xl text-center space-y-6 max-w-xl mx-auto animate-in zoom-in-95 duration-300">
            <div className="w-20 h-20 rounded-full bg-emerald-50 text-[#005C3E] mx-auto flex items-center justify-center border-2 border-emerald-200 shadow-inner">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div>
              <span className="px-3 py-1 bg-purple-50 text-purple-800 border border-purple-200 rounded-full text-xs font-black uppercase tracking-wider inline-block mb-3">
                Rôle Actif : Administrateur Actif
              </span>
              <h2 className="text-2xl font-black text-slate-900">
                Félicitations ! Votre entreprise « {name} » est inscrite
              </h2>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                Votre compte a été définitivement promu au rang d'<strong>Administrateur</strong>. Vous pouvez dès maintenant gérer vos offres, répondre aux messages, consulter vos statistiques et suivre vos réservations.
              </p>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center">
              <button
                type="button"
                onClick={() => onCompleted ? onCompleted() : setActiveView('pro-dashboard')}
                className="px-6 py-3.5 rounded-2xl bg-[#005C3E] hover:bg-[#086F4B] text-white text-xs font-black shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Building2 className="w-4 h-4" />
                <span>Accéder à mon Tableau de Bord Administrateur</span>
              </button>

              <button
                type="button"
                onClick={() => onBack ? onBack() : setActiveView('home')}
                className="px-6 py-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all cursor-pointer"
              >
                <span>Retour à l'accueil</span>
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

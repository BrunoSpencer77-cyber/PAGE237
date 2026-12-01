import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CAMEROON_CITIES } from '../../data/initialData';
import { 
  X, Building2, MapPin, Phone, ShieldCheck, 
  AlertTriangle, CheckCircle2, Sparkles, Clock, FileText, ArrowRight, Image as ImageIcon
} from 'lucide-react';
import { CustomSelectDropdown } from '../common/CustomSelectDropdown';
import { deleteBusinessPhotos, uploadBusinessPhotos } from '../../services/businessPhotos';

export const RegisterEnterpriseModal: React.FC = () => {
  const { 
    isRegisterEnterpriseModalOpen, 
    setIsRegisterEnterpriseModalOpen, 
    currentUser, 
    professionals, 
    categories, 
    canCreateNewEnterprise, 
    checkEnterpriseNameSimilarity, 
    registerNewEnterprise, 
    setActiveView 
  } = useApp();

  const [name, setName] = useState('');
  const [category, setCategory] = useState(categories[0]?.name || 'Restaurants & Alimentation');
  const [subcategory, setSubcategory] = useState('');
  const [city, setCity] = useState(CAMEROON_CITIES[0].name);
  const [neighborhood, setNeighborhood] = useState(CAMEROON_CITIES[0].neighborhoods[0]);
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState(currentUser?.phoneNumber || '+237 6 ');
  const [whatsapp, setWhatsapp] = useState(currentUser?.phoneNumber || '+237 6 ');
  const [description, setDescription] = useState('');
  const [businessHours, setBusinessHours] = useState('Lun - Sam : 08h00 - 18h30');
  const [initialServiceName, setInitialServiceName] = useState('');
  const [initialServicePrice, setInitialServicePrice] = useState('15000');
  const [initialServicePhotos, setInitialServicePhotos] = useState<Array<{ file: File; preview: string }>>([]);

  const [similarityWarning, setSimilarityWarning] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isRegisterEnterpriseModalOpen) return null;

  const currentCityData = CAMEROON_CITIES.find(c => c.name === city);
  const userPros = professionals.filter(p => p.userId === currentUser?.id);
  const orderIndex = userPros.length + 1;
  const multiCheck = canCreateNewEnterprise(currentUser?.id || 'guest');

  const handleNameChange = (val: string) => {
    setName(val);
    if (val.trim().length >= 4) {
      const sim = checkEnterpriseNameSimilarity(val);
      if (!sim.isAllowed) {
        setSimilarityWarning(`Nom trop similaire à "${sim.similarName}" (${sim.similarityScore}%). Veuillez choisir un nom distinct.`);
      } else {
        setSimilarityWarning(null);
      }
    } else {
      setSimilarityWarning(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!name.trim()) {
      setErrorMsg('Veuillez indiquer le nom de l\'entreprise.');
      return;
    }

    if (similarityWarning) {
      setErrorMsg(similarityWarning);
      return;
    }

    if (!multiCheck.canCreate) {
      setErrorMsg(multiCheck.reason || 'Création non autorisée par les règles de la plateforme.');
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
        servicePhotoUrls = await uploadBusinessPhotos(initialServicePhotos.map(photo => photo.file), `enterprise-offer-${Date.now()}`);
      }
    } catch (error) {
      setIsSubmitting(false);
      setErrorMsg(error instanceof Error ? error.message : 'Les photos n’ont pas pu être envoyées. Vérifiez le stockage Supabase.');
      return;
    }

    const result = registerNewEnterprise({
      name: name.trim(),
      category,
      subcategory: subcategory.trim() || 'Prestations & Services',
      city,
      neighborhood,
      address: address.trim() || `${neighborhood}, ${city}`,
      phone: phone.trim(),
      whatsapp: whatsapp.trim() || phone.trim(),
      description: description.trim() || `Établissement ${name} au service des clients à ${city}.`,
      businessHours,
      services: initialServiceName.trim() ? [
        {
          id: `srv-${Date.now()}-init`,
          professionalId: '',
          title: initialServiceName.trim(),
          description: 'Prestation initiale sur rendez-vous',
          priceXAF: parseInt(initialServicePrice) || 10000,
          durationMinutes: 60,
          category: category || 'Services',
          images: servicePhotoUrls.length ? servicePhotoUrls : undefined,
          featuredImage: servicePhotoUrls[0]
        }
      ] : undefined
    });

    setIsSubmitting(false);

    if (!result.success) {
      await deleteBusinessPhotos(servicePhotoUrls);
      setErrorMsg(result.error || 'Erreur lors de l\'enregistrement.');
      return;
    }

    initialServicePhotos.forEach(photo => URL.revokeObjectURL(photo.preview));
    setSuccessMsg(
      multiCheck.requiresAdminApproval
        ? `Entreprise "${name}" enregistrée avec succès ! Étant votre ${orderIndex}ème entreprise, elle a été placée dans la file d'approbation manuelle du Super Admin.`
        : `Félicitations ! L'entreprise "${name}" a été créée avec succès.`
    );

    setTimeout(() => {
      setIsRegisterEnterpriseModalOpen(false);
      setActiveView('pro-dashboard');
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="p-6 bg-gradient-to-r from-slate-900 via-[#072419] to-[#005C3E] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center text-emerald-300">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-black tracking-tight">Inscrire une Entreprise</h3>
                <span className="px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 text-[10px] font-black">
                  Rang #{orderIndex}
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Créez votre vitrine professionnelle et valorisez vos offres au Cameroun (+237)
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsRegisterEnterpriseModalOpen(false)}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Multi-Enterprise Rule Alert Box */}
        <div className="px-6 pt-4 shrink-0">
          {orderIndex === 1 ? (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-900 flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#005C3E] shrink-0" />
              <span><strong>1ère entreprise :</strong> Création directe et gratuite. Vous pourrez ensuite demander votre badge Vérifié.</span>
            </div>
          ) : orderIndex === 2 ? (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-2xl text-xs text-blue-900 flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
              <span><strong>2ème entreprise :</strong> Votre première entreprise est vérifiée ! Votre 2ème entreprise sera validée immédiatement.</span>
            </div>
          ) : (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-900 flex items-center gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span><strong>3ème entreprise ou plus :</strong> Chaque nouvelle entreprise est soumise à l'approbation manuelle du Super Admin avant diffusion publique.</span>
            </div>
          )}
        </div>

        {/* Modal Body Form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
          
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-black flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Business Name */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Nom de l'établissement / entreprise *
            </label>
            <input 
              type="text"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="Ex: Hôtel Sawa Kribi, Boulangerie Acropole, Salon Glamour..."
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm font-semibold focus:outline-none focus:border-[#005C3E] focus:bg-white transition-all"
            />
            {similarityWarning && (
              <p className="text-[11px] text-amber-700 font-bold mt-1 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                {similarityWarning}
              </p>
            )}
          </div>

          {/* Category & Subcategory */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Secteur / Catégorie *
              </label>
              <CustomSelectDropdown 
                options={categories.map(c => ({ value: c.name, label: c.name }))}
                value={category}
                onChange={setCategory}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Sous-catégorie ou Spécialité
              </label>
              <input 
                type="text"
                value={subcategory}
                onChange={(e) => setSubcategory(e.target.value)}
                placeholder="Ex: Grillades, Coiffure Afro, Dépannage..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm font-semibold focus:outline-none focus:border-[#005C3E] focus:bg-white transition-all"
              />
            </div>
          </div>

          {/* City & Neighborhood */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#005C3E]" />
                Ville (Cameroun) *
              </label>
              <CustomSelectDropdown 
                options={CAMEROON_CITIES.map(c => ({ value: c.name, label: c.name }))}
                value={city}
                onChange={(newCity) => {
                  setCity(newCity);
                  const found = CAMEROON_CITIES.find(c => c.name === newCity);
                  if (found && found.neighborhoods[0]) {
                    setNeighborhood(found.neighborhoods[0]);
                  }
                }}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Quartier *
              </label>
              <CustomSelectDropdown 
                options={(currentCityData?.neighborhoods || ['Centre']).map(n => ({ value: n, label: n }))}
                value={neighborhood}
                onChange={setNeighborhood}
              />
            </div>
          </div>

          {/* Address */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Adresse précise / Repère connu
            </label>
            <input 
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Ex: Face Station Total, Rue des Cocotiers, Boulevard de la Liberté"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm font-medium focus:outline-none focus:border-[#005C3E] focus:bg-white transition-all"
            />
          </div>

          {/* Phone & WhatsApp */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-[#005C3E]" />
                Numéro d'appel direct (+237) *
              </label>
              <input 
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+237 6 77 00 00 00"
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm font-mono font-semibold focus:outline-none focus:border-[#005C3E] focus:bg-white transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Numéro WhatsApp Business (+237)
              </label>
              <input 
                type="text"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="+237 6 99 00 00 00"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm font-mono font-semibold focus:outline-none focus:border-[#005C3E] focus:bg-white transition-all"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Description de l'activité & engagements clients
            </label>
            <textarea 
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Présentez vos services, votre expérience, vos équipements et vos conditions d'accueil..."
              className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm font-medium focus:outline-none focus:border-[#005C3E] focus:bg-white transition-all"
            />
          </div>

          {/* Initial Service / Proposition (Optional) */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
            <div className="flex items-center gap-2 text-xs font-black text-slate-800">
              <Sparkles className="w-4 h-4 text-[#E5A910]" />
              <span>Première offre ou prestation à publier (Optionnel)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input 
                type="text"
                value={initialServiceName}
                onChange={(e) => setInitialServiceName(e.target.value)}
                placeholder="Ex: Chambre Standard avec Balcon / Vidange Moteur"
                className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium focus:outline-none focus:border-[#005C3E]"
              />
              <div className="relative">
                <input 
                  type="number"
                  value={initialServicePrice}
                  onChange={(e) => setInitialServicePrice(e.target.value)}
                  placeholder="Prix en FCFA"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-mono font-bold focus:outline-none focus:border-[#005C3E]"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">
                  XAF
                </span>
              </div>
            </div>
            <div>
              <label className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
                <ImageIcon className="h-3.5 w-3.5 text-[#155b40]" />
                Photos de l’offre ({initialServicePhotos.length}/5)
              </label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={(event) => {
                  const files = Array.from(event.target.files || []);
                  event.currentTarget.value = '';
                  const accepted = files.filter(file => ['image/jpeg', 'image/png', 'image/webp'].includes(file.type) && file.size <= 5 * 1024 * 1024);
                  const remaining = Math.max(0, 5 - initialServicePhotos.length);
                  if (accepted.length !== files.length || accepted.length > remaining) setErrorMsg('Ajoutez au maximum 5 photos JPG, PNG ou WebP (5 Mo chacune).');
                  else setErrorMsg(null);
                  setInitialServicePhotos(previous => [...previous, ...accepted.slice(0, remaining).map(file => ({ file, preview: URL.createObjectURL(file) }))]);
                }}
                className="w-full rounded-xl border border-slate-200 bg-white p-2 text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-2 file:font-semibold file:text-[#155b40]"
              />
              <p className="mt-1 text-[11px] text-slate-500">Jusqu’à 5 photos, 5 Mo chacune.</p>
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

          {/* Submit Buttons */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsRegisterEnterpriseModalOpen(false)}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50 cursor-pointer"
            >
              Annuler
            </button>

            <button
              type="submit"
              disabled={isSubmitting || !multiCheck.canCreate}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-[#005C3E] hover:bg-[#086F4B] text-white font-extrabold text-xs shadow-md transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              <span>{isSubmitting ? 'Enregistrement...' : 'Valider & Créer l\'entreprise'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};

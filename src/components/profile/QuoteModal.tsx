import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Professional } from '../../types';
import { X, DollarSign, CheckCircle2, User, Phone, Mail } from 'lucide-react';
import { verifyCameroonPhoneWithPython } from '../../services/pythonApi';

interface QuoteModalProps {
  pro: Professional;
  onClose: () => void;
}

export const QuoteModal: React.FC<QuoteModalProps> = ({ pro, onClose }) => {
  const { createQuoteRequest, currentUser, logInteraction } = useApp();

  const [serviceTitle, setServiceTitle] = useState(pro.services[0]?.title || '');
  const [description, setDescription] = useState('');
  const [budgetXAF, setBudgetXAF] = useState<number | ''>('');
  const [clientName, setClientName] = useState(currentUser?.displayName || '');
  const [clientPhone, setClientPhone] = useState(currentUser?.phoneNumber || '');
  const [clientEmail, setClientEmail] = useState(currentUser?.email || '');
  const [submitted, setSubmitted] = useState(false);
  const [phoneError, setPhoneError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceTitle || !description || !clientName || !clientPhone) return;

    const check = await verifyCameroonPhoneWithPython(clientPhone);
    if (!check.valid) {
      setPhoneError(check.error || 'Numéro camerounais (+237) non valide');
      return;
    }
    setPhoneError('');

    createQuoteRequest({
      clientId: currentUser?.id || 'client-anon',
      professionalId: pro.id,
      serviceTitle,
      description,
      budgetXAF: budgetXAF ? Number(budgetXAF) : undefined,
      clientName,
      clientPhone: check.formatted_international || clientPhone,
      clientEmail: clientEmail || undefined,
    });

    logInteraction(pro.id, 'phone_click');
    setSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative border border-slate-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-6">
          <span className="text-[11px] font-bold text-[#E5A910] uppercase tracking-wider bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
            Demande de devis gratuit
          </span>
          <h3 className="text-xl font-extrabold text-slate-900 mt-2">
            Demander une offre à {pro.name}
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Recevez une proposition détaillée chiffrée en Franc CFA (XAF) sans engagement.
          </p>
        </div>

        {submitted ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-[#005C3E] mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h4 className="text-lg font-bold text-slate-900">Demande de devis expédiée !</h4>
            <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
              Votre cahier des charges pour <strong>{serviceTitle}</strong> a bien été notifié à {pro.name}. L'entreprise examinera votre demande et vous répondra au {clientPhone}.
            </p>
            <button
              onClick={onClose}
              className="mt-4 px-6 py-2.5 bg-[#005C3E] text-white text-xs font-bold rounded-xl hover:bg-[#086F4B]"
            >
              Fermer la fenêtre
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Prestation concernée</label>
              <input
                type="text"
                placeholder="Ex: Rénovation électrique, Création d'application..."
                value={serviceTitle}
                onChange={(e) => setServiceTitle(e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#005C3E]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Description détaillée du besoin</label>
              <textarea
                rows={3}
                placeholder="Indiquez les volumes, la superficie, les fonctionnalités ou toute contrainte technique..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#005C3E]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Budget indicatif estimé (XAF) (optionnel)</label>
              <div className="flex items-center gap-2 border border-slate-200 rounded-xl px-2.5 py-2 bg-slate-50">
                <DollarSign className="w-4 h-4 text-[#005C3E]" />
                <input
                  type="number"
                  placeholder="Ex: 250000"
                  value={budgetXAF}
                  onChange={(e) => setBudgetXAF(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full bg-transparent text-xs focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Votre nom</label>
                <div className="flex items-center gap-2 border border-slate-200 rounded-xl px-2.5 py-2 bg-slate-50">
                  <User className="w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Marc Kamdem"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full bg-transparent text-xs focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Téléphone (+237)</label>
                <div className="flex items-center gap-2 border border-slate-200 rounded-xl px-2.5 py-2 bg-slate-50">
                  <Phone className="w-4 h-4 text-[#E5A910]" />
                  <input
                    type="text"
                    placeholder="699 45 67 89"
                    value={clientPhone}
                    onChange={(e) => {
                      setClientPhone(e.target.value);
                      setPhoneError('');
                    }}
                    className="w-full bg-transparent text-xs focus:outline-none"
                    required
                  />
                </div>
              </div>
            </div>

            {phoneError && (
              <p className="text-[11px] text-red-600 font-semibold">{phoneError}</p>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Adresse e-mail (optionnel)</label>
              <div className="flex items-center gap-2 border border-slate-200 rounded-xl px-2.5 py-2 bg-slate-50">
                <Mail className="w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  placeholder="client@gmail.com"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  className="w-full bg-transparent text-xs focus:outline-none"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 bg-[#E5A910] hover:bg-[#D49800] text-slate-950 text-xs font-bold rounded-xl shadow-md transition-colors"
              >
                Envoyer la demande de devis
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

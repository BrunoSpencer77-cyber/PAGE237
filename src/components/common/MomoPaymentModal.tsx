import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { X, ShieldCheck, CheckCircle2, AlertCircle, Smartphone, Lock } from 'lucide-react';
import { verifyCameroonPhoneWithPython } from '../../services/pythonApi';

interface MomoPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  planTier: 'pro_monthly' | 'pro_quarterly' | 'pro_annual';
  planName: string;
  amountXAF: number;
  proId: string;
}

export const MomoPaymentModal: React.FC<MomoPaymentModalProps> = ({
  isOpen, onClose, planTier, planName, amountXAF, proId
}) => {
  const { subscribeToPlan } = useApp();

  const [operator, setOperator] = useState<'MTN_MOMO' | 'ORANGE_MONEY'>('MTN_MOMO');
  const [phone, setPhone] = useState('677123456');
  const [operatorDetected, setOperatorDetected] = useState('MTN Cameroon');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successData, setSuccessData] = useState<{ success: boolean; ref?: string } | null>(null);

  if (!isOpen) return null;

  const handlePhoneChange = async (val: string) => {
    setPhone(val);
    setErrorMsg('');
    if (val.length >= 9) {
      const res = await verifyCameroonPhoneWithPython(val);
      if (res.valid) {
        setOperatorDetected(res.operator || '');
        if (res.operator?.includes('Orange')) {
          setOperator('ORANGE_MONEY');
        } else if (res.operator?.includes('MTN')) {
          setOperator('MTN_MOMO');
        }
      }
    }
  };

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    // Call server-side payment & subscription processor
    const result = await subscribeToPlan(proId, planTier, operator, phone);

    setLoading(false);
    if (result.success) {
      setSuccessData({ success: true, ref: `P237-TX-${Date.now()}` });
    } else {
      setErrorMsg(result.error || 'La transaction a échoué. Veuillez réessayer.');
    }
  };

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl relative border border-slate-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-6">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#005C3E] uppercase tracking-wider mb-1">
            <Lock className="w-3.5 h-3.5" />
            Paiement Sécurisé Mobile Money (+237)
          </div>
          <h3 className="text-xl font-extrabold text-slate-900">
            Souscrire à {planName}
          </h3>
          <p className="text-sm font-black text-[#005C3E] mt-1">
            Montant : {amountXAF.toLocaleString('fr-FR')} FCFA (XAF)
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Garantie : Période de grâce de 7 jours incluse en fin de validité
          </p>
        </div>

        {successData ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-[#005C3E] mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h4 className="text-lg font-bold text-slate-900">Paiement Mobile Money Confirmé !</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Votre abonnement <strong>{planName}</strong> est désormais actif. Votre facture officielle et votre reçu ont été générés.
            </p>
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs text-left">
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Montant débité :</span>
                <span className="font-bold text-slate-900">{amountXAF.toLocaleString('fr-FR')} XAF</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Opérateur :</span>
                <span className="font-bold text-emerald-800">{operator === 'MTN_MOMO' ? 'MTN Mobile Money' : 'Orange Money'}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Statut :</span>
                <span className="font-bold text-[#005C3E]">Encaissé & Validé côté serveur</span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-full py-2.5 bg-[#005C3E] text-white text-xs font-bold rounded-xl hover:bg-[#086F4B]"
            >
              Accéder à mon tableau de bord pro
            </button>
          </div>
        ) : (
          <form onSubmit={handlePay} className="space-y-4">
            {/* Operator choice */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                Sélectionnez votre moyen de paiement Mobile Money
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setOperator('MTN_MOMO')}
                  className={`p-3 rounded-xl border-2 flex flex-col items-center gap-1.5 transition-all ${
                    operator === 'MTN_MOMO' 
                      ? 'border-[#E5A910] bg-amber-50/50 shadow-xs' 
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="w-8 h-8 rounded-full bg-[#FFCC00] text-black font-black text-xs flex items-center justify-center">
                    MTN
                  </div>
                  <span className="text-xs font-bold text-slate-800">MTN MoMo</span>
                  <span className="text-[10px] text-slate-500">*126# Cameroun</span>
                </button>

                <button
                  type="button"
                  onClick={() => setOperator('ORANGE_MONEY')}
                  className={`p-3 rounded-xl border-2 flex flex-col items-center gap-1.5 transition-all ${
                    operator === 'ORANGE_MONEY' 
                      ? 'border-[#FF7900] bg-orange-50/50 shadow-xs' 
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="w-8 h-8 rounded-full bg-[#FF7900] text-white font-black text-xs flex items-center justify-center">
                    OM
                  </div>
                  <span className="text-xs font-bold text-slate-800">Orange Money</span>
                  <span className="text-[10px] text-slate-500">#150# Cameroun</span>
                </button>
              </div>
            </div>

            {/* Phone input */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Numéro de compte Mobile Money (+237)
              </label>
              <div className="flex items-center gap-2 border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50 focus-within:border-[#005C3E] focus-within:bg-white">
                <Smartphone className="w-4 h-4 text-[#005C3E]" />
                <input
                  type="text"
                  placeholder="Ex: 677 12 34 56"
                  value={phone}
                  onChange={(e) => handlePhoneChange(e.target.value)}
                  className="w-full bg-transparent text-xs font-bold text-slate-900 focus:outline-none"
                  required
                />
              </div>
              {operatorDetected && (
                <p className="text-[10px] text-emerald-700 mt-1 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-[#E5A910]" />
                  Opérateur détecté par Python : {operatorDetected}
                </p>
              )}
            </div>

            {errorMsg && (
              <div className="p-2.5 rounded-xl bg-red-50 text-red-600 text-xs flex items-center gap-2 font-medium">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 text-[11px] text-slate-600 space-y-2">
              <div className="flex items-center justify-between font-bold text-slate-800">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#005C3E]" />
                  Compte Bénéficiaire Agréé PAGE_237
                </span>
                <span className="text-[10px] text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full font-bold">
                  Certifié +237
                </span>
              </div>

              {/* Beneficiary Display according to operator */}
              <div className="p-2.5 rounded-xl bg-white border border-slate-200 space-y-1">
                {operator === 'ORANGE_MONEY' ? (
                  <>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-500 font-medium">Bénéficiaire :</span>
                      <strong className="text-orange-700 font-black text-[12px]">ABDOULAYE SAMBO BESBO</strong>
                    </div>
                    <div className="flex justify-between items-center text-[11px]">
                      <span className="text-slate-500">Numéro de transfert :</span>
                      <span className="font-mono font-bold text-slate-900">+237 698393507</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-500 font-medium">Bénéficiaire :</span>
                      <strong className="text-amber-800 font-black text-[12px]">NZESSEU NJOUONANG BRUNO</strong>
                    </div>
                    <div className="flex justify-between items-center text-[11px]">
                      <span className="text-slate-500">Numéro de transfert :</span>
                      <span className="font-mono font-bold text-slate-900">+237 689431609 / 689430916</span>
                    </div>
                  </>
                )}
                <div className="flex justify-between items-center text-[10px] text-slate-400 pt-1 border-t border-slate-100">
                  <span>Localisation Super Admin :</span>
                  <span className="font-semibold text-slate-600">Camp Sonel Essos, Yaoundé</span>
                </div>
              </div>

              <p className="text-[10px] text-slate-500 leading-relaxed">
                Vous recevrez une invite USSD sur votre téléphone ({operator === 'ORANGE_MONEY' ? 'Tapez #150#' : 'Tapez *126#'}) pour valider le débit avec votre code PIN personnel.
              </p>
              <p className="text-[10px] text-slate-400 pt-1 border-t border-slate-200">
                Email Super Admin : <strong className="text-slate-700">brunospencer77@gmail.com</strong>
              </p>
            </div>

            <div className="pt-2 flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-xs text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 bg-[#005C3E] hover:bg-[#086F4B] text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-2"
              >
                {loading ? 'Traitement Mobile Money...' : `Payer ${amountXAF.toLocaleString('fr-FR')} XAF`}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

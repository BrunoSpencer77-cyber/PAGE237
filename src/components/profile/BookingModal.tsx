import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Professional, ServiceItem } from '../../types';
import { 
  X, CheckCircle2, User, Phone, Smartphone, 
  CreditCard, ShieldCheck, Lock, Sparkles 
} from 'lucide-react';
import { verifyCameroonPhoneWithPython } from '../../services/pythonApi';
import { InteractiveDatePicker } from '../common/InteractiveDatePicker';
import { InteractiveTimePicker } from '../common/InteractiveTimePicker';
import { CustomSelectDropdown } from '../common/CustomSelectDropdown';
import { QrCodeView } from '../common/QrCodeView';
import { Invoice } from '../../types';

interface BookingModalProps {
  pro: Professional;
  service?: ServiceItem;
  onClose: () => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({ pro, service, onClose }) => {
  const { createBooking, currentUser, logInteraction, setActiveView } = useApp();

  const [selectedServiceId, setSelectedServiceId] = useState(service?.id || pro.services[0]?.id || '');
  const [date, setDate] = useState('2026-10-22');
  const [time, setTime] = useState('10:00');
  const [clientName, setClientName] = useState(currentUser?.displayName || '');
  const [clientPhone, setClientPhone] = useState(currentUser?.phoneNumber || '');
  const [generatedInvoice, setGeneratedInvoice] = useState<Invoice | null>(null);
  const [notes, setNotes] = useState('');
  const [paymentMode, setPaymentMode] = useState<'ORANGE_MONEY' | 'MTN_MOMO' | 'GIMAC_CARD'>('ORANGE_MONEY');
  const [momoNumber, setMomoNumber] = useState(currentUser?.phoneNumber || '677123456');
  const [momoStep, setMomoStep] = useState<'idle' | 'processing' | 'done'>('idle');
  const [submitted, setSubmitted] = useState(false);
  const [phoneError, setPhoneError] = useState('');

  const currentService = pro.services.find(s => s.id === selectedServiceId) || pro.services[0];
  const depositAmount = Math.round((currentService?.priceXAF || 10000) * 0.2); // 20% deposit

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || !time || !clientName || !clientPhone) return;

    // Validate phone via Python validator
    const check = await verifyCameroonPhoneWithPython(clientPhone);
    if (!check.valid) {
      setPhoneError(check.error || 'Veuillez saisir un numéro camerounais valide (+237)');
      return;
    }
    setPhoneError('');

    setMomoStep('processing');
    // Simulate Mobile Money USSD prompt and server validation
    setTimeout(() => {
      setMomoStep('done');
      const invNum = `FACT-237-${Math.floor(100000 + Math.random() * 900000)}`;
      createBooking({
        clientId: currentUser?.id || 'client-anon',
        professionalId: pro.id,
        serviceId: currentService.id,
        serviceName: currentService.title,
        date,
        time,
        clientName,
        clientPhone: check.formatted_international || clientPhone,
        notes: `${notes} [Paiement certifié via ${paymentMode === 'ORANGE_MONEY' ? 'Orange Money (#150#)' : paymentMode === 'MTN_MOMO' ? 'MTN MoMo (*126#)' : 'Carte Bancaire GIMAC/Visa'}]`,
        paidAmountXAF: currentService.priceXAF,
        paymentMethod: paymentMode === 'MTN_MOMO' ? 'MTN_MOMO' : 'ORANGE_MONEY'
      });

      const inv: Invoice = {
        id: `inv-${Date.now()}`,
        invoiceNumber: invNum,
        userId: currentUser?.id || 'usr-client-1',
        professionalId: pro.id,
        professionalName: pro.name,
        recipientName: clientName,
        clientPhone: check.formatted_international || clientPhone,
        serviceName: currentService.title,
        bookingDate: date,
        bookingTime: time,
        description: `Réservation : ${currentService.title} (${date} à ${time})`,
        amount: currentService.priceXAF,
        currency: 'XAF',
        status: 'PAID',
        paymentMethod: paymentMode === 'MTN_MOMO' ? 'MTN_MOMO' : 'ORANGE_MONEY',
        consumedStatus: 'NON_CONSOMME',
        qrCodeData: `PAGE237|${invNum}|${currentUser?.id || 'usr-client-1'}|${pro.id}|${currentService.priceXAF}|NON_CONSOMME|${Date.now()}`,
        createdAt: new Date().toISOString()
      };
      setGeneratedInvoice(inv);
      logInteraction(pro.id, 'booking_click');
      setSubmitted(true);
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl relative border border-slate-200 my-6">
        <button
          onClick={onClose}
          aria-label="Fermer la fenêtre de réservation"
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-5">
          <span className="text-[11px] font-bold text-[#005C3E] uppercase tracking-wider bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
            Prise de rendez-vous en ligne
          </span>
          <h3 className="text-xl font-extrabold text-slate-900 mt-2">
            Réserver auprès de {pro.name}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {pro.city} — {pro.neighborhood} • Tarifs officiels en FCFA (XAF)
          </p>
        </div>

        {submitted ? (
          <div className="text-center py-4 space-y-4">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-[#005C3E] mx-auto flex items-center justify-center shadow-inner">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h4 className="text-lg font-bold text-slate-900">Demande confirmée & Facture enregistrée !</h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Votre QR Code anti-double consommation est généré et sauvegardé dans vos tableaux de bord.
              </p>
            </div>

            {/* Embedded QR Code View */}
            {generatedInvoice && (
              <div className="border border-emerald-200 rounded-2xl overflow-hidden bg-emerald-50/30 p-2">
                <QrCodeView invoice={generatedInvoice} size={180} showDetails={false} />
              </div>
            )}

            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 text-xs text-left space-y-1.5 max-w-sm mx-auto">
              <div className="flex justify-between">
                <span className="text-slate-500">Prestation :</span>
                <span className="font-bold text-slate-900">{currentService.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Date et heure :</span>
                <span className="font-extrabold text-[#005C3E]">{date} à {time}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Montant total :</span>
                <span className="font-bold text-slate-900">{currentService.priceXAF.toLocaleString('fr-FR')} XAF</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 pt-2">
              <button
                onClick={() => {
                  onClose();
                  setActiveView('client-dashboard');
                }}
                className="flex-1 py-2.5 bg-[#005C3E] text-white text-xs font-bold rounded-xl hover:bg-[#086F4B] transition-colors shadow-xs"
              >
                Voir dans mon Tableau de Bord
              </button>
              <button
                onClick={onClose}
                className="px-4 py-2.5 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-200 transition-colors"
              >
                Fermer
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Service selector with CustomSelectDropdown */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Prestation choisie</label>
              <CustomSelectDropdown
                value={selectedServiceId}
                onChange={(sId) => setSelectedServiceId(sId)}
                size="sm"
                options={pro.services.map((s) => ({
                  value: s.id,
                  label: s.title,
                  subLabel: `${s.durationMinutes} min`,
                  badge: `${s.priceXAF.toLocaleString('fr-FR')} FCFA`
                }))}
              />
            </div>

            {/* DESIGNED SELECTIVE DATE & TIME PICKERS (No manual typing required) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <InteractiveDatePicker
                value={date}
                onChange={(newDate) => setDate(newDate)}
                label="Date souhaitée"
                required
              />

              <InteractiveTimePicker
                value={time}
                onChange={(newTime) => setTime(newTime)}
                label="Heure approximative"
                required
              />
            </div>

            {/* Client info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Votre nom complet</label>
                <div className="flex items-center gap-2 border border-slate-200 rounded-xl px-2.5 py-2 bg-slate-50 focus-within:bg-white focus-within:border-[#005C3E]">
                  <User className="w-4 h-4 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    placeholder="Ex: Marc Kamdem"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full bg-transparent text-xs focus:outline-none text-slate-900"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Téléphone WhatsApp (+237)</label>
                <div className="flex items-center gap-2 border border-slate-200 rounded-xl px-2.5 py-2 bg-slate-50 focus-within:bg-white focus-within:border-[#005C3E]">
                  <Phone className="w-4 h-4 text-[#E5A910] shrink-0" />
                  <input
                    type="text"
                    placeholder="Ex: 677 12 34 56"
                    value={clientPhone}
                    onChange={(e) => {
                      setClientPhone(e.target.value);
                      setPhoneError('');
                    }}
                    className="w-full bg-transparent text-xs focus:outline-none text-slate-900"
                    required
                  />
                </div>
              </div>
            </div>

            {phoneError && (
              <p className="text-[11px] text-red-600 font-semibold">{phoneError}</p>
            )}

            {/* MODE DE PAIEMENT : ORANGE MONEY & MOBILE MONEY */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                <span>Mode de paiement & règlement</span>
                <span className="text-[10px] text-emerald-800 font-semibold">Cameroun (+237)</span>
              </label>

              <div className="grid grid-cols-3 gap-2">
                {/* 1. Orange Money */}
                <button
                  type="button"
                  onClick={() => setPaymentMode('ORANGE_MONEY')}
                  className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                    paymentMode === 'ORANGE_MONEY'
                      ? 'border-[#FF6600] bg-orange-50 text-[#FF6600] font-bold shadow-xs ring-2 ring-[#FF6600]/20'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <div className="w-6 h-6 rounded-full bg-[#FF6600] text-white font-black text-[10px] mx-auto mb-1 flex items-center justify-center shadow-2xs">
                    OM
                  </div>
                  <p className="text-[11px] font-bold leading-tight text-slate-900">Orange Money</p>
                  <p className="text-[9px] text-slate-400 mt-0.5">#150# Cameroun</p>
                </button>

                {/* 2. MTN Mobile Money */}
                <button
                  type="button"
                  onClick={() => setPaymentMode('MTN_MOMO')}
                  className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                    paymentMode === 'MTN_MOMO'
                      ? 'border-[#FFCC00] bg-amber-50 text-amber-900 font-bold shadow-xs ring-2 ring-[#FFCC00]/30'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <div className="w-6 h-6 rounded-full bg-[#FFCC00] text-black font-black text-[10px] mx-auto mb-1 flex items-center justify-center shadow-2xs">
                    MoMo
                  </div>
                  <p className="text-[11px] font-bold leading-tight text-slate-900">MTN MoMo</p>
                  <p className="text-[9px] text-slate-400 mt-0.5">*126# Cameroun</p>
                </button>

                {/* 3. Carte Bancaire GIMAC / Visa */}
                <button
                  type="button"
                  onClick={() => setPaymentMode('GIMAC_CARD')}
                  className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                    paymentMode === 'GIMAC_CARD'
                      ? 'border-blue-600 bg-blue-50 text-blue-800 font-bold shadow-xs ring-2 ring-blue-500/20'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <CreditCard className="w-5 h-5 mx-auto mb-1.5 text-blue-600" />
                  <p className="text-[11px] font-bold leading-tight text-slate-900">Carte GIMAC</p>
                  <p className="text-[9px] text-slate-400 mt-0.5">Visa / UBA / Afriland</p>
                </button>
              </div>

              {/* Conditional Mobile Money prompt if selected */}
              {(paymentMode === 'ORANGE_MONEY' || paymentMode === 'MTN_MOMO') && (
                <div className={`mt-3 p-3 rounded-2xl border text-xs space-y-2 ${
                  paymentMode === 'ORANGE_MONEY' ? 'bg-orange-50/60 border-orange-200' : 'bg-amber-50/60 border-amber-200'
                }`}>
                  <div className="flex items-center justify-between font-bold">
                    <span className="flex items-center gap-1.5 text-slate-800">
                      <Lock className="w-3.5 h-3.5 text-[#005C3E]" />
                      Acompte de confirmation sécurisé :
                    </span>
                    <span className="text-[#005C3E] font-black">{depositAmount.toLocaleString('fr-FR')} XAF</span>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Numéro {paymentMode === 'ORANGE_MONEY' ? 'Orange Money' : 'MTN Mobile Money'} (+237)
                    </label>
                    <div className="flex items-center gap-2 border border-slate-300 rounded-xl px-2.5 py-1.5 bg-white">
                      <Smartphone className="w-3.5 h-3.5 text-slate-500" />
                      <input
                        type="text"
                        value={momoNumber}
                        onChange={(e) => setMomoNumber(e.target.value)}
                        placeholder="Ex: 698 39 35 07"
                        className="w-full bg-transparent text-xs font-bold text-slate-900 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Beneficiary name badge */}
                  <div className="p-2 rounded-xl bg-white border border-slate-200 text-[11px] space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500 font-medium">Bénéficiaire certifié :</span>
                      <strong className={`font-black ${paymentMode === 'ORANGE_MONEY' ? 'text-orange-700' : 'text-amber-800'}`}>
                        {paymentMode === 'ORANGE_MONEY' ? 'ABDOULAYE SAMBO BESBO' : 'NZESSEU NJOUONANG BRUNO'}
                      </strong>
                    </div>
                    <div className="flex justify-between items-center text-[10px] text-slate-400">
                      <span>Compte officiel Super Admin :</span>
                      <span className="font-mono text-slate-700">
                        {paymentMode === 'ORANGE_MONEY' ? '+237 698393507' : '+237 689431609 / 689430916'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-[9px] text-slate-400 pt-0.5 border-t border-slate-100">
                      <span>Localisation :</span>
                      <span className="font-semibold text-slate-600">Camp Sonel Essos, Yaoundé</span>
                    </div>
                  </div>

                  <p className="text-[10px] text-slate-500">
                    💡 Un message USSD de débit ({paymentMode === 'ORANGE_MONEY' ? '#150#' : '*126#'}) vous sera adressé pour valider avec votre code PIN personnel.
                  </p>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Précisions éventuelles (optionnel)</label>
              <textarea
                rows={2}
                placeholder="Exemple: première consultation, demande d'accès parking..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#005C3E]"
              />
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
                disabled={momoStep === 'processing'}
                className="px-6 py-2.5 bg-[#005C3E] hover:bg-[#086F4B] text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-2"
              >
                {momoStep === 'processing' ? (
                  <>Validation Mobile Money en cours...</>
                ) : (
                  <>Confirmer le rendez-vous</>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

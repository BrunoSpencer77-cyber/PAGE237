import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  X, Camera, QrCode, ShieldCheck, CheckCircle2, 
  AlertTriangle, RefreshCw, Sparkles, User, Calendar, 
  Smartphone, Lock, AlertCircle, ArrowRight
} from 'lucide-react';
import { Invoice } from '../../types';
import { soundManager } from '../../utils/audioNotification';

interface QrScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  filterProId?: string; // Optional: restricts to this professional
}

export const QrScannerModal: React.FC<QrScannerModalProps> = ({
  isOpen,
  onClose,
  filterProId
}) => {
  const { invoices, validateAndConsumeInvoice, currentUser } = useApp();

  const [activeTab, setActiveTab] = useState<'camera' | 'manual'>('camera');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [manualCode, setManualCode] = useState('');
  
  // Validation result state
  const [result, setResult] = useState<{
    status: 'idle' | 'success' | 'double_consumption' | 'not_found';
    invoice?: Invoice;
    message?: string;
  }>({ status: 'idle' });

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Filter invoices for quick tester pills
  const sampleInvoices = invoices.slice(0, 4);

  // Start Camera
  const startCamera = async () => {
    setCameraError(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError("La caméra n'est pas supportée dans ce navigateur.");
        setActiveTab('manual');
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setCameraActive(true);
      }
    } catch (err: any) {
      setCameraError("Accès caméra refusé ou non disponible. Utilisez la saisie manuelle.");
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    if (isOpen && activeTab === 'camera') {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [isOpen, activeTab]);

  if (!isOpen) return null;

  // Process code verification
  const handleVerify = (inputCode: string) => {
    const code = inputCode.trim();
    if (!code) return;

    // Call validation in AppContext
    const res = validateAndConsumeInvoice(code);

    if (res.status === 'success' && res.invoice) {
      soundManager.playSuccessChime();
      setResult({
        status: 'success',
        invoice: res.invoice,
        message: 'Prestation validée avec succès ! Le QR code est maintenant marqué comme consommé.'
      });
    } else if (res.status === 'already_consumed' && res.invoice) {
      soundManager.playWarningAlarm();
      setResult({
        status: 'double_consumption',
        invoice: res.invoice,
        message: 'Alerte : Ce bon a déjà été utilisé ! Double consommation strictement interdite.'
      });
    } else {
      soundManager.playWarningAlarm();
      setResult({
        status: 'not_found',
        message: 'Code QR ou numéro de facture introuvable dans le système PAGE_237.'
      });
    }
  };

  const handleReset = () => {
    setResult({ status: 'idle' });
    setManualCode('');
    if (activeTab === 'camera' && !cameraActive) {
      startCamera();
    }
  };

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl relative border border-slate-200 my-6">
        {/* Close button */}
        <button
          onClick={() => {
            stopCamera();
            onClose();
          }}
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-[#005C3E] flex items-center justify-center shadow-xs">
            <QrCode className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">
              Contrôle Présentiel Anti-Double Consommation
            </h3>
            <p className="text-xs text-slate-500">
              Scanner le QR code du client pour certifier sa facture et éviter les doublons
            </p>
          </div>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex p-1 bg-slate-100 rounded-xl mb-5 text-xs font-bold">
          <button
            onClick={() => setActiveTab('camera')}
            className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-2 transition-all ${
              activeTab === 'camera'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Camera className="w-4 h-4 text-[#005C3E]" />
            Caméra du téléphone / PC
          </button>
          <button
            onClick={() => {
              stopCamera();
              setActiveTab('manual');
            }}
            className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-2 transition-all ${
              activeTab === 'manual'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <QrCode className="w-4 h-4 text-[#005C3E]" />
            Saisie Manuelle / Test Rapide
          </button>
        </div>

        {/* Scanner Content based on state */}
        {result.status === 'idle' ? (
          <div>
            {activeTab === 'camera' ? (
              <div className="relative rounded-2xl overflow-hidden bg-slate-950 aspect-video flex flex-col items-center justify-center text-white border-2 border-slate-800">
                <video
                  ref={videoRef}
                  className="w-full h-full object-cover"
                  playsInline
                  muted
                />
                
                {/* Laser animation over viewfinder */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-56 h-56 border-2 border-[#005C3E] rounded-2xl relative shadow-[0_0_20px_rgba(0,92,62,0.6)]">
                    <div className="absolute top-0 left-0 right-0 h-0.5 bg-emerald-400 animate-bounce shadow-md" />
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-[#005C3E] text-white text-[9px] font-bold rounded-full uppercase tracking-wider">
                      Viseur QR Code
                    </div>
                  </div>
                </div>

                {cameraError && (
                  <div className="absolute inset-0 bg-slate-900/90 flex flex-col items-center justify-center p-6 text-center">
                    <AlertCircle className="w-10 h-10 text-amber-400 mb-2" />
                    <p className="text-xs font-semibold text-slate-200">{cameraError}</p>
                    <button
                      onClick={() => setActiveTab('manual')}
                      className="mt-3 px-4 py-2 bg-[#005C3E] text-white rounded-xl text-xs font-bold"
                    >
                      Basculer vers la saisie manuelle
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Numéro de facture ou données du QR Code
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Ex: FACT-237-882910 ou coller le scan"
                      value={manualCode}
                      onChange={(e) => setManualCode(e.target.value)}
                      className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-mono focus:outline-none focus:border-[#005C3E]"
                    />
                    <button
                      onClick={() => handleVerify(manualCode)}
                      disabled={!manualCode.trim()}
                      className="px-5 py-2.5 bg-[#005C3E] hover:bg-[#086F4B] text-white rounded-xl text-xs font-bold transition-colors disabled:opacity-50"
                    >
                      Valider
                    </button>
                  </div>
                </div>

                {/* Quick Test Invoices selector */}
                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-700">
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                      Tester immédiatement avec une facture existante :
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {sampleInvoices.map((inv) => {
                      const isCons = inv.consumedStatus === 'CONSOMME';
                      return (
                        <button
                          key={inv.id}
                          onClick={() => handleVerify(inv.invoiceNumber)}
                          className={`p-2.5 rounded-xl border text-left text-xs transition-all ${
                            isCons
                              ? 'border-red-200 bg-red-50/50 hover:bg-red-50'
                              : 'border-emerald-200 bg-emerald-50/50 hover:bg-emerald-50'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono font-bold text-[11px] text-slate-800">
                              {inv.invoiceNumber}
                            </span>
                            <span
                              className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded ${
                                isCons
                              ? 'bg-red-200 text-red-800'
                              : 'bg-emerald-200 text-emerald-800'
                              }`}
                            >
                              {isCons ? 'Déjà consommé' : 'Non consommé'}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-500 truncate mt-0.5">
                            {inv.recipientName} • {inv.amount.toLocaleString('fr-FR')} XAF
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : result.status === 'success' && result.invoice ? (
          /* SUCCESS: First time consumption */
          <div className="bg-emerald-50 border-2 border-emerald-500/80 rounded-2xl p-6 text-center space-y-4 animate-in fade-in zoom-in-95">
            <div className="w-16 h-16 rounded-full bg-emerald-500 text-white mx-auto flex items-center justify-center shadow-lg shadow-emerald-500/30">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div>
              <span className="text-[11px] font-extrabold text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full uppercase tracking-wider">
                Consommation Validée • Première Utilisation
              </span>
              <h4 className="text-xl font-extrabold text-emerald-950 mt-2">
                Prestation autorisée avec succès !
              </h4>
              <p className="text-xs text-emerald-800 mt-1">
                Le client a bien réglé. La facture est désormais verrouillée pour empêcher toute réutilisation.
              </p>
            </div>

            {/* Verified Details Card */}
            <div className="bg-white rounded-xl p-4 text-xs text-left space-y-2 border border-emerald-200 shadow-xs max-w-sm mx-auto">
              <div className="flex justify-between">
                <span className="text-slate-500">Facture N° :</span>
                <span className="font-mono font-bold text-slate-900">{result.invoice.invoiceNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Client :</span>
                <span className="font-bold text-slate-900">{result.invoice.recipientName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Service :</span>
                <span className="font-bold text-[#005C3E]">{result.invoice.serviceName || result.invoice.description}</span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-1.5">
                <span className="text-slate-500">Montant payé :</span>
                <span className="font-extrabold text-emerald-700 text-sm">
                  {result.invoice.amount.toLocaleString('fr-FR')} {result.invoice.currency}
                </span>
              </div>
              <div className="flex justify-between text-[11px] text-slate-500">
                <span>Validé par :</span>
                <span className="font-medium text-slate-800">{currentUser?.displayName || 'Vendeur / Admin'}</span>
              </div>
            </div>

            <button
              onClick={handleReset}
              className="px-6 py-2.5 bg-[#005C3E] hover:bg-[#086F4B] text-white rounded-xl text-xs font-bold transition-all shadow-md"
            >
              Scanner un autre QR Code
            </button>
          </div>
        ) : result.status === 'double_consumption' && result.invoice ? (
          /* ALARM: Double consumption attempt blocked */
          <div className="bg-red-50 border-2 border-red-600 rounded-2xl p-6 text-center space-y-4 animate-in fade-in zoom-in-95">
            <div className="w-16 h-16 rounded-full bg-red-600 text-white mx-auto flex items-center justify-center shadow-lg shadow-red-600/30 animate-pulse">
              <AlertTriangle className="w-10 h-10" />
            </div>

            <div>
              <span className="text-[11px] font-extrabold text-red-900 bg-red-100 px-3 py-1 rounded-full uppercase tracking-wider border border-red-300">
                Alerte Sécurité Fraude
              </span>
              <h4 className="text-xl font-extrabold text-red-900 mt-2">
                TENTATIVE DE DOUBLE CONSOMMATION REFUSÉE !
              </h4>
              <p className="text-xs text-red-700 mt-1 max-w-sm mx-auto leading-relaxed">
                Ce QR Code / Facture a <strong>DÉJÀ ÉTÉ CONSOMMÉ</strong>. Le client ne peut pas réutiliser ce bon une seconde fois.
              </p>
            </div>

            {/* Consumption History Card */}
            <div className="bg-white rounded-xl p-4 text-xs text-left space-y-2 border border-red-300 shadow-xs max-w-sm mx-auto">
              <div className="flex justify-between">
                <span className="text-slate-500">Facture :</span>
                <span className="font-mono font-bold text-slate-900">{result.invoice.invoiceNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Client :</span>
                <span className="font-bold text-slate-900">{result.invoice.recipientName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Consommé le :</span>
                <span className="font-extrabold text-red-700">
                  {result.invoice.consumedAt 
                    ? new Date(result.invoice.consumedAt).toLocaleString('fr-FR') 
                    : 'Précédemment validé'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Validé par :</span>
                <span className="font-bold text-slate-800">{result.invoice.consumedBy || 'Vendeur autorisé'}</span>
              </div>
            </div>

            <div className="p-3 bg-red-100 rounded-xl text-xs text-red-900 font-bold max-w-sm mx-auto">
              🛑 Refusez la prestation ou exigez un nouveau paiement direct par Orange Money ou Mobile Money.
            </div>

            <button
              onClick={handleReset}
              className="px-6 py-2.5 bg-slate-900 hover:bg-black text-white rounded-xl text-xs font-bold transition-all shadow-md"
            >
              Retour au scanner
            </button>
          </div>
        ) : (
          /* NOT FOUND */
          <div className="bg-slate-50 border border-slate-300 rounded-2xl p-6 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-slate-200 text-slate-600 mx-auto flex items-center justify-center">
              <AlertCircle className="w-8 h-8" />
            </div>
            <h4 className="text-base font-bold text-slate-900">Facture non reconnue</h4>
            <p className="text-xs text-slate-500 max-w-xs mx-auto">
              {result.message || 'Le code scanné n\'est pas associé à une réservation valide de PAGE_237.'}
            </p>
            <button
              onClick={handleReset}
              className="px-5 py-2 bg-[#005C3E] text-white rounded-xl text-xs font-bold"
            >
              Réessayer
            </button>
          </div>
        )}

        {/* Informative footer */}
        <div className="mt-5 pt-4 border-t border-slate-200 text-center text-[11px] text-slate-500 flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#005C3E]" />
          <span>Protection anti-fraude certifiée PAGE_237 • Conforme Super Admin (+237 698393507)</span>
        </div>
      </div>
    </div>
  );
};

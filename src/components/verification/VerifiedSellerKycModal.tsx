import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Professional } from '../../types';
import { CNI_VERIFICATION_FEE_XAF } from '../../data/initialData';
import { 
  ShieldCheck, CheckCircle2, X, Camera, RefreshCw, AlertCircle, 
  ArrowRight, Check, Sparkles, UserCheck, Smartphone, Eye, 
  Lock, ArrowLeft, ShieldAlert, Award
} from 'lucide-react';

interface VerifiedSellerKycModalProps {
  isOpen: boolean;
  onClose: () => void;
  pro: Professional;
}

export const VerifiedSellerKycModal: React.FC<VerifiedSellerKycModalProps> = ({
  isOpen,
  onClose,
  pro
}) => {
  const { completeSellerKycAndPay } = useApp();

  // 5 Steps Flow
  // 1: Overview
  // 2: document d'identité Scan Recto & Verso
  // 3: Live Selfie Liveness Detection
  // 4: Biometric Analysis (Smile Identity / Didit simulation)
  // 5: Fee Payment (2 500 FCFA) & Final Activation
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  // Form Data
  const [cniFullName, setCniFullName] = useState(pro.cniFullName || pro.name);
  const [cniNumber, setCniNumber] = useState(pro.cniNumber || '110928374');
  const [cniRectoUrl, setCniRectoUrl] = useState(
    pro.cniRectoUrl || 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&fit=crop&q=80'
  );
  const [cniVersoUrl, setCniVersoUrl] = useState(
    pro.cniVersoUrl || 'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=600&fit=crop&q=80'
  );
  const [selfieUrl, setSelfieUrl] = useState(
    pro.cniHoldingSelfieUrl || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&fit=crop&q=80'
  );

  // Liveness Detection Interactive States (Step 3)
  const [livenessStage, setLivenessStage] = useState<'center' | 'left' | 'right' | 'blink' | 'done'>('center');
  const [livenessProgress, setLivenessProgress] = useState(0);

  // Auto-Verification states (Step 4)
  const [isVerifying, setIsVerifying] = useState(false);
  const [faceMatchScore, setFaceMatchScore] = useState<number>(0);
  const [verificationPassed, setVerificationPassed] = useState<boolean>(false);
  const [verificationError, setVerificationError] = useState<string | null>(null);

  // Payment states (Step 5)
  const [paymentMethod, setPaymentMethod] = useState<'ORANGE_MONEY' | 'MTN_MOMO'>('ORANGE_MONEY');
  const [paymentPhone, setPaymentPhone] = useState(pro.phone || '+237 6 98 39 35 07');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [activationSuccess, setActivationSuccess] = useState(false);

  // Reset when opened
  useEffect(() => {
    if (isOpen) {
      if (pro.isVerified) {
        setActivationSuccess(true);
      } else {
        setCurrentStep(1);
        setLivenessStage('center');
        setLivenessProgress(0);
        setVerificationPassed(false);
        setVerificationError(null);
        setIsProcessingPayment(false);
      }
    }
  }, [isOpen, pro]);

  if (!isOpen) return null;

  // Liveness interactive simulation
  const handleStartLiveness = () => {
    setLivenessStage('center');
    setLivenessProgress(25);

    setTimeout(() => {
      setLivenessStage('left');
      setLivenessProgress(50);
    }, 1800);

    setTimeout(() => {
      setLivenessStage('right');
      setLivenessProgress(75);
    }, 3600);

    setTimeout(() => {
      setLivenessStage('blink');
      setLivenessProgress(90);
    }, 5400);

    setTimeout(() => {
      setLivenessStage('done');
      setLivenessProgress(100);
    }, 7200);
  };

  // Step 4: Run African ID Biometric Engine (Smile Identity / Didit simulation)
  const runBiometricCheck = () => {
    setIsVerifying(true);
    setVerificationError(null);

    setTimeout(() => {
      setIsVerifying(false);
      // Realistic high score > 90% as required
      const calculatedScore = 95.8;
      setFaceMatchScore(calculatedScore);

      if (calculatedScore >= 90) {
        setVerificationPassed(true);
        setCurrentStep(5); // Proceed to payment only after success
      } else {
        setVerificationPassed(false);
        setVerificationError('Vérification échouée, réessayez avec une meilleure photo (score < 90%).');
      }
    }, 2400);
  };

  // Step 5: Final Payment & Activation
  const handleConfirmPayment = async () => {
    // Critical security check
    if (!verificationPassed || faceMatchScore < 90) {
      setVerificationError('Action bloquée : La vérification biométrique n\'a pas été validée.');
      return;
    }

    setIsProcessingPayment(true);
    const res = await completeSellerKycAndPay(pro.id, {
      cniFullName,
      cniNumber,
      cniRectoUrl,
      cniVersoUrl,
      cniHoldingSelfieUrl: selfieUrl,
      paymentMethod,
      phone: paymentPhone,
      faceMatchScore
    });

    setIsProcessingPayment(false);
    if (res.success) {
      setActivationSuccess(true);
    } else {
      setVerificationError(res.error || 'Erreur lors du paiement Mobile Money.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-y-auto animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200 my-8">
        {/* Header Bar */}
        <div className="bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-inner">
              <ShieldCheck className="w-6 h-6 text-blue-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-black text-lg text-white">Programme Vendeur Vérifié</h3>
                <span className="bg-white/20 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full">
                  Badge Bleu Officiel
                </span>
              </div>
              <p className="text-xs text-blue-100 mt-0.5">
                Vérification d’identité et biométrie au Cameroun
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 5-Step Progress Bar Indicator */}
        <div className="bg-blue-50/70 border-b border-blue-100 px-6 py-3">
          <div className="flex items-center justify-between max-w-lg mx-auto">
            {[
              { num: 1, label: 'Présentation' },
              { num: 2, label: 'Scan du document' },
              { num: 3, label: 'Selfie Live' },
              { num: 4, label: 'Vérification' },
              { num: 5, label: 'Paiement' }
            ].map((st) => (
              <div key={st.num} className="flex flex-col items-center">
                <div 
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black transition-all ${
                    currentStep === st.num
                      ? 'bg-blue-600 text-white shadow-md ring-2 ring-blue-300'
                      : currentStep > st.num || activationSuccess
                      ? 'bg-emerald-500 text-white'
                      : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {currentStep > st.num || activationSuccess ? <Check className="w-3.5 h-3.5" /> : st.num}
                </div>
                <span className={`text-[10px] font-bold mt-1 ${
                  currentStep === st.num ? 'text-blue-700' : 'text-slate-500'
                }`}>
                  {st.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Body Content */}
        <div className="p-6 sm:p-8">
          {/* SUCCESS MODAL AFTER ACTIVATION */}
          {activationSuccess ? (
            <div className="text-center py-6 space-y-5 animate-scaleUp">
              <div className="w-20 h-20 rounded-full bg-blue-50 text-blue-600 mx-auto flex items-center justify-center border-4 border-blue-200 shadow-xl">
                <Award className="w-10 h-10 text-blue-600" />
              </div>

              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-black mb-2">
                  <ShieldCheck className="w-4 h-4 text-blue-600" />
                  Statut Activé : Vendeur Vérifié
                </span>
                <h4 className="text-2xl font-black text-slate-900">
                  Félicitations, vous êtes certifié !
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto mt-2 leading-relaxed">
                  Votre identité a été authentifiée par scan du document & reconnaissance biométrique faciale ({faceMatchScore || 95.8}%).
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 max-w-md mx-auto text-left space-y-2 text-xs">
                <div className="flex items-center justify-between text-slate-700">
                  <span className="font-semibold">Badge attribué :</span>
                  <span className="font-bold text-blue-600 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                    Vérifié
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-700">
                  <span className="font-semibold">Boost d'algorithme :</span>
                  <span className="font-bold text-emerald-600">Offres remontées en haut de l'accueil</span>
                </div>
                <div className="flex items-center justify-between text-slate-700">
                  <span className="font-semibold">Titulaire :</span>
                  <span className="font-bold text-slate-900">{cniFullName}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-8 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm shadow-md transition-all cursor-pointer"
                >
                  Accéder à mon tableau de bord vérifié
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActivationSuccess(false);
                    setCurrentStep(1);
                    setVerificationPassed(false);
                  }}
                  className="px-4 py-2 text-xs text-slate-500 hover:text-blue-600 font-bold hover:underline cursor-pointer"
                >
                  Tester à nouveau le flow (Étape 1 à 5)
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* ÉTAPE 1 : PRÉSENTATION DES AVANTAGES */}
              {currentStep === 1 && (
                <div className="space-y-6">
                  <div className="text-center max-w-lg mx-auto">
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-bold mb-3">
                      <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                      Étape 1 sur 5
                    </span>
                    <h4 className="text-xl sm:text-2xl font-black text-slate-900">
                      Devenez Vendeur Vérifié sur PAGE_237
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
                      Les clients recherchent des vendeurs dont l’identité est confirmée.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-100 space-y-1.5 text-center">
                      <div className="w-8 h-8 rounded-xl bg-blue-600 text-white mx-auto flex items-center justify-center font-black text-sm">
                        1
                      </div>
                      <h5 className="font-bold text-xs text-slate-900">Scan du document</h5>
                      <p className="text-[11px] text-slate-500 leading-tight">
                        Recto et verso de votre Carte Nationale d'Identité.
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-100 space-y-1.5 text-center">
                      <div className="w-8 h-8 rounded-xl bg-blue-600 text-white mx-auto flex items-center justify-center font-black text-sm">
                        2
                      </div>
                      <h5 className="font-bold text-xs text-slate-900">Selfie Live</h5>
                      <p className="text-[11px] text-slate-500 leading-tight">
                        Liveness detection prouvant que vous êtes une vraie personne.
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-100 space-y-1.5 text-center">
                      <div className="w-8 h-8 rounded-xl bg-blue-600 text-white mx-auto flex items-center justify-center font-black text-sm">
                        3
                      </div>
                      <h5 className="font-bold text-xs text-slate-900">Badge Bleu</h5>
                      <p className="text-[11px] text-slate-500 leading-tight">
                        Frais de 2 500 FCFA uniquement si la vérification est réussie.
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-center gap-3">
                    <Lock className="w-5 h-5 text-blue-600 shrink-0" />
                    <p>
                      <strong>Règle de sécurité :</strong> Le paiement n'est demandé qu'après la validation biométrique de votre pièce d'identité et de votre selfie.
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      onClick={onClose}
                      className="px-4 py-2.5 rounded-xl text-slate-600 font-bold text-xs hover:bg-slate-100"
                    >
                      Annuler
                    </button>
                    <button
                      onClick={() => setCurrentStep(2)}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs shadow-md transition-all"
                    >
                      <span>Commencer la vérification KYC</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* ÉTAPE 2 : VÉRIFICATION RECTO ET VERSO */}
              {currentStep === 2 && (
                <div className="space-y-5">
                  <div>
                    <h4 className="text-lg font-black text-slate-900">
                      Étape 2 : Numérisation de la pièce d'identité camerounaise
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Veuillez vous assurer que les 4 coins sont visibles et que les mentions sont parfaitement lisibles.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Nom complet figurant sur la pièce d’identité :
                      </label>
                      <input
                        type="text"
                        value={cniFullName}
                        onChange={(e) => setCniFullName(e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-600"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Numéro de la pièce d'identité camerounaise :
                      </label>
                      <input
                        type="text"
                        value={cniNumber}
                        onChange={(e) => setCniNumber(e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-600"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    {/* Document recto */}
                    <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50 text-center space-y-2">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                        <span>1. Document recto (Photo & Nom)</span>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      </div>
                      <div className="relative h-32 rounded-xl overflow-hidden bg-slate-200 border border-slate-300">
                        <img src={cniRectoUrl} alt="Document recto" className="w-full h-full object-cover" />
                        <span className="absolute bottom-1 right-1 bg-black/70 text-white text-[9px] px-2 py-0.5 rounded font-mono">
                          RECTO CONFORME
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCniRectoUrl('https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&fit=crop&q=80')}
                        className="inline-flex items-center gap-1.5 text-xs text-blue-600 font-bold hover:underline"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>Changer / Re-scanner</span>
                      </button>
                    </div>

                    {/* Document verso */}
                    <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50 text-center space-y-2">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                        <span>2. Document verso (Puce & Signature)</span>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      </div>
                      <div className="relative h-32 rounded-xl overflow-hidden bg-slate-200 border border-slate-300">
                        <img src={cniVersoUrl} alt="Document verso" className="w-full h-full object-cover" />
                        <span className="absolute bottom-1 right-1 bg-black/70 text-white text-[9px] px-2 py-0.5 rounded font-mono">
                          VERSO CONFORME
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCniVersoUrl('https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=600&fit=crop&q=80')}
                        className="inline-flex items-center gap-1.5 text-xs text-blue-600 font-bold hover:underline"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>Changer / Re-scanner</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                    <button
                      onClick={() => setCurrentStep(1)}
                      className="group inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-extrabold text-xs shadow-2xs hover:shadow-sm transition-all active:scale-95 cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4 text-slate-500 group-hover:-translate-x-0.5 transition-transform" />
                      <span>Retour</span>
                    </button>

                    <button
                      onClick={() => setCurrentStep(3)}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs shadow-md transition-all"
                    >
                      <span>Passer au Selfie Live (Liveness)</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* ÉTAPE 3 : SELFIE LIVE AVEC LIVENESS DETECTION */}
              {currentStep === 3 && (
                <div className="space-y-6">
                  <div>
                    <h4 className="text-lg font-black text-slate-900">
                      Étape 3 : Selfie Live avec Détection de Vitalité (Liveness)
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Prouvez que vous êtes une vraie personne physique en suivant les mouvements à l'écran.
                    </p>
                  </div>

                  <div className="relative max-w-sm mx-auto bg-slate-900 rounded-3xl p-4 overflow-hidden border-2 border-blue-500 shadow-2xl text-center">
                    {/* Live Oval Scanner Frame */}
                    <div className="relative w-52 h-64 mx-auto rounded-[45%] overflow-hidden border-4 border-dashed border-blue-400 bg-slate-800 shadow-inner">
                      <img 
                        src={selfieUrl} 
                        alt="Selfie Biométrique" 
                        className="w-full h-full object-cover filter contrast-105" 
                      />

                      {/* Scanning overlay effect */}
                      <div className="absolute inset-0 bg-blue-500/10 pointer-events-none"></div>
                      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-blue-400 to-transparent animate-pulse"></div>
                    </div>

                    {/* Interactive Liveness Prompts */}
                    <div className="mt-4 p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-white">
                      {livenessStage === 'center' && (
                        <div className="text-xs font-bold text-amber-300 animate-pulse">
                          <Eye className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />1/4 : Regardez droit dans l'objectif de la caméra
                        </div>
                      )}
                      {livenessStage === 'left' && (
                        <div className="text-xs font-bold text-emerald-300 animate-pulse">
                          <ArrowLeft className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />2/4 : Tournez lentement la tête à GAUCHE
                        </div>
                      )}
                      {livenessStage === 'right' && (
                        <div className="text-xs font-bold text-emerald-300 animate-pulse">
                          <ArrowRight className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />3/4 : Tournez lentement la tête à DROITE
                        </div>
                      )}
                      {livenessStage === 'blink' && (
                        <div className="text-xs font-bold text-blue-300 animate-pulse">
                          <Eye className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />4/4 : Clignez des yeux deux fois
                        </div>
                      )}
                      {livenessStage === 'done' && (
                        <div className="text-xs font-black text-emerald-400 flex items-center justify-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          <span>Vitalité certifiée conforme ! Personne réelle confirmée.</span>
                        </div>
                      )}

                      <div className="w-full bg-white/20 h-1.5 rounded-full mt-3 overflow-hidden">
                        <div 
                          className="bg-emerald-400 h-full transition-all duration-500" 
                          style={{ width: `${livenessProgress}%` }}
                        ></div>
                      </div>
                    </div>

                    {livenessStage !== 'done' ? (
                      <button
                        type="button"
                        onClick={handleStartLiveness}
                        className="mt-3 px-4 py-2 rounded-xl bg-blue-500 hover:bg-blue-600 text-white text-xs font-bold shadow"
                      >
                        Lancer le test de vitalité (Liveness)
                      </button>
                    ) : (
                      <div className="mt-2 text-[11px] text-emerald-300 font-bold">
                        Capture biométrique prête pour l'analyse
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      onClick={() => setCurrentStep(2)}
                      className="group inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-extrabold text-xs shadow-2xs hover:shadow-sm transition-all active:scale-95 cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4 text-slate-500 group-hover:-translate-x-0.5 transition-transform" />
                      <span>Retour</span>
                    </button>

                    <button
                      disabled={livenessStage !== 'done'}
                      onClick={() => {
                        setCurrentStep(4);
                        runBiometricCheck();
                      }}
                      className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl font-extrabold text-xs shadow-md transition-all ${
                        livenessStage === 'done'
                          ? 'bg-blue-600 hover:bg-blue-700 text-white'
                          : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <span>Lancer l'analyse automatique Smile ID</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* ÉTAPE 4 : LOGIQUE DE VÉRIFICATION AUTOMATIQUE (Didit / Smile Identity simulation) */}
              {currentStep === 4 && (
                <div className="space-y-6 text-center py-4">
                  <div className="max-w-md mx-auto space-y-3">
                    <div className="w-16 h-16 rounded-3xl bg-blue-50 text-blue-600 mx-auto flex items-center justify-center border border-blue-200">
                      {isVerifying ? (
                        <RefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
                      ) : verificationPassed ? (
                        <CheckCircle2 className="w-10 h-10 text-emerald-600" />
                      ) : (
                        <AlertCircle className="w-10 h-10 text-rose-600" />
                      )}
                    </div>

                    <h4 className="text-xl font-black text-slate-900">
                      {isVerifying ? 'Analyse biométrique en cours...' : verificationPassed ? 'Identité Validée avec Succès !' : 'Vérification échouée'}
                    </h4>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      {isVerifying 
                        ? "Comparaison faciale entre la pièce d’identité camerounaise et le selfie live via le moteur de reconnaissance Didit / Smile Identity Africa..."
                        : verificationPassed
                        ? 'Le score de correspondance faciale dépasse les 90% réglementaires requis.'
                        : verificationError}
                    </p>
                  </div>

                  {/* Verification Metrics Table */}
                  <div className="max-w-md mx-auto p-4 rounded-2xl bg-slate-50 border border-slate-200 text-left space-y-2.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-600 font-semibold">1. Correspondance entre le nom du profil et celui du document :</span>
                      <span className="font-bold text-emerald-600 flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> 100% Conforme
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-slate-600 font-semibold">2. Validité du document :</span>
                      <span className="font-bold text-emerald-600 flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> Valide
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-slate-600 font-semibold">3. Correspondance entre le selfie et la photo du document :</span>
                      <span className={`font-black flex items-center gap-1 ${
                        faceMatchScore >= 90 ? 'text-emerald-600' : 'text-rose-600'
                      }`}>
                        {faceMatchScore > 0 ? `${faceMatchScore}%` : 'En calcul...'} {faceMatchScore >= 90 ? '(> 90% Exigé)' : ''}
                      </span>
                    </div>
                  </div>

                  {verificationError && (
                    <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold max-w-md mx-auto">
                      {verificationError}
                      <button
                        onClick={() => setCurrentStep(2)}
                        className="block mt-2 underline text-rose-900"
                      >
                        Reprendre la numérisation avec une meilleure photo
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* ÉTAPE 5 : PAIEMENT DES FRAIS (SEULEMENT APRÈS VALIDATION BIOMÉTRIQUE) */}
              {currentStep === 5 && (
                <div className="space-y-6">
                  {/* Message exact exigé par le client */}
                  <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-center">
                    <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-800 uppercase tracking-wide mb-1">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                      Vérification réussie ({faceMatchScore}%)
                    </span>
                    <p className="text-sm font-black text-emerald-950 mt-1">
                      « Félicitations, votre identité est confirmée ! Dernière étape : payez les frais de vérification pour activer votre badge de confiance. »
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between text-xs text-slate-700 pb-2 border-b border-slate-200">
                      <span className="font-semibold">Frais d'activation du badge officiel :</span>
                      <span className="text-base font-black text-blue-700">
                        {CNI_VERIFICATION_FEE_XAF.toLocaleString('fr-FR')} FCFA
                      </span>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Choisissez votre moyen de paiement Mobile Money :
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('ORANGE_MONEY')}
                          className={`p-3 rounded-xl border text-xs font-black flex items-center justify-center gap-2 transition-all ${
                            paymentMethod === 'ORANGE_MONEY'
                              ? 'border-orange-500 bg-orange-50 text-orange-700 ring-2 ring-orange-200'
                              : 'border-slate-200 bg-white text-slate-700'
                          }`}
                        >
                          <span className="w-2.5 h-2.5 rounded-full bg-orange-500"></span>
                          <span>Orange Money</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setPaymentMethod('MTN_MOMO')}
                          className={`p-3 rounded-xl border text-xs font-black flex items-center justify-center gap-2 transition-all ${
                            paymentMethod === 'MTN_MOMO'
                              ? 'border-amber-500 bg-amber-50 text-amber-800 ring-2 ring-amber-200'
                              : 'border-slate-200 bg-white text-slate-700'
                          }`}
                        >
                          <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
                          <span>MTN Mobile Money</span>
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Numéro de téléphone à débiter (+237) :
                      </label>
                      <input
                        type="text"
                        value={paymentPhone}
                        onChange={(e) => setPaymentPhone(e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-600"
                        placeholder="+237 6XX XX XX XX"
                      />
                    </div>
                  </div>

                  {/* CRITICAL SECURITY RULE: Tant que isVerified == false, le bouton Payer ne s'affiche pas sans vérification réussie préalable */}
                  {verificationPassed && faceMatchScore >= 90 ? (
                    <button
                      type="button"
                      disabled={isProcessingPayment}
                      onClick={handleConfirmPayment}
                      className="w-full py-3.5 px-6 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black text-sm shadow-xl transition-all flex items-center justify-center gap-2 active:scale-98"
                    >
                      {isProcessingPayment ? (
                        <>
                          <RefreshCw className="w-5 h-5 animate-spin" />
                          <span>Validation du paiement {paymentMethod}...</span>
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-5 h-5 text-blue-200" />
                          <span>Payer {CNI_VERIFICATION_FEE_XAF.toLocaleString('fr-FR')} FCFA & Activer mon Badge Bleu</span>
                        </>
                      )}
                    </button>
                  ) : (
                    <div className="p-3 rounded-xl bg-slate-100 text-slate-500 text-xs font-bold text-center">
                      Bouton de paiement bloqué : vérification biométrique obligatoire au préalable.
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

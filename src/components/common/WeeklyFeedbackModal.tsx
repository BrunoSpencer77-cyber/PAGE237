import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  X, Star, Heart, CheckCircle2, MessageSquare, 
  Send, Sparkles, ThumbsUp, HelpCircle
} from 'lucide-react';

export const WeeklyFeedbackModal: React.FC = () => {
  const { 
    currentUser, 
    submitWeeklyFeedback, 
    isWeeklyFeedbackOpen, 
    setIsWeeklyFeedbackOpen 
  } = useApp();

  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [satisfaction, setSatisfaction] = useState<'EXCELLENT' | 'BIEN' | 'MOYEN' | 'A_AMELIORER'>('EXCELLENT');
  const [selectedAspects, setSelectedAspects] = useState<string[]>(['Vendeurs vérifiés', 'Paiement MoMo']);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  // Auto trigger once a week check
  useEffect(() => {
    try {
      const lastStr = localStorage.getItem('page237_last_feedback_date');
      const now = Date.now();
      const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000;

      if (!lastStr) {
        // Record first visit timestamp so we don't interrupt visitors on first load
        localStorage.setItem('page237_last_feedback_date', new Date().toISOString());
      } else {
        const lastTime = new Date(lastStr).getTime();
        if (now - lastTime > ONE_WEEK_MS) {
          setIsWeeklyFeedbackOpen(true);
        }
      }
    } catch (e) {
      // LocalStorage error fallback
    }
  }, [setIsWeeklyFeedbackOpen]);

  if (!isWeeklyFeedbackOpen) return null;

  const aspectOptions = [
    'Vendeurs vérifiés avec une pièce d’identité',
    'Paiement Mobile Money (+237)',
    'Cartes géolocalisées',
    'Rapidité du site',
    'Facilité de réservation',
    'Transparence des prix'
  ];

  const toggleAspect = (item: string) => {
    setSelectedAspects(prev => 
      prev.includes(item) ? prev.filter(x => x !== item) : [...prev, item]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim() && rating < 3) return;

    submitWeeklyFeedback({
      userId: currentUser?.id || 'guest-survey',
      userName: currentUser?.displayName || 'Citoyen Camerounais',
      userRole: currentUser?.role || 'CLIENT',
      userCity: 'Cameroun (+237)',
      rating,
      satisfactionScore: satisfaction,
      aspectsLiked: selectedAspects,
      improvementsWanted: rating < 4 ? ['Plus de fonctionnalités'] : [],
      comment: comment.trim() || 'Plateforme très utile pour valoriser l\'économie camerounaise !'
    });

    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setIsWeeklyFeedbackOpen(false);
    }, 2200);
  };

  const handleDismiss = () => {
    try {
      // Remember dismissal for 3 days so we don't annoy the user
      localStorage.setItem('page237_last_feedback_date', new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString());
    } catch (e) {}
    setIsWeeklyFeedbackOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200 relative">
        
        <button
          onClick={handleDismiss}
          className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {submitted ? (
          <div className="py-8 text-center space-y-3">
            <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-[#005C3E] mx-auto flex items-center justify-center shadow-xs">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h3 className="text-xl font-extrabold text-slate-900">Merci pour votre retour !</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Votre avis a été transmis au Super Admin Bruno Spencer pour perfectionner PAGE_237 chaque semaine.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <Sparkles className="w-6 h-6 text-amber-500" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-black tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md">
                  Avis Hebdomadaire
                </span>
                <h3 className="text-lg font-black text-slate-900 mt-0.5">
                  Comment trouvez-vous PAGE_237 ?
                </h3>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Donnez votre note et vos impressions pour nous aider à soutenir l'économie réelle et les professionnels au Cameroun (+237).
            </p>

            {/* Interactive Stars */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-center space-y-2">
              <span className="text-[11px] font-bold text-slate-500">Votre note globale</span>
              <div className="flex items-center justify-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => {
                  const active = (hoverRating || rating) >= star;
                  return (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setRating(star)}
                      className="p-1 cursor-pointer transition-transform hover:scale-125 focus:outline-none"
                    >
                      <Star 
                        className={`w-7 h-7 sm:w-8 sm:h-8 transition-colors ${
                          active 
                            ? 'text-amber-400 fill-amber-400 drop-shadow-xs' 
                            : 'text-slate-300'
                        }`} 
                      />
                    </button>
                  );
                })}
              </div>
              <p className="text-xs font-black text-slate-800">
                {rating === 5 ? 'Exceptionnel !' : rating === 4 ? 'Très bien' : rating === 3 ? 'Moyen' : 'À améliorer'}
              </p>
            </div>

            {/* Satisfaction Pills */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Niveau de satisfaction
              </label>
              <div className="grid grid-cols-4 gap-1.5 text-[11px] font-bold">
                {[
                  { id: 'EXCELLENT', label: 'Excellent' },
                  { id: 'BIEN', label: 'Bien' },
                  { id: 'MOYEN', label: 'Moyen' },
                  { id: 'A_AMELIORER', label: 'À revoir' }
                ].map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSatisfaction(s.id as any)}
                    className={`py-2 px-1 rounded-xl text-center border transition-all cursor-pointer ${
                      satisfaction === s.id
                        ? 'bg-[#005C3E] text-white border-[#005C3E] shadow-2xs font-black'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Aspects Liked */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Ce que vous appréciez le plus
              </label>
              <div className="flex flex-wrap gap-1.5">
                {aspectOptions.map((opt) => {
                  const sel = selectedAspects.includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleAspect(opt)}
                      className={`text-[11px] px-2.5 py-1 rounded-full border transition-all cursor-pointer ${
                        sel
                          ? 'bg-emerald-50 text-[#005C3E] border-emerald-300 font-bold'
                          : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {sel ? '✓ ' : '+ '}{opt}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Comment Text Area */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Votre commentaire ou suggestion pour le Super Admin
              </label>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Ex: J'aime la recherche par quartier à Douala et Yaoundé. Ajoutez encore plus d'artisans..."
                className="w-full p-3 rounded-xl border border-slate-200 text-xs sm:text-sm font-medium focus:outline-none focus:border-[#005C3E] transition-all bg-slate-50 focus:bg-white"
              />
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={handleDismiss}
                className="text-xs text-slate-400 hover:text-slate-600 font-bold"
              >
                Plus tard
              </button>

              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-[#005C3E] hover:bg-[#086F4B] text-white font-extrabold text-xs shadow-md transition-all active:scale-95 cursor-pointer"
              >
                <span>Envoyer mon avis</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
};

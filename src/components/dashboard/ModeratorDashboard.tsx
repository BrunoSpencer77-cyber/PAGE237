import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ShieldAlert, CheckCircle2, XCircle, AlertTriangle, MessageSquare, Star, Building2 } from 'lucide-react';

export const ModeratorDashboard: React.FC = () => {
  const { reports, reviews, resolveReport } = useApp();
  const [activeTab, setActiveTab] = useState<'reports' | 'reviews'>('reports');
  const [decisionNotes, setDecisionNotes] = useState<Record<string, string>>({});

  const pendingReports = reports.filter(r => r.status === 'PENDING');

  const handleResolve = (reportId: string, action: string) => {
    const notes = decisionNotes[reportId] || action;
    resolveReport(reportId, notes);
  };

  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Espace Modération PAGE_237
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Examen des signalements abusifs, des avis suspects et contrôle de conformité
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-900">
              Signalements en attente ({pendingReports.length})
            </h2>
            <span className="text-xs text-slate-400">Modération humaine obligatoire</span>
          </div>

          {pendingReports.length === 0 ? (
            <p className="text-xs text-slate-400 italic py-8 text-center">
              Aucun signalement en attente. Tout est en ordre !
            </p>
          ) : (
            <div className="space-y-4">
              {pendingReports.map((rep) => (
                <div key={rep.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-amber-500" />
                      Cible : {rep.targetTitle || rep.targetId} ({rep.targetType})
                    </span>
                    <span className="text-slate-400 text-[10px]">
                      Signalé le {new Date(rep.createdAt).toLocaleDateString()} par {rep.reporterName}
                    </span>
                  </div>

                  <p className="bg-white p-3 rounded-xl border border-slate-200 text-slate-700">
                    Motif : « {rep.reason} »
                  </p>

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Motif de la décision (ex: Faux numéro confirmé, contenu masqué)..."
                      value={decisionNotes[rep.id] || ''}
                      onChange={(e) => setDecisionNotes({ ...decisionNotes, [rep.id]: e.target.value })}
                      className="flex-1 text-xs p-2 rounded-lg border border-slate-200 bg-white"
                    />
                    <button
                      onClick={() => handleResolve(rep.id, 'Contenu validé - Signalement non fondé')}
                      className="px-3 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-lg text-xs"
                    >
                      Rejeter signalement
                    </button>
                    <button
                      onClick={() => handleResolve(rep.id, 'Mesure appliquée : avertissement envoyé')}
                      className="px-3 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg text-xs"
                    >
                      Prendre action
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

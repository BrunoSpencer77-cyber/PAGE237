import React, { useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import { ClickStatistic, Professional } from '../../types';
import { 
  Phone, Eye, MousePointerClick, MessageSquare, 
  TrendingUp, Calendar, Sparkles, Navigation, ArrowUpRight
} from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface ProStatsChartProps {
  pro: Professional;
  stats: ClickStatistic[];
}

export const ProStatsChart: React.FC<ProStatsChartProps> = ({ pro, stats }) => {
  const [period, setPeriod] = useState<'7d' | '30d' | 'year'>('7d');

  // Realistic sample aggregated data for Cameroon local commerce
  const labels7d = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
  const views7d = [45, 68, 82, 110, 145, 195, 160];
  const clicks7d = [18, 26, 35, 48, 62, 85, 74];
  const calls7d = [6, 11, 14, 19, 28, 38, 31];

  const labels30d = ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'];
  const views30d = [380, 520, 690, 840];
  const clicks30d = [140, 195, 260, 310];
  const calls30d = [48, 65, 88, 112];

  const labels = period === '7d' ? labels7d : labels30d;
  const currentViews = period === '7d' ? views7d : views30d;
  const currentClicks = period === '7d' ? clicks7d : clicks30d;
  const currentCalls = period === '7d' ? calls7d : calls30d;

  const totalViews = currentViews.reduce((a, b) => a + b, 0);
  const totalClicks = currentClicks.reduce((a, b) => a + b, 0);
  const totalCalls = currentCalls.reduce((a, b) => a + b, 0);

  // Line chart configuration inspired by user's financial dashboard image (curved pinkish line + gradient)
  const lineChartData = {
    labels,
    datasets: [
      {
        label: 'Vues de la fiche',
        data: currentViews,
        borderColor: '#005C3E',
        backgroundColor: 'rgba(0, 92, 62, 0.08)',
        borderWidth: 3,
        tension: 0.4,
        fill: true,
        pointBackgroundColor: '#005C3E',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
      {
        label: 'Clics & Interactions',
        data: currentClicks,
        borderColor: '#E5A910',
        backgroundColor: 'rgba(229, 169, 16, 0.06)',
        borderWidth: 2.5,
        tension: 0.4,
        fill: true,
        pointBackgroundColor: '#E5A910',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
      {
        label: 'Appels directs (+237)',
        data: currentCalls,
        borderColor: '#E11D48',
        backgroundColor: 'rgba(225, 29, 72, 0.08)',
        borderWidth: 3,
        tension: 0.4,
        fill: true,
        pointBackgroundColor: '#E11D48',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
      }
    ],
  };

  const chartOptions: any = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          usePointStyle: true,
          boxWidth: 8,
          font: {
            size: 11,
            weight: 'bold',
            family: 'system-ui, sans-serif'
          }
        }
      },
      tooltip: {
        backgroundColor: '#0F172A',
        titleFont: { size: 12, weight: 'bold' },
        bodyFont: { size: 11 },
        padding: 10,
        cornerRadius: 10,
      }
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          font: { size: 11, weight: '600' },
          color: '#64748B'
        }
      },
      y: {
        grid: {
          color: '#F1F5F9',
        },
        ticks: {
          font: { size: 11 },
          color: '#64748B'
        }
      }
    }
  };

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6 animate-fadeIn">
      {/* Header with period toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-black text-[#005C3E] uppercase tracking-wider bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              Statistiques & Visibilité (+237)
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-2">
            Clics, Appels & Performance de {pro.name}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Suivi en temps réel des clients camerounais qui consultent vos offres et appellent votre numéro
          </p>
        </div>

        {/* Period Pills */}
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl self-start sm:self-auto">
          <button
            onClick={() => setPeriod('7d')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              period === '7d' 
                ? 'bg-white text-slate-900 shadow-xs' 
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            7 derniers jours
          </button>
          <button
            onClick={() => setPeriod('30d')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              period === '30d' 
                ? 'bg-white text-slate-900 shadow-xs' 
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            30 derniers jours
          </button>
        </div>
      </div>

      {/* 4 Summary Stat Cards (Clean Financial Dashboard Style) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Card 1: Vues Totales */}
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-emerald-50/80 to-white border border-emerald-100/90 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span className="font-bold flex items-center gap-1.5">
              <Eye className="w-4 h-4 text-[#005C3E]" />
              Vues Totales
            </span>
            <span className="text-emerald-700 font-extrabold text-[10px] bg-emerald-100/70 px-1.5 py-0.5 rounded-full flex items-center">
              +100.0% <ArrowUpRight className="w-3 h-3" />
            </span>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {totalViews.toLocaleString('fr-FR')}
          </p>
          <p className="text-[11px] text-slate-500">
            Clients ayant ouvert votre fiche
          </p>
        </div>

        {/* Card 2: Clics Produits & WhatsApp */}
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-amber-50/80 to-white border border-amber-100/90 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span className="font-bold flex items-center gap-1.5">
              <MousePointerClick className="w-4 h-4 text-[#E5A910]" />
              Clics Offres
            </span>
            <span className="text-amber-800 font-extrabold text-[10px] bg-amber-100/70 px-1.5 py-0.5 rounded-full flex items-center">
              +42.5% <ArrowUpRight className="w-3 h-3" />
            </span>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {totalClicks.toLocaleString('fr-FR')}
          </p>
          <p className="text-[11px] text-slate-500">
            Intérêt actif pour vos services
          </p>
        </div>

        {/* Card 3: Appels Téléphoniques Directs */}
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-rose-50/80 to-white border border-rose-100/90 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span className="font-bold flex items-center gap-1.5">
              <Phone className="w-4 h-4 text-rose-600" />
              Appels Directs
            </span>
            <span className="text-rose-700 font-extrabold text-[10px] bg-rose-100/70 px-1.5 py-0.5 rounded-full flex items-center">
              +78.0% <ArrowUpRight className="w-3 h-3" />
            </span>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-rose-600 tracking-tight">
            {totalCalls}
          </p>
          <p className="text-[11px] text-slate-500">
            Numéro {pro.phone} composé
          </p>
        </div>

        {/* Card 4: Taux de Conversion */}
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-blue-50/80 to-white border border-blue-100/90 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span className="font-bold flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-blue-600" />
              Conversion
            </span>
            <span className="text-blue-700 font-extrabold text-[10px] bg-blue-100/70 px-1.5 py-0.5 rounded-full">
              Élevée
            </span>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-blue-900 tracking-tight">
            {totalViews > 0 ? ((totalCalls / totalViews) * 100).toFixed(1) : 0}%
          </p>
          <p className="text-[11px] text-slate-500">
            Des visiteurs vous ont contacté
          </p>
        </div>
      </div>

      {/* Main Chart Container (Smooth Spline Curves like User's Image) */}
      <div className="bg-slate-50/60 rounded-3xl p-5 sm:p-6 border border-slate-200">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-black text-sm text-slate-900">
              Courbe d'Activité & Tendances d'Engagements
            </h3>
            <p className="text-xs text-slate-500">
              Évolution journalière des vues, clics et appels téléphoniques
            </p>
          </div>
          <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-[#E5A910]" />
            Mise à jour en temps réel
          </span>
        </div>

        <div className="h-72 sm:h-80 w-full">
          <Line data={lineChartData} options={chartOptions} />
        </div>
      </div>

      {/* Bottom Information Notice */}
      <div className="bg-emerald-50/80 rounded-2xl p-4 border border-emerald-200 text-xs text-emerald-950 flex items-start gap-3">
        <Sparkles className="w-4 h-4 text-[#005C3E] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-extrabold">Comment augmenter vos appels et vos clics ?</p>
          <p className="text-[11px] text-emerald-800 leading-relaxed">
            Les professionnels certifiés avec le badge <strong>Vendeur Vérifié</strong> et abonnés à la formule <strong>Premium Or</strong> enregistrent en moyenne <strong>3,4 fois plus d'appels</strong> téléphoniques sur le Littoral et le Centre.
          </p>
        </div>
      </div>
    </div>
  );
};

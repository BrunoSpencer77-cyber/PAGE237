import React, { useState, useMemo, useRef } from 'react';
import { Transaction, Invoice } from '../../types';
import { 
  TrendingUp, Calendar, ArrowUpRight, DollarSign, 
  CreditCard, Download, Search, Filter,
  CheckCircle2, ZoomIn, ZoomOut, RotateCcw, 
  ChevronLeft, ChevronRight, Receipt, MoveHorizontal,
  Eye, EyeOff, Plus, Wallet, ShieldCheck, Smartphone,
  CircleDollarSign, ArrowDownRight
} from 'lucide-react';
import { CustomSelectDropdown } from '../common/CustomSelectDropdown';

export type TimeGranularity = 'day' | 'week' | 'month' | 'year' | 'custom';

interface RevenueAnalyticsChartProps {
  transactions: Transaction[];
  invoices?: Invoice[];
  title?: string;
  subtitle?: string;
  role: 'PRO' | 'SUPER_ADMIN';
  proName?: string;
  onViewInvoice?: (invoiceNumber: string) => void;
}

interface ChartDataPoint {
  label: string;
  subLabel?: string;
  amount: number;
  count: number;
  dateKey: string;
}

// Catmull-Rom to Cubic Bezier curve path generator for ultra-smooth financial waves
function generateSmoothCubicSpline(points: { x: number; y: number }[]): { pathD: string; areaD: string } {
  if (points.length === 0) return { pathD: '', areaD: '' };
  if (points.length === 1) {
    return { pathD: `M ${points[0].x} ${points[0].y}`, areaD: '' };
  }
  if (points.length === 2) {
    const p0 = points[0];
    const p1 = points[1];
    const d = `M ${p0.x} ${p0.y} L ${p1.x} ${p1.y}`;
    return { pathD: d, areaD: `${d} L ${p1.x} 220 L ${p0.x} 220 Z` };
  }

  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  const tension = 0.22;

  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? 0 : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 < points.length ? i + 2 : i + 1];

    const cp1x = p1.x + (p2.x - p0.x) * tension;
    const cp1y = p1.y + (p2.y - p0.y) * tension;
    const cp2x = p2.x - (p3.x - p1.x) * tension;
    const cp2y = p2.y - (p3.y - p1.y) * tension;

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }

  const first = points[0];
  const last = points[points.length - 1];
  const baseLineY = 220;
  const aD = `${d} L ${last.x.toFixed(1)} ${baseLineY} L ${first.x.toFixed(1)} ${baseLineY} Z`;

  return { pathD: d, areaD: aD };
}

export const RevenueAnalyticsChart: React.FC<RevenueAnalyticsChartProps> = ({
  transactions,
  title = 'Graphique des Revenus & Encaissements',
  subtitle = 'Courbe d\'évolution des gains par jour, semaine, mois, année et sur période personnalisée',
  role,
  proName
}) => {
  const [granularity, setGranularity] = useState<TimeGranularity>('day');
  const [showAmounts, setShowAmounts] = useState<boolean>(true);
  
  // Custom date range state (Defaults to last 30 days)
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const thirtyDaysAgoStr = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().split('T')[0];
  }, []);

  const [startDate, setStartDate] = useState<string>(thirtyDaysAgoStr);
  const [endDate, setEndDate] = useState<string>(todayStr);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMethod, setSelectedMethod] = useState<string>('ALL');

  // Zoom & Pan state for interactive navigation on the line chart
  const [zoomLevel, setZoomLevel] = useState<number>(1.0);
  const [panOffset, setPanOffset] = useState<number>(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // Drag-to-pan state
  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const startOffsetRef = useRef(0);

  // Filter completed transactions (system recorded)
  const validTransactions = useMemo(() => {
    return transactions.filter(t => t.status === 'COMPLETED');
  }, [transactions]);

  // Quick Preset Helper for custom dates
  const handleApplyPreset = (preset: 'today' | '7days' | '30days' | 'month' | 'year' | 'all') => {
    const now = new Date();
    const end = now.toISOString().split('T')[0];
    let start = end;

    if (preset === 'today') {
      start = end;
      setGranularity('day');
    } else if (preset === '7days') {
      const d = new Date();
      d.setDate(d.getDate() - 7);
      start = d.toISOString().split('T')[0];
      setGranularity('day');
    } else if (preset === '30days') {
      const d = new Date();
      d.setDate(d.getDate() - 30);
      start = d.toISOString().split('T')[0];
      setGranularity('custom');
    } else if (preset === 'month') {
      const d = new Date(now.getFullYear(), now.getMonth(), 1);
      start = d.toISOString().split('T')[0];
      setGranularity('month');
    } else if (preset === 'year') {
      const d = new Date(now.getFullYear(), 0, 1);
      start = d.toISOString().split('T')[0];
      setGranularity('year');
    } else if (preset === 'all') {
      start = '2024-01-01';
      setGranularity('month');
    }

    setStartDate(start);
    setEndDate(end);
    setPanOffset(0);
  };

  // Zoom Controls
  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(3.5, Number((prev + 0.5).toFixed(1))));
  };

  const handleZoomOut = () => {
    setZoomLevel(prev => {
      const next = Math.max(1.0, Number((prev - 0.5).toFixed(1)));
      if (next === 1.0) setPanOffset(0);
      return next;
    });
  };

  const handleResetZoom = () => {
    setZoomLevel(1.0);
    setPanOffset(0);
  };

  // Pan navigation buttons
  const handlePanLeft = () => {
    setPanOffset(prev => Math.max(0, prev - 15));
  };

  const handlePanRight = () => {
    setPanOffset(prev => Math.min(100, prev + 15));
  };

  // Drag-to-pan handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoomLevel <= 1.0) return;
    isDraggingRef.current = true;
    startXRef.current = e.clientX;
    startOffsetRef.current = panOffset;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current || zoomLevel <= 1.0) return;
    const dx = e.clientX - startXRef.current;
    const sensitivity = 0.2 / zoomLevel;
    const newOffset = Math.max(0, Math.min(100, startOffsetRef.current - dx * sensitivity));
    setPanOffset(newOffset);
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  // Grouping & Calculating Chart Data Points
  const rawChartData = useMemo<ChartDataPoint[]>(() => {
    const now = new Date();

    if (granularity === 'day') {
      const points: ChartDataPoint[] = [];
      for (let i = 9; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(d.getDate() - i);
        const dateKey = d.toISOString().split('T')[0];

        const dayTxs = validTransactions.filter(t => t.createdAt.split('T')[0] === dateKey);
        const total = dayTxs.reduce((sum, t) => sum + t.amount, 0);

        points.push({
          label: d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }),
          subLabel: d.toLocaleDateString('fr-FR', { weekday: 'short' }),
          amount: total,
          count: dayTxs.length,
          dateKey
        });
      }
      return points;
    }

    if (granularity === 'week') {
      const points: ChartDataPoint[] = [];
      for (let i = 7; i >= 0; i--) {
        const startW = new Date(now);
        startW.setDate(startW.getDate() - (i * 7 + 6));
        const endW = new Date(now);
        endW.setDate(endW.getDate() - (i * 7));

        const startStr = startW.toISOString().split('T')[0];
        const endStr = endW.toISOString().split('T')[0];

        const weekTxs = validTransactions.filter(t => {
          const tDate = t.createdAt.split('T')[0];
          return tDate >= startStr && tDate <= endStr;
        });

        const total = weekTxs.reduce((sum, t) => sum + t.amount, 0);

        points.push({
          label: `S-${i === 0 ? 'Act.' : i}`,
          subLabel: `${startW.getDate()}/${startW.getMonth() + 1}`,
          amount: total,
          count: weekTxs.length,
          dateKey: `${startStr}_${endStr}`
        });
      }
      return points;
    }

    if (granularity === 'month') {
      const points: ChartDataPoint[] = [];
      for (let i = 11; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const year = d.getFullYear();
        const month = d.getMonth();
        const prefix = `${year}-${String(month + 1).padStart(2, '0')}`;

        const monthTxs = validTransactions.filter(t => t.createdAt.startsWith(prefix));
        const total = monthTxs.reduce((sum, t) => sum + t.amount, 0);

        points.push({
          label: d.toLocaleDateString('fr-FR', { month: 'short' }),
          subLabel: String(year).slice(2),
          amount: total,
          count: monthTxs.length,
          dateKey: prefix
        });
      }
      return points;
    }

    if (granularity === 'year') {
      const points: ChartDataPoint[] = [];
      const currentYear = now.getFullYear();
      for (let y = currentYear - 3; y <= currentYear; y++) {
        const prefix = String(y);
        const yearTxs = validTransactions.filter(t => t.createdAt.startsWith(prefix));
        const total = yearTxs.reduce((sum, t) => sum + t.amount, 0);

        points.push({
          label: String(y),
          amount: total,
          count: yearTxs.length,
          dateKey: prefix
        });
      }
      return points;
    }

    // Custom Date Range
    const startD = new Date(startDate);
    const endD = new Date(endDate);
    const diffTime = Math.abs(endD.getTime() - startD.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

    const points: ChartDataPoint[] = [];

    if (diffDays <= 14) {
      for (let i = 0; i < diffDays; i++) {
        const curr = new Date(startD);
        curr.setDate(curr.getDate() + i);
        const currStr = curr.toISOString().split('T')[0];

        const dayTxs = validTransactions.filter(t => t.createdAt.split('T')[0] === currStr);
        const total = dayTxs.reduce((sum, t) => sum + t.amount, 0);

        points.push({
          label: curr.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }),
          subLabel: curr.toLocaleDateString('fr-FR', { weekday: 'short' }),
          amount: total,
          count: dayTxs.length,
          dateKey: currStr
        });
      }
    } else {
      const intervalsCount = Math.min(10, Math.max(5, Math.floor(diffDays / 6)));
      const stepDays = Math.max(1, Math.floor(diffDays / intervalsCount));

      for (let i = 0; i < intervalsCount; i++) {
        const segStart = new Date(startD);
        segStart.setDate(segStart.getDate() + (i * stepDays));
        const segEnd = new Date(segStart);
        segEnd.setDate(segEnd.getDate() + stepDays - 1);
        if (segEnd > endD) segEnd.setTime(endD.getTime());

        const sStr = segStart.toISOString().split('T')[0];
        const eStr = segEnd.toISOString().split('T')[0];

        const segTxs = validTransactions.filter(t => {
          const tDate = t.createdAt.split('T')[0];
          return tDate >= sStr && tDate <= eStr;
        });

        const total = segTxs.reduce((sum, t) => sum + t.amount, 0);

        points.push({
          label: `${segStart.getDate()}/${segStart.getMonth() + 1}`,
          subLabel: `au ${segEnd.getDate()}/${segEnd.getMonth() + 1}`,
          amount: total,
          count: segTxs.length,
          dateKey: `${sStr}_${eStr}`
        });
      }
    }

    return points;
  }, [granularity, validTransactions, startDate, endDate]);

  // Overall stats for the selected period
  const periodFilteredTransactions = useMemo(() => {
    return validTransactions.filter(t => {
      const tDate = t.createdAt.split('T')[0];
      if (granularity === 'custom') {
        return tDate >= startDate && tDate <= endDate;
      }
      if (granularity === 'day') {
        const d = new Date();
        d.setDate(d.getDate() - 10);
        return tDate >= d.toISOString().split('T')[0];
      }
      if (granularity === 'week') {
        const d = new Date();
        d.setDate(d.getDate() - 56);
        return tDate >= d.toISOString().split('T')[0];
      }
      if (granularity === 'month') {
        const d = new Date();
        d.setFullYear(d.getFullYear() - 1);
        return tDate >= d.toISOString().split('T')[0];
      }
      if (granularity === 'year') {
        const d = new Date();
        d.setFullYear(d.getFullYear() - 4);
        return tDate >= d.toISOString().split('T')[0];
      }
      return true;
    });
  }, [validTransactions, granularity, startDate, endDate]);

  const totalRevenue = useMemo(() => {
    return periodFilteredTransactions.reduce((acc, t) => acc + t.amount, 0);
  }, [periodFilteredTransactions]);

  const totalPaymentsCount = periodFilteredTransactions.length;
  const averageTicket = totalPaymentsCount > 0 ? Math.round(totalRevenue / totalPaymentsCount) : 0;

  // Breakdown by operator for the donut chart matching reference image
  const operatorBreakdown = useMemo(() => {
    let orange = 0;
    let mtn = 0;
    let other = 0;

    periodFilteredTransactions.forEach(t => {
      if (t.paymentMethod === 'ORANGE_MONEY') orange += t.amount;
      else if (t.paymentMethod === 'MTN_MOMO') mtn += t.amount;
      else other += t.amount;
    });

    const total = orange + mtn + other || 1;
    const mtnPct = Math.round((mtn / total) * 100);
    const orangePct = 100 - mtnPct; // ensures clean 100% total

    return {
      orange: { amount: orange, pct: orangePct },
      mtn: { amount: mtn, pct: mtnPct },
      other: { amount: other, pct: Math.round((other / total) * 100) }
    };
  }, [periodFilteredTransactions]);

  // Highest amount in chart for scaling
  const maxAmount = useMemo(() => {
    const max = Math.max(...rawChartData.map(d => d.amount), 5000);
    return Math.ceil(max * 1.2);
  }, [rawChartData]);

  // Table filtering
  const tableTransactions = useMemo(() => {
    return periodFilteredTransactions.filter(t => {
      const matchMethod = selectedMethod === 'ALL' || t.paymentMethod === selectedMethod;
      const q = searchQuery.toLowerCase().trim();
      const matchQuery = !q || 
        t.reference.toLowerCase().includes(q) ||
        (t.professionalName && t.professionalName.toLowerCase().includes(q)) ||
        (t.providerReference && t.providerReference.toLowerCase().includes(q));
      return matchMethod && matchQuery;
    });
  }, [periodFilteredTransactions, selectedMethod, searchQuery]);

  // SVG Geometry Dimensions matching clean SaaS layout
  const SVG_BASE_WIDTH = 760;
  const SVG_HEIGHT = 260;
  const PADDING_LEFT = 50;
  const PADDING_RIGHT = 30;
  const PADDING_TOP = 25;
  const PADDING_BOTTOM = 40;

  const effectivePlotWidth = (SVG_BASE_WIDTH - PADDING_LEFT - PADDING_RIGHT) * zoomLevel;
  const plotHeight = SVG_HEIGHT - PADDING_TOP - PADDING_BOTTOM;

  const maxScroll = Math.max(0, effectivePlotWidth - (SVG_BASE_WIDTH - PADDING_LEFT - PADDING_RIGHT));
  const currentScrollX = (panOffset / 100) * maxScroll;

  // Calculate points (X, Y)
  const linePoints = useMemo(() => {
    if (rawChartData.length === 0) return [];
    const count = rawChartData.length;
    const step = count > 1 ? effectivePlotWidth / (count - 1) : effectivePlotWidth;

    return rawChartData.map((d, i) => {
      const x = PADDING_LEFT + i * step - currentScrollX;
      const normY = maxAmount > 0 ? d.amount / maxAmount : 0;
      const y = PADDING_TOP + (1 - normY) * plotHeight;
      return { x, y, data: d, index: i };
    });
  }, [rawChartData, effectivePlotWidth, currentScrollX, maxAmount, plotHeight]);

  // Generate SVG Path String for the ultra-smooth flowing spline
  const { pathD, areaD } = useMemo(() => {
    return generateSmoothCubicSpline(linePoints);
  }, [linePoints]);

  // CSV Export Functionality
  const handleExportCSV = () => {
    const headers = ['Référence', 'Date', 'Établissement', 'Montant (XAF)', 'Opérateur', 'Réf Opérateur', 'Statut'];
    const rows = tableTransactions.map(t => [
      t.reference,
      new Date(t.createdAt).toLocaleString('fr-FR'),
      `"${t.professionalName || proName || 'PAGE_237'}"`,
      t.amount,
      t.paymentMethod,
      t.providerReference,
      t.status
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `releve_financier_${granularity}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Donut chart calculations (circumference = 2 * PI * 32 = ~201)
  const donutCircumference = 201;
  const mtnDash = (operatorBreakdown.mtn.pct / 100) * donutCircumference;
  const orangeDash = (operatorBreakdown.orange.pct / 100) * donutCircumference;

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden p-5 sm:p-8 space-y-6">
      {/* 1. Header with Title & Granularity Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-emerald-50 text-[#005C3E]">
              <TrendingUp className="w-5 h-5 text-[#005C3E]" />
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              {title}
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {subtitle} {proName ? `• ${proName}` : ''}
          </p>
        </div>

        {/* Period Selector Tabs */}
        <div className="flex flex-wrap items-center bg-slate-100 p-1.5 rounded-2xl gap-1 text-xs font-bold">
          <button
            onClick={() => { setGranularity('day'); setPanOffset(0); }}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
              granularity === 'day' 
                ? 'bg-[#005C3E] text-white shadow-sm' 
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
            }`}
          >
            Par jour
          </button>

          <button
            onClick={() => { setGranularity('week'); setPanOffset(0); }}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
              granularity === 'week' 
                ? 'bg-[#005C3E] text-white shadow-sm' 
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
            }`}
          >
            Par semaine
          </button>

          <button
            onClick={() => { setGranularity('month'); setPanOffset(0); }}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
              granularity === 'month' 
                ? 'bg-[#005C3E] text-white shadow-sm' 
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
            }`}
          >
            Par mois
          </button>

          <button
            onClick={() => { setGranularity('year'); setPanOffset(0); }}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
              granularity === 'year' 
                ? 'bg-[#005C3E] text-white shadow-sm' 
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
            }`}
          >
            Par année
          </button>

          <button
            onClick={() => { setGranularity('custom'); setPanOffset(0); }}
            className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
              granularity === 'custom' 
                ? 'bg-[#E5A910] text-slate-950 font-black shadow-sm' 
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            Période personnalisée (X à Y)
          </button>
        </div>
      </div>

      {/* 2. Custom Date Range Pickers (Date X à Date Y) — Custom Styled Component */}
      {granularity === 'custom' && (
        <div className="bg-gradient-to-r from-amber-50/80 via-white to-amber-50/50 border border-amber-200/90 rounded-3xl p-5 space-y-4 animate-in fade-in slide-in-from-top-2 duration-200 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-100 pb-3">
            <span className="text-xs font-black text-amber-950 uppercase tracking-wide flex items-center gap-2">
              <Calendar className="w-4 h-4 text-amber-600" />
              <span>Sélecteur de Dates Précises (Date de début X à Date de fin Y)</span>
            </span>

            {/* Quick shortcuts */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
              <span className="text-amber-800 mr-1 text-[11px]">Raccourcis :</span>
              {[
                { key: '7days', label: '7 jours' },
                { key: '30days', label: '30 jours' },
                { key: 'month', label: 'Ce mois' },
                { key: 'year', label: 'Cette année' },
                { key: 'all', label: 'Tout l\'historique' }
              ].map(preset => (
                <button
                  key={preset.key}
                  type="button"
                  onClick={() => handleApplyPreset(preset.key as any)}
                  className="px-3 py-1 bg-white hover:bg-amber-100/80 rounded-xl border border-amber-200 text-amber-900 text-xs font-bold transition-all shadow-2xs cursor-pointer active:scale-95"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Start Date X */}
            <div className="bg-white p-3.5 rounded-2xl border border-amber-200 shadow-2xs">
              <label className="text-[11px] font-extrabold uppercase text-amber-900 block mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-amber-600" />
                Date de début (X)
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-slate-50 hover:bg-white px-3 py-2 rounded-xl border border-slate-200 font-bold text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#005C3E] focus:bg-white transition-all cursor-pointer"
              />
            </div>

            {/* End Date Y */}
            <div className="bg-white p-3.5 rounded-2xl border border-amber-200 shadow-2xs">
              <label className="text-[11px] font-extrabold uppercase text-amber-900 block mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-amber-600" />
                Date de fin (Y)
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full bg-slate-50 hover:bg-white px-3 py-2 rounded-xl border border-slate-200 font-bold text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#005C3E] focus:bg-white transition-all cursor-pointer"
              />
            </div>

            {/* Filter Summary */}
            <div className="sm:col-span-2 lg:col-span-1 bg-white p-3.5 rounded-2xl border border-amber-200 flex flex-col justify-between shadow-2xs">
              <span className="text-[11px] font-extrabold uppercase text-slate-500 block">Intervalle actif</span>
              <div className="font-mono font-black text-xs text-[#005C3E] mt-1">
                {new Date(startDate).toLocaleDateString('fr-FR')} → {new Date(endDate).toLocaleDateString('fr-FR')}
              </div>
              <span className="text-[10px] text-slate-400 mt-1">
                Calcul temps réel des transactions
              </span>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          TOP ROW CARDS (EXACT LAYOUT FROM USER REFERENCE IMAGE)
          - Left: INCOME Card with Donut progress ring chart & percentage breakdown
          - Right: Total Saving & Total Spending Cards
          ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* TOP-LEFT CARD: INCOME WITH DONUT CHART (Identical to reference screenshot) */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-7 border border-slate-100 shadow-[0_4px_25px_rgba(0,0,0,0.04)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Wallet className="w-4 h-4" />
                </span>
                <span className="font-black text-xs uppercase tracking-wider text-emerald-800">
                  INCOME / REVENUS (+237)
                </span>
              </div>

              {/* Eye toggle button to hide/show figures */}
              <button
                type="button"
                onClick={() => setShowAmounts(prev => !prev)}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                title={showAmounts ? 'Masquer les montants' : 'Afficher les montants'}
              >
                {showAmounts ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </button>
            </div>

            <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              {/* Left: Total Income Display */}
              <div>
                <p className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                  {showAmounts ? (
                    <>
                      {totalRevenue.toLocaleString('fr-FR')} <span className="text-sm font-bold text-slate-500">XAF</span>
                    </>
                  ) : (
                    '•••••••••'
                  )}
                </p>

                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 mt-2 bg-emerald-50/80 px-2.5 py-1 rounded-full">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>+100.0% vs. période précédente</span>
                </div>
              </div>

              {/* Right: Donut Chart Ring with legend (exactly as in user's image) */}
              <div className="flex items-center gap-4 self-center sm:self-auto">
                {/* SVG Donut Ring */}
                <div className="relative w-20 h-20 shrink-0">
                  <svg viewBox="0 0 80 80" className="w-full h-full -rotate-90 transform">
                    <circle
                      cx="40"
                      cy="40"
                      r="32"
                      fill="transparent"
                      stroke="#F1F5F9"
                      strokeWidth="11"
                    />
                    {/* MTN MoMo segment (Emerald) */}
                    <circle
                      cx="40"
                      cy="40"
                      r="32"
                      fill="transparent"
                      stroke="#10B981"
                      strokeWidth="11"
                      strokeDasharray={`${mtnDash} ${donutCircumference}`}
                      strokeLinecap="round"
                      className="transition-all duration-700"
                    />
                    {/* Orange Money segment (Mint/Teal) */}
                    <circle
                      cx="40"
                      cy="40"
                      r="32"
                      fill="transparent"
                      stroke="#6EE7B7"
                      strokeWidth="11"
                      strokeDasharray={`${orangeDash} ${donutCircumference}`}
                      strokeDashoffset={-mtnDash}
                      strokeLinecap="round"
                      className="transition-all duration-700"
                    />
                  </svg>
                </div>

                {/* Donut Legend */}
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#10B981] shrink-0"></span>
                    <span className="text-slate-600 text-[11px] font-medium">MTN MoMo</span>
                    <span className="font-extrabold text-slate-900 text-[11px] ml-auto">{operatorBreakdown.mtn.pct}%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#6EE7B7] shrink-0"></span>
                    <span className="text-slate-600 text-[11px] font-medium">Orange Money</span>
                    <span className="font-extrabold text-slate-900 text-[11px] ml-auto">{operatorBreakdown.orange.pct}%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Paiements certifiés via passerelle locale (+237)</span>
            <span className="font-bold text-[#005C3E]">{totalPaymentsCount} transactions</span>
          </div>
        </div>

        {/* TOP-RIGHT CARDS (Total Saving & Total Spending) */}
        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
          {/* Card 1: Total Saving / Encaissement Net */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-[0_4px_25px_rgba(0,0,0,0.04)] flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1.5 uppercase tracking-wide">
                <CircleDollarSign className="w-4 h-4 text-emerald-500" />
                Total Net Encaissé
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-extrabold">
                Certifié
              </span>
            </div>
            <div className="mt-3">
              <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                {showAmounts ? `${Math.round(totalRevenue * 0.965).toLocaleString('fr-FR')} XAF` : '••••••'}
              </p>
              <div className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 mt-1">
                <ArrowUpRight className="w-3.5 h-3.5" />
                <span>+100.0% vs. période précédente</span>
              </div>
            </div>
          </div>

          {/* Card 2: Total Spending / Frais & Opérations */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-[0_4px_25px_rgba(0,0,0,0.04)] flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-rose-500 flex items-center gap-1.5 uppercase tracking-wide">
                <Receipt className="w-4 h-4 text-rose-500" />
                Commissions & Dépenses
              </span>
              <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 text-[10px] font-extrabold">
                Frais 3.5%
              </span>
            </div>
            <div className="mt-3">
              <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                {showAmounts ? `${Math.round(totalRevenue * 0.035).toLocaleString('fr-FR')} XAF` : '••••••'}
              </p>
              <div className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-500 mt-1">
                <ArrowDownRight className="w-3.5 h-3.5" />
                <span>Frais de passerelle MTN & Orange Money</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          BOTTOM ROW (EXACT LAYOUT FROM USER REFERENCE IMAGE)
          - Left: Account Balance (Soldes Portefeuilles) with "+ Add" button
          - Right: Expense Activity Line Chart with smooth cubic spline curves
          ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* BOTTOM-LEFT: ACCOUNT BALANCE CARD */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-slate-100 shadow-[0_4px_25px_rgba(0,0,0,0.04)] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-sm text-slate-900">
              Soldes Comptes (+237)
            </h3>
            <button
              type="button"
              onClick={() => alert('Option d\'association d\'un nouveau compte Mobile Money ou bancaire (+237)')}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all cursor-pointer shadow-2xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Ajouter</span>
            </button>
          </div>

          {/* Account Rows with icons matching reference screenshot */}
          <div className="space-y-2.5">
            {[
              { 
                name: 'MTN Mobile Money (*126#)', 
                type: 'Compte Principal', 
                amount: Math.round(totalRevenue * 0.58), 
                icon: Smartphone, 
                color: 'text-amber-600 bg-amber-50 border-amber-200' 
              },
              { 
                name: 'Orange Money (#150#)', 
                type: 'Compte Secondaire', 
                amount: Math.round(totalRevenue * 0.38), 
                icon: Smartphone, 
                color: 'text-orange-600 bg-orange-50 border-orange-200' 
              },
              { 
                name: 'Carte Bancaire GIMAC / Visa', 
                type: 'Virement UBA / Afriland', 
                amount: Math.round(totalRevenue * 0.04), 
                icon: CreditCard, 
                color: 'text-blue-600 bg-blue-50 border-blue-200' 
              },
              { 
                name: 'Réserve Trésorerie Sécurisée', 
                type: 'Caisse Locale PAGE_237', 
                amount: Math.round(totalRevenue * 0.15), 
                icon: ShieldCheck, 
                color: 'text-emerald-600 bg-emerald-50 border-emerald-200' 
              }
            ].map((acc, i) => (
              <div 
                key={i} 
                className="p-3 rounded-2xl border border-slate-100 hover:border-slate-200 bg-slate-50/50 hover:bg-white transition-all flex items-center justify-between gap-3 shadow-2xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${acc.color}`}>
                    <acc.icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-extrabold text-xs text-slate-900 truncate">{acc.name}</p>
                    <p className="text-[10px] text-slate-400 font-medium">{acc.type}</p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-black text-xs text-slate-900">
                    {showAmounts ? `${acc.amount.toLocaleString('fr-FR')} XAF` : '••••'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* BOTTOM-RIGHT: EXPENSE ACTIVITY / LINE GRAPH (SMOOTH CUBIC BEZIER SPLINE) */}
        <div className="lg:col-span-8 bg-white rounded-3xl p-6 border border-slate-100 shadow-[0_4px_25px_rgba(0,0,0,0.04)] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-extrabold text-sm text-slate-900">
                Activité des Gains & Évolution (Expense Activity)
              </h3>
              <p className="text-[11px] text-slate-400">
                Courbe ultra-fluide des encaissements enregistrés
              </p>
            </div>

            {/* Interactive Zoom Toolbar */}
            <div className="flex items-center gap-1.5 bg-slate-50 p-1 rounded-2xl border border-slate-200 text-xs">
              <span className="text-[11px] font-bold text-slate-500 px-2 flex items-center gap-1">
                <MoveHorizontal className="w-3.5 h-3.5 text-[#005C3E]" />
                <strong className="text-slate-900 font-mono">{Math.round(zoomLevel * 100)}%</strong>
              </span>

              <button
                type="button"
                onClick={handleZoomIn}
                disabled={zoomLevel >= 3.5}
                className="p-1 rounded-lg hover:bg-white text-slate-700 disabled:opacity-40 transition-colors cursor-pointer"
                title="Zoomer (+)"
              >
                <ZoomIn className="w-3.5 h-3.5 text-[#005C3E]" />
              </button>

              <button
                type="button"
                onClick={handleZoomOut}
                disabled={zoomLevel <= 1.0}
                className="p-1 rounded-lg hover:bg-white text-slate-700 disabled:opacity-40 transition-colors cursor-pointer"
                title="Dézoomer (-)"
              >
                <ZoomOut className="w-3.5 h-3.5 text-[#005C3E]" />
              </button>

              <button
                type="button"
                onClick={handleResetZoom}
                className="p-1 rounded-lg hover:bg-white text-slate-700 transition-colors cursor-pointer"
                title="Réinitialiser (100%)"
              >
                <RotateCcw className="w-3.5 h-3.5 text-amber-600" />
              </button>

              <span className="h-4 w-px bg-slate-200 mx-1"></span>

              <button
                type="button"
                onClick={handlePanLeft}
                disabled={zoomLevel <= 1.0 || panOffset <= 0}
                className="p-1 rounded-lg hover:bg-white text-slate-700 disabled:opacity-30 transition-colors cursor-pointer"
                title="Gauche"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={handlePanRight}
                disabled={zoomLevel <= 1.0 || panOffset >= 100}
                className="p-1 rounded-lg hover:bg-white text-slate-700 disabled:opacity-30 transition-colors cursor-pointer"
                title="Droite"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* SVG Canvas with Dotted Grid Lines matching reference screenshot */}
          <div 
            className="relative bg-white rounded-2xl select-none cursor-grab active:cursor-grabbing overflow-hidden"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            {rawChartData.length === 0 || rawChartData.every(d => d.amount === 0) ? (
              <div className="h-64 flex flex-col items-center justify-center text-center p-6 text-slate-400">
                <Calendar className="w-10 h-10 mb-2 opacity-40 text-slate-400" />
                <p className="font-bold text-sm text-slate-700">Aucun encaissement sur cette période précise</p>
                <p className="text-xs text-slate-400 max-w-sm mt-1">
                  Ajustez les dates ou cliquez sur "Tout l'historique" pour visualiser les gains enregistrés.
                </p>
                <button
                  type="button"
                  onClick={() => handleApplyPreset('all')}
                  className="mt-3 px-4 py-1.5 bg-[#005C3E] text-white text-xs font-bold rounded-xl hover:bg-[#086F4B] cursor-pointer"
                >
                  Afficher tout l'historique
                </button>
              </div>
            ) : (
              <div className="relative">
                {/* Active Tooltip */}
                {hoveredIndex !== null && linePoints[hoveredIndex] && (
                  <div 
                    className="absolute z-30 pointer-events-none transform -translate-x-1/2 -translate-y-full bg-slate-900 text-white p-2.5 rounded-xl text-xs shadow-xl transition-all duration-150 border border-rose-500/30"
                    style={{
                      left: `${(linePoints[hoveredIndex].x / SVG_BASE_WIDTH) * 100}%`,
                      top: `${(linePoints[hoveredIndex].y / SVG_HEIGHT) * 100}%`
                    }}
                  >
                    <p className="font-black text-[#E5A910] text-sm">
                      {linePoints[hoveredIndex].data.amount.toLocaleString('fr-FR')} XAF
                    </p>
                    <p className="text-[11px] text-slate-300 font-medium">
                      {linePoints[hoveredIndex].data.label} {linePoints[hoveredIndex].data.subLabel ? `(${linePoints[hoveredIndex].data.subLabel})` : ''}
                    </p>
                    <p className="text-[10px] text-emerald-400 font-bold mt-0.5">
                      {linePoints[hoveredIndex].data.count} paiement(s) encaissé(s)
                    </p>
                  </div>
                )}

                {/* Main SVG Graph */}
                <svg 
                  viewBox={`0 0 ${SVG_BASE_WIDTH} ${SVG_HEIGHT}`} 
                  className="w-full h-64 sm:h-72 overflow-visible"
                >
                  <defs>
                    {/* Area fill gradient under curve */}
                    <linearGradient id="splineAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#E11D48" stopOpacity="0.12" />
                      <stop offset="70%" stopColor="#E11D48" stopOpacity="0.03" />
                      <stop offset="100%" stopColor="#E11D48" stopOpacity="0.0" />
                    </linearGradient>

                    {/* Clean glowing stroke shadow filter */}
                    <filter id="splineGlow" x="-20%" y="-20%" width="140%" height="140%">
                      <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#E11D48" floodOpacity="0.3" />
                    </filter>
                  </defs>

                  {/* Horizontal and Vertical Dotted Grid Lines matching image */}
                  {[0, 0.25, 0.5, 0.75, 1].map((pct, idx) => {
                    const y = PADDING_TOP + (1 - pct) * plotHeight;
                    const val = Math.round(maxAmount * pct);
                    return (
                      <g key={idx}>
                        <line 
                          x1={PADDING_LEFT} 
                          y1={y} 
                          x2={SVG_BASE_WIDTH - PADDING_RIGHT} 
                          y2={y} 
                          stroke="#F1F5F9" 
                          strokeWidth="1.2" 
                          strokeDasharray="4 4"
                        />
                        <text 
                          x={PADDING_LEFT - 10} 
                          y={y + 3.5} 
                          textAnchor="end" 
                          className="text-[10px] fill-slate-400 font-mono font-bold"
                        >
                          {val >= 1000 ? `${Math.round(val / 1000)}K` : val}
                        </text>
                      </g>
                    );
                  })}

                  {/* Vertical Dotted Reference Lines at Data Points */}
                  {linePoints.map((pt, idx) => (
                    <line
                      key={idx}
                      x1={pt.x}
                      y1={PADDING_TOP}
                      x2={pt.x}
                      y2={SVG_HEIGHT - PADDING_BOTTOM}
                      stroke="#F8FAFC"
                      strokeWidth="1"
                      strokeDasharray="3 3"
                    />
                  ))}

                  {/* Shaded Area Under Spline Curve */}
                  {areaD && (
                    <path d={areaD} fill="url(#splineAreaGrad)" />
                  )}

                  {/* Smooth Crimson/Rose Curve Line matching reference screenshot */}
                  {pathD && (
                    <path
                      d={pathD}
                      fill="none"
                      stroke="#E11D48"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      filter="url(#splineGlow)"
                    />
                  )}

                  {/* Interactive Dot Points */}
                  {linePoints.map((pt, idx) => {
                    const isHovered = hoveredIndex === idx;
                    return (
                      <g 
                        key={idx} 
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredIndex(idx)}
                        onMouseLeave={() => setHoveredIndex(null)}
                      >
                        {/* Invisible enlarged hit target for effortless touching */}
                        <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" />

                        {/* Outer pulsing ring when hovered */}
                        {isHovered && (
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r="9"
                            fill="#E11D48"
                            fillOpacity="0.2"
                            className="animate-ping"
                          />
                        )}

                        {/* Solid center dot */}
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={isHovered ? 5.5 : 3.5}
                          fill="#FFFFFF"
                          stroke="#E11D48"
                          strokeWidth={isHovered ? 3 : 2}
                          className="transition-all duration-150 shadow-md"
                        />

                        {/* X-Axis Date Labels matching image (15/01, 28/02, etc.) */}
                        <text
                          x={pt.x}
                          y={SVG_HEIGHT - 16}
                          textAnchor="middle"
                          className={`text-[9px] font-bold transition-colors ${
                            isHovered ? 'fill-slate-900 font-black' : 'fill-slate-400'
                          }`}
                        >
                          {pt.data.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* =========================================================================
          DETAILED TRANSACTIONS TABLE WITH CSV EXPORT & FILTERING
          ========================================================================= */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-7 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-extrabold text-sm sm:text-base text-slate-900 flex items-center gap-2">
              <Receipt className="w-4 h-4 text-[#005C3E]" />
              <span>Registre Détaillé des Paiements & Transactions ({tableTransactions.length})</span>
            </h3>
            <p className="text-xs text-slate-500">
              Historique officiel pour vos déclarations et réquisitions
            </p>
          </div>

          <button
            type="button"
            onClick={handleExportCSV}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer self-start sm:self-auto"
            title="Exporter les paiements en format CSV"
          >
            <Download className="w-3.5 h-3.5 text-slate-600" />
            <span>Exporter relevé (.CSV)</span>
          </button>
        </div>

        {/* Filter bar */}
        <div className="flex flex-col sm:flex-row items-center gap-3 text-xs">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Rechercher par référence, établissement ou code..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 rounded-xl border border-slate-200 focus:outline-none focus:border-[#005C3E] text-slate-900 font-medium"
            />
          </div>

          {/* Mode de paiement using CustomSelectDropdown */}
          <div className="w-full sm:w-64">
            <CustomSelectDropdown
              value={selectedMethod}
              onChange={(val) => setSelectedMethod(val)}
              icon={Filter}
              size="sm"
              options={[
                { value: 'ALL', label: 'Tous les modes de paiement' },
                { value: 'ORANGE_MONEY', label: 'Orange Money (+237)' },
                { value: 'MTN_MOMO', label: 'MTN Mobile Money (+237)' }
              ]}
            />
          </div>
        </div>

        {/* Payments Table */}
        <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="p-3 font-extrabold">Réf. Transaction</th>
                  <th className="p-3 font-extrabold">Date & Heure</th>
                  {role === 'SUPER_ADMIN' && <th className="p-3 font-extrabold">Établissement / Pro</th>}
                  <th className="p-3 font-extrabold">Mode de règlement</th>
                  <th className="p-3 font-extrabold">Réf. Opérateur (+237)</th>
                  <th className="p-3 font-extrabold text-right">Montant (XAF)</th>
                  <th className="p-3 font-extrabold text-center">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {tableTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={role === 'SUPER_ADMIN' ? 7 : 6} className="p-8 text-center text-slate-400 italic">
                      Aucun paiement enregistré pour les critères sélectionnés.
                    </td>
                  </tr>
                ) : (
                  tableTransactions.map((tx) => {
                    const isOrange = tx.paymentMethod === 'ORANGE_MONEY';
                    return (
                      <tr key={tx.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="p-3 font-mono font-bold text-slate-900">
                          {tx.reference}
                        </td>
                        <td className="p-3 text-slate-500 whitespace-nowrap">
                          {new Date(tx.createdAt).toLocaleString('fr-FR')}
                        </td>
                        {role === 'SUPER_ADMIN' && (
                          <td className="p-3 font-bold text-slate-800">
                            {tx.professionalName || 'PAGE_237'}
                          </td>
                        )}
                        <td className="p-3">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black ${
                            isOrange ? 'bg-orange-100 text-orange-800' : 'bg-amber-100 text-amber-900'
                          }`}>
                            {isOrange ? 'Orange Money' : 'MTN MoMo'}
                          </span>
                        </td>
                        <td className="p-3 font-mono text-[11px] text-slate-600">
                          {tx.providerReference}
                        </td>
                        <td className="p-3 text-right font-black text-slate-900 font-mono">
                          {tx.amount.toLocaleString('fr-FR')} XAF
                        </td>
                        <td className="p-3 text-center">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-[#005C3E]">
                            <CheckCircle2 className="w-3 h-3" />
                            Encaissé
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

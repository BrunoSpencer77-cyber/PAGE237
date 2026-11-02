/**
 * PAGE_237 — Python Microservice API Client
 * Interacts with backend Python runtime for Cameroon telecom validation,
 * anti-fraud click scoring, multi-criteria search ranking, and analytics.
 */

export interface PhoneValidationResult {
  valid: boolean;
  error?: string;
  raw?: string;
  national_number?: string;
  formatted_international?: string;
  formatted_local?: string;
  operator?: string;
  momo_supported?: boolean;
  wallet_type?: string;
  country?: string;
  calling_code?: string;
}

export interface AntiFraudResult {
  status: 'VALID' | 'SUSPECT' | 'EXCLUDED';
  risk_score: number;
  reasons: string[];
  processed_at?: number;
  billable_candidate?: boolean;
  error?: string;
}

export async function verifyCameroonPhoneWithPython(phone: string): Promise<PhoneValidationResult> {
  try {
    const res = await fetch('/api/python/verify-phone', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      return { valid: false, error: err.error || 'Erreur de validation du numéro' };
    }
    return await res.json();
  } catch (err: any) {
    // Client-side fallback if server offline
    const digits = phone.replace(/\D/g, '');
    const valid = digits.length >= 9;
    return {
      valid,
      error: valid ? undefined : 'Numéro camerounais incomplet (+237)',
      formatted_international: phone,
      operator: digits.startsWith('67') ? 'MTN Cameroon' : digits.startsWith('69') ? 'Orange Cameroun' : 'Cameroun Mobile',
      momo_supported: true
    };
  }
}

export async function evaluateAntiFraudWithPython(payload: {
  professional_id: string;
  event_type: string;
  recent_events_count_last_minute?: number;
  session_id?: string;
}): Promise<AntiFraudResult> {
  try {
    const res = await fetch('/api/python/anti-fraud', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return { status: 'VALID', risk_score: 0, reasons: [] };
    return await res.json();
  } catch (err) {
    return { status: 'VALID', risk_score: 0, reasons: [] };
  }
}

export async function rankProfessionalsWithPython(payload: {
  query: string;
  city: string;
  category: string;
  professionals: any[];
  sortBy?: 'relevance' | 'rating' | 'alphabetical';
}): Promise<any[]> {
  const runFallback = () => {
    let list = [...payload.professionals];
    const q = (payload.query || '').toLowerCase().trim();
    const city = (payload.city || '').toLowerCase().trim();
    const cat = (payload.category || '').toLowerCase().trim();

    if (city && city !== 'all') {
      list = list.filter(p => (p.city || '').toLowerCase().includes(city));
    }
    if (cat) {
      list = list.filter(p => (p.category || '').toLowerCase().includes(cat));
    }

    if (q) {
      list = list.filter(p => {
        const name = (p.name || '').toLowerCase();
        const category = (p.category || '').toLowerCase();
        const neighborhood = (p.neighborhood || '').toLowerCase();
        const desc = (p.description || '').toLowerCase();
        const services = (p.services || []).map((s: any) => `${s.title} ${s.description || ''}`).join(' ').toLowerCase();

        return name.includes(q) || category.includes(q) || neighborhood.includes(q) || desc.includes(q) || services.includes(q);
      });
    }

    // Sort by subscription plan (Élite > Pro > Standard) + verified boost
    list.sort((a, b) => {
      const getPriority = (tier?: string) => {
        if (tier === 'plan_10000' || tier === 'pro_annual') return 3;
        if (tier === 'plan_5000' || tier === 'pro_quarterly') return 2;
        if (tier === 'plan_3000' || tier === 'pro_monthly') return 1;
        return 0;
      };
      const scoreB = (getPriority(b.planTier) * 100) + (b.isVerified ? 50 : 0) + (b.rating || 0);
      const scoreA = (getPriority(a.planTier) * 100) + (a.isVerified ? 50 : 0) + (a.rating || 0);
      return scoreB - scoreA;
    });

    return list;
  };

  try {
    const res = await fetch('/api/python/search-rank', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return runFallback();
    const data = await res.json();
    return Array.isArray(data) ? data : runFallback();
  } catch (err) {
    return runFallback();
  }
}

export async function computeAnalyticsWithPython(payload: {
  transactions: any[];
  subscriptions: any[];
  click_events: any[];
  professionals: any[];
  users: any[];
}): Promise<any> {
  try {
    const res = await fetch('/api/python/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    return null;
  }
}

export async function initiateMomoPayment(payload: {
  amount: number;
  currency: string;
  operator: 'MTN Mobile Money' | 'Orange Money';
  phone: string;
  professionalId?: string;
  planTier: string;
}): Promise<any> {
  const res = await fetch('/api/momo/initiate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return await res.json();
}

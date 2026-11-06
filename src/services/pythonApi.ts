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

/**
 * Validate a Cameroon phone number locally.
 * This must not depend on /api/python/verify-phone: Vite's frontend-only
 * dev server does not expose the Express/Python API routes.
 */
export async function verifyCameroonPhoneWithPython(phone: string): Promise<PhoneValidationResult> {
  const raw = String(phone || '').trim();
  const digits = raw.replace(/\D/g, '');

  let nationalNumber = digits;
  if (digits.startsWith('00237') && digits.length === 14) {
    nationalNumber = digits.slice(5);
  } else if (digits.startsWith('237') && digits.length === 12) {
    nationalNumber = digits.slice(3);
  }

  if (!/^\d{9}$/.test(nationalNumber)) {
    return {
      valid: false,
      raw,
      error: 'Le numéro camerounais doit comporter 9 chiffres après +237 (ex. 699123456).'
    };
  }

  const prefix2 = nationalNumber.slice(0, 2);
  const prefix3 = Number(nationalNumber.slice(0, 3));

  let operator = 'Opérateur mobile camerounais';
  let momoSupported = false;
  let walletType: string | undefined;

  if (
    prefix2 === '67' ||
    (prefix3 >= 650 && prefix3 <= 654) ||
    (prefix3 >= 680 && prefix3 <= 683)
  ) {
    operator = 'MTN Cameroon';
    momoSupported = true;
    walletType = 'MTN Mobile Money';
  } else if (
    prefix2 === '69' ||
    (prefix3 >= 655 && prefix3 <= 659)
  ) {
    operator = 'Orange Cameroun';
    momoSupported = true;
    walletType = 'Orange Money';
  } else if (prefix2 === '66') {
    operator = 'Nexttel Cameroun';
    walletType = 'Possa Nexttel';
  } else if (['62', '22', '23', '24'].includes(prefix2)) {
    operator = 'Camtel (Blue / Fixe)';
    walletType = 'Blue Money';
  }

  const formattedLocal = `${nationalNumber[0]} ${nationalNumber.slice(1, 3)} ${nationalNumber.slice(3, 5)} ${nationalNumber.slice(5, 7)} ${nationalNumber.slice(7, 9)}`;

  return {
    valid: true,
    raw,
    national_number: nationalNumber,
    formatted_international: `+237 ${formattedLocal}`,
    formatted_local: formattedLocal,
    operator,
    momo_supported: momoSupported,
    wallet_type: walletType,
    country: 'Cameroun',
    calling_code: '+237'
  };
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

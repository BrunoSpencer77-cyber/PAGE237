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
    const normalize = (value: unknown) => String(value || '')
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
    const stopWords = new Set(['a', 'au', 'aux', 'avec', 'chez', 'de', 'des', 'du', 'en', 'et', 'la', 'le', 'les', 'ma', 'mon', 'pour', 'un', 'une', 'dans', 'sur']);
    const queryTerms = normalize(payload.query).split(' ').filter(term => term.length > 1 && !stopWords.has(term));
    const city = normalize(payload.city);
    const category = normalize(payload.category);

    return payload.professionals
      .map((professional: any) => {
        const name = normalize(professional.name);
        const proCategory = normalize(professional.category);
        const subcategory = normalize(professional.subcategory);
        const proCity = normalize(professional.city);
        const neighborhood = normalize(professional.neighborhood);
        const address = normalize(professional.address);
        const description = normalize(professional.description);
        const services = (professional.services || []).map((service: any) => ({
          title: normalize(service.title),
          text: normalize(`${service.title || ''} ${service.description || ''} ${service.category || ''}`),
        }));

        if (city && !['all', 'toutes', 'toutes les villes'].includes(city) && !proCity.includes(city)) return null;
        if (category && !proCategory.includes(category)) return null;

        let score = 0;
        if (queryTerms.length) {
          const phrase = queryTerms.join(' ');
          const fields = [name, proCategory, subcategory, proCity, neighborhood, address, description, ...services.flatMap(service => [service.title, service.text])];
          const matchedTerms = queryTerms.filter(term => fields.some(field => field.includes(term)));
          const coverage = matchedTerms.length / queryTerms.length;
          if (!matchedTerms.length || (queryTerms.length > 1 && coverage < 0.5)) return null;

          if (name.includes(phrase)) score += 150;
          if (services.some(service => service.title.includes(phrase))) score += 130;
          if (services.some(service => service.text.includes(phrase))) score += 95;
          if (proCategory.includes(phrase)) score += 80;
          for (const term of matchedTerms) {
            if (name.includes(term)) score += 36;
            if (services.some(service => service.title.includes(term))) score += 32;
            else if (services.some(service => service.text.includes(term))) score += 25;
            if (proCategory.includes(term) || subcategory.includes(term)) score += 24;
            if (proCity.includes(term)) score += 18;
            if (neighborhood.includes(term) || address.includes(term)) score += 15;
            if (description.includes(term)) score += 10;
          }
          score += coverage * 30;
        }

        if (professional.verificationStatus === 'APPROVED' || professional.isVerified) score += 2;
        if (professional.videoUrl) score += 1;
        score += Math.min(Number(professional.rating) || 0, 5) * 0.4;
        score += Math.min(Number(professional.reviewCount) || 0, 100) * 0.01;
        if (professional.isSponsored) score += 0.5;
        return { professional, score };
      })
      .filter((entry: { professional: any; score: number } | null): entry is { professional: any; score: number } => entry !== null)
      .sort((a: { professional: any; score: number }, b: { professional: any; score: number }) => {
        if (payload.sortBy === 'alphabetical') return normalize(a.professional.name).localeCompare(normalize(b.professional.name));
        if (payload.sortBy === 'rating') return (Number(b.professional.rating) || 0) - (Number(a.professional.rating) || 0);
        return b.score - a.score;
      })
      .map(entry => entry.professional);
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

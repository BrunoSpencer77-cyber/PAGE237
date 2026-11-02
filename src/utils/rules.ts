/**
 * Pure calculation & business rule helpers for PAGE_237
 */

export function checkSubscriptionGracePeriod(endDateUnix: number, nowUnix: number): {
  status: 'ACTIVE' | 'GRACE_PERIOD' | 'EXPIRED';
  daysRemaining: number;
} {
  const GRACE_PERIOD_SECONDS = 7 * 86400; // 7 days in seconds

  if (nowUnix <= endDateUnix) {
    const daysRemaining = Math.ceil((endDateUnix - nowUnix) / 86400);
    return { status: 'ACTIVE', daysRemaining };
  } else if (nowUnix <= endDateUnix + GRACE_PERIOD_SECONDS) {
    const graceRemaining = Math.ceil((endDateUnix + GRACE_PERIOD_SECONDS - nowUnix) / 86400);
    return { status: 'GRACE_PERIOD', daysRemaining: graceRemaining };
  } else {
    return { status: 'EXPIRED', daysRemaining: 0 };
  }
}

export function detectCameroonOperator(digits: string): {
  valid: boolean;
  operator: string;
  isMomoSupported: boolean;
} {
  const clean = digits.replace(/\D/g, '');
  const national = clean.startsWith('237') && clean.length === 12 ? clean.slice(3) : clean;

  if (national.length !== 9) {
    return { valid: false, operator: 'Inconnu', isMomoSupported: false };
  }

  const p2 = national.slice(0, 2);
  const p3 = parseInt(national.slice(0, 3), 10);

  if (p2 === '67' || (p3 >= 650 && p3 <= 654) || (p3 >= 680 && p3 <= 683)) {
    return { valid: true, operator: 'MTN Cameroon', isMomoSupported: true };
  } else if (p2 === '69' || (p3 >= 655 && p3 <= 659)) {
    return { valid: true, operator: 'Orange Cameroun', isMomoSupported: true };
  } else if (p2 === '66') {
    return { valid: true, operator: 'Nexttel Cameroun', isMomoSupported: false };
  } else if (p2 === '62' || p2 === '22' || p2 === '23' || p2 === '24') {
    return { valid: true, operator: 'Camtel', isMomoSupported: false };
  }

  return { valid: true, operator: 'Autre opérateur', isMomoSupported: false };
}

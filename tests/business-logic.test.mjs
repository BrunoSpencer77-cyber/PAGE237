import test from 'node:test';
import assert from 'node:assert/strict';

// Test 1: Anti-double consumption logic
test('Invoice anti-double-consumption state transitions', () => {
  const invoice = {
    id: 'inv-test-1',
    invoiceNumber: 'FACT-237-123456',
    consumedStatus: 'NON_CONSOMME',
    amount: 15000,
    recipientName: 'Marc Kamdem'
  };

  // Function simulating validation
  function validateInvoice(inv, validatorName) {
    if (inv.consumedStatus === 'CONSOMME') {
      return {
        status: 'already_consumed',
        message: 'ATTENTION : Ce coupon / facture a déjà été consommé ! Double consommation refusée.'
      };
    }
    return {
      status: 'success',
      invoice: {
        ...inv,
        consumedStatus: 'CONSOMME',
        consumedAt: new Date().toISOString(),
        consumedBy: validatorName
      }
    };
  }

  // 1st consumption: Must succeed
  const firstTry = validateInvoice(invoice, 'Clinique Medix Akwa');
  assert.equal(firstTry.status, 'success');
  assert.equal(firstTry.invoice.consumedStatus, 'CONSOMME');
  assert.equal(firstTry.invoice.consumedBy, 'Clinique Medix Akwa');
  assert.ok(firstTry.invoice.consumedAt);

  // 2nd consumption: Must be REJECTED (anti-double consumption protection)
  const secondTry = validateInvoice(firstTry.invoice, 'Clinique Medix Akwa');
  assert.equal(secondTry.status, 'already_consumed');
  assert.match(secondTry.message, /déjà été consommé/);
});

// Test 2: WhatsApp-style 1-to-1 conversation isolation
test('Conversations privacy: only participants can view private threads', () => {
  const conversations = [
    {
      id: 'conv-1',
      participantIds: ['client-1', 'pro-1'],
      participantNames: { 'client-1': 'Client Marc', 'pro-1': 'Docteur Akwa' },
      lastMessageText: 'Rendez-vous à 10h'
    },
    {
      id: 'conv-2',
      participantIds: ['client-2', 'super-admin'],
      participantNames: { 'client-2': 'Client Sophie', 'super-admin': 'Bruno Spencer' },
      lastMessageText: 'Question sur abonnement'
    }
  ];

  function getVisibleConversations(userId) {
    return conversations.filter(c => c.participantIds.includes(userId));
  }

  const client1Convos = getVisibleConversations('client-1');
  assert.equal(client1Convos.length, 1);
  assert.equal(client1Convos[0].id, 'conv-1');

  // Client 2 cannot see Client 1's messages
  const client2Convos = getVisibleConversations('client-2');
  assert.equal(client2Convos.length, 1);
  assert.equal(client2Convos[0].id, 'conv-2');

  // Random user sees 0
  const intruderConvos = getVisibleConversations('intruder-99');
  assert.equal(intruderConvos.length, 0);
});

// Test 3: Cameroon phone validation (+237)
test('Cameroon operator prefix detection', () => {
  function detectOperator(phone) {
    const clean = phone.replace(/[^0-9]/g, '');
    const num = clean.startsWith('237') ? clean.slice(3) : clean;
    if (num.length !== 9) return { valid: false };

    const p2 = num.slice(0, 2);
    if (['69', '655', '656', '657', '658', '659'].some(p => num.startsWith(p))) {
      return { valid: true, operator: 'Orange Cameroun', payment: 'Orange Money' };
    }
    if (['67', '68', '650', '651', '652', '653', '654'].some(p => num.startsWith(p))) {
      return { valid: true, operator: 'MTN Cameroun', payment: 'MTN Mobile Money' };
    }
    if (['66'].some(p => num.startsWith(p))) {
      return { valid: true, operator: 'Nexttel', payment: 'Nexttel Possa' };
    }
    return { valid: false };
  }

  // Super Admin number: +237 698393507 (Orange Cameroun)
  const superAdmin = detectOperator('+237 698393507');
  assert.equal(superAdmin.valid, true);
  assert.equal(superAdmin.operator, 'Orange Cameroun');
  assert.equal(superAdmin.payment, 'Orange Money');

  // MTN Number: 677 12 34 56
  const mtn = detectOperator('677123456');
  assert.equal(mtn.valid, true);
  assert.equal(mtn.operator, 'MTN Cameroun');
  assert.equal(mtn.payment, 'MTN Mobile Money');

  // Invalid length
  const invalid = detectOperator('12345');
  assert.equal(invalid.valid, false);
});

// Test 4: Financial aggregation by day, week, month, year, and custom date range X to Y
test('Revenue analytics: aggregation across day, week, month, year, and custom date range X to Y', () => {
  const sampleTransactions = [
    { id: 't1', amount: 25000, status: 'COMPLETED', paymentMethod: 'ORANGE_MONEY', createdAt: '2026-10-19T10:00:00Z' },
    { id: 't2', amount: 15000, status: 'COMPLETED', paymentMethod: 'MTN_MOMO', createdAt: '2026-10-18T14:00:00Z' },
    { id: 't3', amount: 50000, status: 'COMPLETED', paymentMethod: 'ORANGE_MONEY', createdAt: '2026-10-10T09:00:00Z' },
    { id: 't4', amount: 150000, status: 'COMPLETED', paymentMethod: 'MTN_MOMO', createdAt: '2026-09-15T08:00:00Z' },
    { id: 't5', amount: 200000, status: 'COMPLETED', paymentMethod: 'ORANGE_MONEY', createdAt: '2025-06-20T12:00:00Z' },
    { id: 't6', amount: 30000, status: 'PENDING', paymentMethod: 'MTN_MOMO', createdAt: '2026-10-19T11:00:00Z' } // Pending should not be counted
  ];

  function aggregateRevenue(txs, startDate, endDate) {
    const valid = txs.filter(t => t.status === 'COMPLETED');
    const filtered = valid.filter(t => {
      const d = t.createdAt.split('T')[0];
      return d >= startDate && d <= endDate;
    });

    const total = filtered.reduce((sum, t) => sum + t.amount, 0);
    const orangeTotal = filtered.filter(t => t.paymentMethod === 'ORANGE_MONEY').reduce((sum, t) => sum + t.amount, 0);
    const mtnTotal = filtered.filter(t => t.paymentMethod === 'MTN_MOMO').reduce((sum, t) => sum + t.amount, 0);

    return {
      count: filtered.length,
      total,
      orangeTotal,
      mtnTotal,
      avgTicket: filtered.length > 0 ? Math.round(total / filtered.length) : 0
    };
  }

  // 1. Single day (2026-10-19)
  const dayStats = aggregateRevenue(sampleTransactions, '2026-10-19', '2026-10-19');
  assert.equal(dayStats.count, 1);
  assert.equal(dayStats.total, 25000);
  assert.equal(dayStats.orangeTotal, 25000);

  // 2. Custom period from Date X (2026-10-10) to Date Y (2026-10-19)
  const customStats = aggregateRevenue(sampleTransactions, '2026-10-10', '2026-10-19');
  assert.equal(customStats.count, 3);
  assert.equal(customStats.total, 25000 + 15000 + 50000); // 90,000 XAF
  assert.equal(customStats.avgTicket, 30000);
  assert.equal(customStats.orangeTotal, 75000);
  assert.equal(customStats.mtnTotal, 15000);

  // 3. Year 2026 full range
  const year2026Stats = aggregateRevenue(sampleTransactions, '2026-01-01', '2026-12-31');
  assert.equal(year2026Stats.count, 4);
  assert.equal(year2026Stats.total, 240000); // 25k + 15k + 50k + 150k
});

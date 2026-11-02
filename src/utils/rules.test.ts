import test from 'node:test';
import assert from 'node:assert/strict';
import { checkSubscriptionGracePeriod, detectCameroonOperator } from './rules.ts';

test('detects MTN Cameroon prefix 67', () => {
  const result = detectCameroonOperator('677123456');
  assert.equal(result.valid, true);
  assert.equal(result.operator, 'MTN Cameroon');
  assert.equal(result.isMomoSupported, true);
});

test('detects Orange Cameroun prefix 69', () => {
  const result = detectCameroonOperator('+237699123456');
  assert.equal(result.valid, true);
  assert.equal(result.operator, 'Orange Cameroun');
  assert.equal(result.isMomoSupported, true);
});

test('detects invalid short phone number', () => {
  const result = detectCameroonOperator('12345');
  assert.equal(result.valid, false);
});

test('handles active subscription before expiry', () => {
  const now = 1700000000;
  const end = now + 86400 * 5; // 5 days left
  const res = checkSubscriptionGracePeriod(end, now);
  assert.equal(res.status, 'ACTIVE');
  assert.equal(res.daysRemaining, 5);
});

test('handles 7-day grace period status after expiry', () => {
  const now = 1700000000;
  const end = now - 86400 * 3; // Expired 3 days ago, inside 7-day grace
  const res = checkSubscriptionGracePeriod(end, now);
  assert.equal(res.status, 'GRACE_PERIOD');
  assert.equal(res.daysRemaining, 4); // 7 - 3 = 4 days grace left
});

test('handles fully expired subscription after grace period', () => {
  const now = 1700000000;
  const end = now - 86400 * 10; // Expired 10 days ago (past 7-day grace)
  const res = checkSubscriptionGracePeriod(end, now);
  assert.equal(res.status, 'EXPIRED');
  assert.equal(res.daysRemaining, 0);
});

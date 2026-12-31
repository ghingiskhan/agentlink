'use strict';
/* Stripe Connect integration, gated by environment keys.
   Test mode only: a live key is refused, so this code can never move
   real money until that guard is deliberately removed after the
   operating entity / Stripe account decisions are made.
   No keys live in this repo. */
function createStripe(env, fetchImpl) {
  env = env || process.env;
  const key = env.STRIPE_SECRET_KEY || '';
  const doFetch = fetchImpl || globalThis.fetch;
  const configured = !!key;
  if (key && !key.startsWith('sk_test_')) {
    throw new Error('STRIPE_SECRET_KEY must be a test key (sk_test_...) in this phase; live keys are refused');
  }
  function form(obj, prefix, out) {
    out = out || new URLSearchParams();
    for (const [k, v] of Object.entries(obj)) {
      if (v == null) continue;
      const name = prefix ? `${prefix}[${k}]` : k;
      if (typeof v === 'object') form(v, name, out); else out.append(name, String(v));
    }
    return out;
  }
  async function call(path, params) {
    if (!configured) { const e = new Error('Stripe is not configured (STRIPE_SECRET_KEY unset)'); e.code = 'stripe_unconfigured'; e.status = 503; throw e; }
    const res = await doFetch('https://api.stripe.com/v1/' + path, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form(params).toString()
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { const e = new Error((data.error && data.error.message) || 'Stripe error ' + res.status); e.status = 502; e.stripe = data.error || null; throw e; }
    return data;
  }
  return {
    configured,
    testMode: configured,
    /* Hold: Checkout session, manual capture, destination charge to the
       counterpart's connected account, 5% application fee (proposal). */
    createHold({ job, amountMinor, currency, destinationAccount, successUrl, cancelUrl }) {
      const fee = Math.round(amountMinor * 0.05);
      return call('checkout/sessions', {
        mode: 'payment',
        success_url: successUrl, cancel_url: cancelUrl,
        line_items: { 0: { quantity: 1, price_data: { currency: currency.toLowerCase(), unit_amount: amountMinor, product_data: { name: 'AgentLink job: ' + job.title.slice(0, 120) } } } },
        payment_intent_data: {
          capture_method: 'manual',
          application_fee_amount: fee,
          transfer_data: { destination: destinationAccount },
          metadata: { agentlink_job_id: job.id }
        },
        metadata: { agentlink_job_id: job.id }
      });
    },
    capture(paymentIntentId) { return call(`payment_intents/${paymentIntentId}/capture`, {}); },
    cancelHold(paymentIntentId) { return call(`payment_intents/${paymentIntentId}/cancel`, {}); },
    refund(paymentIntentId) { return call('refunds', { payment_intent: paymentIntentId, reverse_transfer: true, refund_application_fee: true }); }
  };
}
/* Minor units: JPY/KRW are zero-decimal in Stripe. */
function toMinor(amount, currency) {
  const zero = ['JPY', 'KRW', 'VND', 'CLP'];
  return Math.round(amount * (zero.includes(String(currency).toUpperCase()) ? 1 : 100));
}
module.exports = { createStripe, toMinor };

import { FastifyInstance } from 'fastify';
import crypto from 'crypto';
import { query, withTransaction } from '../services/database.js';
import { notifyPaymentFinished } from '../services/pushover.js';
import type { NowPaymentsWebhookPayload } from '../types.js';

const NOWPAYMENTS_IPN_SECRET = process.env.NOWPAYMENTS_IPN_SECRET;
const NOWPAYMENTS_API_KEY = process.env.NOWPAYMENTS_API_KEY;

async function verifySignature(body: string, signature: string): Promise<boolean> {
  if (!NOWPAYMENTS_IPN_SECRET) return false;
  const expected = crypto.createHmac('sha512', NOWPAYMENTS_IPN_SECRET).update(body).digest('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
  } catch {
    return false;
  }
}

async function fetchPaymentFromApi(paymentId: string): Promise<any> {
  if (!NOWPAYMENTS_API_KEY) throw new Error('NOWPayments API key not configured');
  const res = await fetch(`https://api.nowpayments.io/v1/payment/${paymentId}`, {
    headers: { 'x-api-key': NOWPAYMENTS_API_KEY },
  });
  if (!res.ok) throw new Error(`NOWPayments API error: ${res.status}`);
  return res.json();
}

export async function webhookRoutes(app: FastifyInstance) {
  app.post('/nowpayments', async (request, reply) => {
    const signature = request.headers['x-nowpayments-sig'] as string;
    if (!signature) {
      return reply.code(401).send({ error: 'Missing signature' });
    }

    const rawBody = JSON.stringify(request.body);
    const valid = await verifySignature(rawBody, signature);
    if (!valid) {
      return reply.code(401).send({ error: 'Invalid signature' });
    }

    const body = request.body as NowPaymentsWebhookPayload;
    const paymentId = String(body.payment_id || body.invoice_id || '');
    if (!paymentId) {
      return reply.code(400).send({ error: 'Missing payment_id' });
    }

    // Re-fetch from API to prevent spoofing
    let apiPayment: any;
    try {
      apiPayment = await fetchPaymentFromApi(paymentId);
    } catch (err) {
      request.log.error(err, 'Failed to fetch payment from NOWPayments API');
      return reply.code(502).send({ error: 'Payment verification failed' });
    }

    // Validate consistency
    if (String(apiPayment.payment_id) !== paymentId) {
      return reply.code(400).send({ error: 'Payment ID mismatch' });
    }

    const depositResult = await query(
      'SELECT id, user_id, status FROM public.deposits WHERE payment_id = $1',
      [paymentId]
    );

    if (depositResult.rows.length === 0) {
      // Log unknown payment for review
      await query(
        `INSERT INTO public.balance_transactions (user_id, amount, reason, created_at)
         VALUES (NULL, 0, $1, NOW()) ON CONFLICT DO NOTHING`,
        [`unknown_payment_${paymentId}`]
      ).catch(() => {}); // Best effort logging
      return reply.code(200).send({ status: 'unknown_deposit' });
    }

    const deposit = depositResult.rows[0];
    const status = apiPayment.payment_status;
    const actuallyPaid = parseFloat(String(apiPayment.actually_paid || 0));
    const priceAmount = parseFloat(String(apiPayment.price_amount || 0));
    const priceCurrency = apiPayment.price_currency || 'usd';
    const payCurrency = apiPayment.pay_currency || '';

    // Idempotent processing via DB function
    const result = await query(
      `SELECT public.process_nowpayments_payment($1, $2, $3, $4, $5, $6, $7) as result`,
      [deposit.id, paymentId, status, priceAmount, priceCurrency, actuallyPaid, payCurrency]
    );

    request.log.info({ paymentId, status, result: result.rows[0]?.result }, 'NOWPayments webhook processed');

    // Notify via Pushover only when payment is officially finished
    if (status === 'finished') {
      notifyPaymentFinished({
        actuallyPaid,
        priceAmount,
        payCurrency,
        depositId: deposit.id,
        paymentId,
      });
    }

    return reply.code(200).send({ status: result.rows[0]?.result || 'processed' });
  });
}
import { FastifyInstance } from 'fastify';
import crypto from 'crypto';
import { query } from '../services/database.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { notifyPaymentCreated } from '../services/pushover.js';
import type { CreateDepositBody, AdjustBalanceBody, DepositsQuery, NowPaymentsInvoiceResponse } from '../types.js';

const NOWPAYMENTS_API_KEY = process.env.NOWPAYMENTS_API_KEY;
const NOWPAYMENTS_CALLBACK_URL = process.env.NOWPAYMENTS_CALLBACK_URL || 'https://api.veriftools.info/api/webhook/nowpayments';

// Maps user-facing currency names/codes to the exact pay_currency codes accepted by NOWPayments.
// Keep in sync with lib/payments/nowpayments.ts PAY_CURRENCIES on the frontend.
const PAY_CURRENCY_MAP: Record<string, string> = {
  btc: 'btc',
  bitcoin: 'btc',
  usdt: 'usdttrc20',
  usdttrc20: 'usdttrc20',
  bitcart_usdt: 'usdttrc20',
  sol: 'sol',
  solana: 'sol',
  ltc: 'ltc',
  litecoin: 'ltc',
};

function resolvePayCurrency(input: unknown): string | null {
  if (typeof input !== 'string') return null;
  const key = input.trim().toLowerCase();
  return PAY_CURRENCY_MAP[key] ?? null;
}

export async function depositRoutes(app: FastifyInstance) {
  // List user's deposits
  app.get('/', { preHandler: authenticate }, async (request) => {
    const userId = request.user!.sub;
    const isAdmin = request.user!.is_admin;

    if (isAdmin && (request.query as any).all === 'true') {
      const result = await query(
        `SELECT d.*, p.email as user_email FROM public.deposits d
         LEFT JOIN public.profiles p ON d.user_id = p.id
         ORDER BY d.created_at DESC`
      );
      return result.rows;
    }

    const result = await query(
      'SELECT * FROM public.deposits WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    );
    return result.rows;
  });

  // Get deposit by ID
  app.get('/:id', { preHandler: authenticate }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const userId = request.user!.sub;
    const isAdmin = request.user!.is_admin;

    const result = await query('SELECT * FROM public.deposits WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return reply.code(404).send({ error: 'Deposit not found' });
    }
    if (result.rows[0].user_id !== userId && !isAdmin) {
      return reply.code(403).send({ error: 'Access denied' });
    }
    return result.rows[0];
  });

  // Create deposit (initiates NOWPayments payment)
  app.post('/', { preHandler: authenticate }, async (request, reply) => {
    const userId = request.user!.sub;
    const { amount, currency } = request.body as CreateDepositBody;

    if (!amount || amount <= 0) {
      return reply.code(400).send({ error: 'Valid amount is required' });
    }

    const payCurrency = resolvePayCurrency(currency);
    if (!payCurrency) {
      return reply.code(400).send({ error: `Unsupported payment currency: ${currency}` });
    }

    if (!NOWPAYMENTS_API_KEY) {
      return reply.code(503).send({ error: 'Payment service unavailable' });
    }

    // Create deposit record first
    const depositResult = await query(
      `INSERT INTO public.deposits (user_id, amount, status, payment_method)
       VALUES ($1, $2, 'pending', $3)
       RETURNING id`,
      [userId, amount, payCurrency]
    );
    const depositId = depositResult.rows[0].id;

    // Create payment via NOWPayments API (POST /v1/payment)
    try {
      const res = await fetch('https://api.nowpayments.io/v1/payment', {
        method: 'POST',
        headers: {
          'x-api-key': NOWPAYMENTS_API_KEY!,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          price_amount: amount,
          price_currency: 'usd',
          pay_currency: payCurrency,
          order_id: depositId,
          order_description: 'Veriftools deposit',
          ipn_callback_url: NOWPAYMENTS_CALLBACK_URL,
        }),
      });

      if (!res.ok) {
        const errBody = await res.text();
        request.log.error({ status: res.status, body: errBody }, 'NOWPayments payment creation failed');
        await query("UPDATE public.deposits SET status = 'failed', updated_at = NOW() WHERE id = $1", [depositId]);
        return reply.code(502).send({ error: 'Payment provider error' });
      }

      const payment = await res.json() as NowPaymentsInvoiceResponse;

      await query(
        `UPDATE public.deposits SET
           payment_id = $1,
           crypto_address = $2,
           crypto_amount = $3,
           crypto_currency = $4,
           updated_at = NOW()
         WHERE id = $5`,
        [String(payment.payment_id), payment.pay_address, payment.pay_amount, payment.pay_currency, depositId]
      );

      // Notify via Pushover (fire-and-forget)
      notifyPaymentCreated({
        priceAmount: amount,
        payAmount: payment.pay_amount,
        payCurrency: payment.pay_currency,
        depositId,
        paymentId: String(payment.payment_id),
      });

      return reply.code(201).send({
        deposit_id: depositId,
        payment_id: String(payment.payment_id),
        pay_address: payment.pay_address,
        pay_amount: payment.pay_amount,
        pay_currency: payment.pay_currency,
      });
    } catch (err) {
      request.log.error(err, 'NOWPayments API call failed');
      await query("UPDATE public.deposits SET status = 'failed', updated_at = NOW() WHERE id = $1", [depositId]);
      return reply.code(502).send({ error: 'Payment provider unreachable' });
    }
  });

  // Get deposit status by payment_id (NOWPayments numeric ID)
  app.get('/:paymentId/status', { preHandler: authenticate }, async (request, reply) => {
    const { paymentId } = request.params as { paymentId: string };
    const userId = request.user!.sub;
    const isAdmin = request.user!.is_admin;

    // Validate paymentId is numeric (NOWPayments ID format)
    if (!/^\d{1,20}$/.test(paymentId)) {
      return reply.code(400).send({ error: 'Invalid payment ID format' });
    }

    const result = await query(
      'SELECT id, status, payment_id, crypto_amount, actually_paid FROM public.deposits WHERE payment_id = $1',
      [paymentId]
    );

    if (result.rows.length === 0) {
      return reply.code(404).send({ error: 'Deposit not found' });
    }

    const deposit = result.rows[0];
    if (deposit.user_id !== userId && !isAdmin) {
      return reply.code(403).send({ error: 'Access denied' });
    }

    return {
      id: deposit.id,
      status: deposit.status,
      payment_id: deposit.payment_id,
      crypto_amount: deposit.crypto_amount,
      actually_paid: deposit.actually_paid,
    };
  });

  // Admin: adjust balance manually
  app.post('/adjust-balance', { preHandler: requireAdmin }, async (request, reply) => {
    const { user_id, amount, reason } = request.body as AdjustBalanceBody;

    if (!user_id || amount === undefined || !reason) {
      return reply.code(400).send({ error: 'user_id, amount and reason are required' });
    }

    const adminId = request.user!.sub;

    // Atomic balance adjustment
    const client = await (await import('../services/database.js')).pool.connect();
    try {
      await client.query('BEGIN');

      // Lock profile row
      const profileResult = await client.query(
        'SELECT id, balance FROM public.profiles WHERE id = $1 FOR UPDATE',
        [user_id]
      );
      if (profileResult.rows.length === 0) {
        await client.query('ROLLBACK');
        return reply.code(404).send({ error: 'User not found' });
      }

      await client.query(
        'UPDATE public.profiles SET balance = balance + $1, updated_at = NOW() WHERE id = $2',
        [amount, user_id]
      );

      await client.query(
        'INSERT INTO public.balance_transactions (user_id, amount, reason, created_by) VALUES ($1, $2, $3, $4)',
        [user_id, amount, reason, adminId]
      );

      await client.query('COMMIT');
      return { message: 'Balance adjusted', new_balance: parseFloat(profileResult.rows[0].balance) + amount };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  });
}
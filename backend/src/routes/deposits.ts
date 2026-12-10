import { FastifyInstance } from 'fastify';
import crypto from 'crypto';
import { query } from '../services/database.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import type { CreateDepositBody, AdjustBalanceBody, DepositsQuery, NowPaymentsInvoiceResponse } from '../types.js';

const NOWPAYMENTS_API_KEY = process.env.NOWPAYMENTS_API_KEY;
const NOWPAYMENTS_CALLBACK_URL = process.env.NOWPAYMENTS_CALLBACK_URL || 'https://api.veriftools.info/api/webhook/nowpayments';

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

    if (!NOWPAYMENTS_API_KEY) {
      return reply.code(503).send({ error: 'Payment service unavailable' });
    }

    // Create deposit record first
    const depositResult = await query(
      `INSERT INTO public.deposits (user_id, amount, status, payment_method, price_currency)
       VALUES ($1, $2, 'pending', 'nowpayments', $3)
       RETURNING id`,
      [userId, amount, currency || 'usd']
    );
    const depositId = depositResult.rows[0].id;

    // Create payment via NOWPayments API
    try {
      const res = await fetch('https://api.nowpayments.io/v1/invoice', {
        method: 'POST',
        headers: {
          'x-api-key': NOWPAYMENTS_API_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          price_amount: amount,
          price_currency: currency || 'usd',
          pay_currency: 'btc', // Default, can be made configurable
          order_id: depositId,
          ipn_callback_url: NOWPAYMENTS_CALLBACK_URL,
        }),
      });

      if (!res.ok) {
        const errBody = await res.text();
        request.log.error({ status: res.status, body: errBody }, 'NOWPayments invoice creation failed');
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
        [String(payment.invoice_id || payment.payment_id), payment.pay_address, payment.pay_amount, payment.pay_currency, depositId]
      );

      return reply.code(201).send({
        deposit_id: depositId,
        payment_id: String(payment.invoice_id || payment.payment_id),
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
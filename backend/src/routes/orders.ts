import { FastifyInstance } from 'fastify';
import { query } from '../services/database.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

export async function orderRoutes(app: FastifyInstance) {
  // List user's own orders
  app.get('/', { preHandler: authenticate }, async (request) => {
    const userId = request.user!.sub;
    const isAdmin = request.user!.is_admin;

    if (isAdmin && (request.query as any).all === 'true') {
      const result = await query(
        `SELECT o.*, p.email as user_email FROM public.orders o
         LEFT JOIN public.profiles p ON o.user_id = p.id
         ORDER BY o.created_at DESC`
      );
      return result.rows;
    }

    const result = await query(
      `SELECT * FROM public.orders WHERE user_id = $1 ORDER BY created_at DESC`,
      [userId]
    );
    return result.rows;
  });

  // Get order by ID
  app.get('/:id', { preHandler: authenticate }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const userId = request.user!.sub;
    const isAdmin = request.user!.is_admin;

    const result = await query('SELECT * FROM public.orders WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return reply.code(404).send({ error: 'Order not found' });
    }

    if (result.rows[0].user_id !== userId && !isAdmin) {
      return reply.code(403).send({ error: 'Access denied' });
    }

    return result.rows[0];
  });

  // Create order
  app.post('/', { preHandler: authenticate }, async (request, reply) => {
    const userId = request.user!.sub;
    const { generator_slug, amount, form_data } = request.body as {
      generator_slug: string;
      amount?: number;
      form_data?: any;
    };

    if (!generator_slug) {
      return reply.code(400).send({ error: 'generator_slug is required' });
    }

    // Verify generator exists and get price
    const genResult = await query(
      'SELECT price FROM public.generators WHERE slug = $1 AND is_active = TRUE',
      [generator_slug]
    );
    if (genResult.rows.length === 0) {
      return reply.code(404).send({ error: 'Generator not found or inactive' });
    }

    const orderAmount = amount ?? genResult.rows[0].price;

    const result = await query(
      `INSERT INTO public.orders (user_id, generator_slug, status, amount, form_data)
       VALUES ($1, $2, 'pending', $3, $4)
       RETURNING *`,
      [userId, generator_slug, orderAmount, form_data || {}]
    );

    return reply.code(201).send(result.rows[0]);
  });

  // Update order status (admin or owner for certain fields)
  app.put('/:id', { preHandler: authenticate }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const { status, result_url } = request.body as { status?: string; result_url?: string };
    const userId = request.user!.sub;
    const isAdmin = request.user!.is_admin;

    // Check ownership
    const existing = await query('SELECT user_id FROM public.orders WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return reply.code(404).send({ error: 'Order not found' });
    }
    if (existing.rows[0].user_id !== userId && !isAdmin) {
      return reply.code(403).send({ error: 'Access denied' });
    }

    const sets: string[] = [];
    const params: any[] = [];
    let idx = 1;

    if (status !== undefined) {
      sets.push(`status = $${idx++}`);
      params.push(status);
    }
    if (result_url !== undefined) {
      sets.push(`result_url = $${idx++}`);
      params.push(result_url);
    }

    if (sets.length === 0) {
      return reply.code(400).send({ error: 'No fields to update' });
    }

    sets.push(`updated_at = NOW()`);
    params.push(id);

    const result = await query(
      `UPDATE public.orders SET ${sets.join(', ')} WHERE id = $${idx} RETURNING *`,
      params
    );

    return result.rows[0];
  });
}
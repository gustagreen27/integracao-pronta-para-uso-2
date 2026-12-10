import { FastifyInstance } from 'fastify';
import { query } from '../services/database.js';
import { authenticate } from '../middleware/auth.js';

export async function cartRoutes(app: FastifyInstance) {
  // List user's cart items
  app.get('/', { preHandler: authenticate }, async (request) => {
    const userId = request.user!.sub;
    const result = await query(
      `SELECT id, user_id, item_slug, item_img, price, status, created_at
       FROM public.carts WHERE user_id = $1 ORDER BY created_at DESC`,
      [userId]
    );
    return result.rows;
  });

  // Add item to cart
  app.post('/', { preHandler: authenticate }, async (request, reply) => {
    const userId = request.user!.sub;
    const { item_slug, item_img, price } = request.body as {
      item_slug: string;
      item_img?: string;
      price?: number;
    };

    if (!item_slug) {
      return reply.code(400).send({ error: 'item_slug is required' });
    }

    // Check if already in cart with nopaid status
    const existing = await query(
      'SELECT id FROM public.carts WHERE user_id = $1 AND item_slug = $2 AND status = $3',
      [userId, item_slug, 'nopaid']
    );
    if (existing.rows.length > 0) {
      return reply.code(409).send({ error: 'Item already in cart' });
    }

    const result = await query(
      `INSERT INTO public.carts (user_id, item_slug, item_img, price, status)
       VALUES ($1, $2, $3, $4, 'nopaid') RETURNING *`,
      [userId, item_slug, item_img || null, price || 0]
    );
    return reply.code(201).send(result.rows[0]);
  });

  // Remove item from cart
  app.delete('/:id', { preHandler: authenticate }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const userId = request.user!.sub;

    const result = await query(
      'DELETE FROM public.carts WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, userId]
    );
    if (result.rows.length === 0) {
      return reply.code(404).send({ error: 'Cart item not found' });
    }
    return reply.code(204).send();
  });

  // Clear cart
  app.delete('/', { preHandler: authenticate }, async (request) => {
    const userId = request.user!.sub;
    await query('DELETE FROM public.carts WHERE user_id = $1 AND status = $2', [userId, 'nopaid']);
    return { message: 'Cart cleared' };
  });
}
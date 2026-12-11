import { FastifyInstance } from 'fastify';
import { query } from '../services/database.js';
import { requireAdmin } from '../middleware/auth.js';
import type { CreateFaqBody, UpdateFaqBody } from '../types.js';

export async function faqRoutes(app: FastifyInstance) {
  // List active FAQ items (public)
  app.get('/', async () => {
    const result = await query(
      `SELECT id, label, answer, href, sort_order, is_active, created_at, updated_at
       FROM public.faq_items
       WHERE is_active = TRUE
       ORDER BY sort_order ASC, created_at ASC`
    );
    return result.rows;
  });

  // Admin: list all FAQ items
  app.get('/admin/all', { preHandler: requireAdmin }, async () => {
    const result = await query(
      `SELECT * FROM public.faq_items ORDER BY sort_order ASC, created_at ASC`
    );
    return result.rows;
  });

  // Admin: create FAQ item
  app.post('/', { preHandler: requireAdmin }, async (request, reply) => {
    const { label, answer, href, sort_order, is_active } = request.body as CreateFaqBody;
    if (!label) {
      return reply.code(400).send({ error: 'Label is required' });
    }

    const result = await query(
      `INSERT INTO public.faq_items (label, answer, href, sort_order, is_active)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [label, answer || null, href || null, sort_order || 0, is_active !== false]
    );
    return reply.code(201).send(result.rows[0]);
  });

  // Admin: update FAQ item
  app.put('/:id', { preHandler: requireAdmin }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const updates = request.body as UpdateFaqBody;
    const allowedFields = ['label', 'answer', 'href', 'sort_order', 'is_active'];
    const sets: string[] = [];
    const params: any[] = [];
    let idx = 1;

    for (const field of allowedFields) {
      if (updates[field] !== undefined) {
        sets.push(`${field} = $${idx++}`);
        params.push(updates[field]);
      }
    }
    if (sets.length === 0) return reply.code(400).send({ error: 'No fields to update' });

    sets.push(`updated_at = NOW()`);
    params.push(id);

    const result = await query(
      `UPDATE public.faq_items SET ${sets.join(', ')} WHERE id = $${idx} RETURNING *`,
      params
    );
    if (result.rows.length === 0) return reply.code(404).send({ error: 'FAQ item not found' });
    return result.rows[0];
  });

  // Admin: delete FAQ item
  app.delete('/:id', { preHandler: requireAdmin }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const result = await query('DELETE FROM public.faq_items WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) return reply.code(404).send({ error: 'FAQ item not found' });
    return reply.code(204).send();
  });
}
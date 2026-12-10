import { FastifyInstance } from 'fastify';
import { query } from '../services/database.js';
import { requireAdmin } from '../middleware/auth.js';
import type { PaginationQuery, CreateNewsBody, UpdateNewsBody } from '../types.js';

export async function newsRoutes(app: FastifyInstance) {
  // List published news (public)
  app.get('/', async (request) => {
    const q = request.query as PaginationQuery;
    const page = parseInt(q.page || '1', 10);
    const limit = Math.min(parseInt(q.limit || '20', 10), 50);
    const offset = (page - 1) * limit;

    const result = await query(
      `SELECT id, slug, title, description, image_url, sort_order, published, created_at, updated_at
       FROM public.news
       WHERE published = TRUE
       ORDER BY sort_order ASC, created_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    return result.rows;
  });

  // Get news by slug (public if published)
  app.get('/:slug', async (request, reply) => {
    const { slug } = request.params as { slug: string };
    const result = await query(
      `SELECT * FROM public.news WHERE slug = $1 AND published = TRUE`,
      [slug]
    );
    if (result.rows.length === 0) {
      return reply.code(404).send({ error: 'News article not found' });
    }
    return result.rows[0];
  });

  // Admin: list all news including unpublished
  app.get('/admin/all', { preHandler: requireAdmin }, async () => {
    const result = await query(
      `SELECT * FROM public.news ORDER BY created_at DESC`
    );
    return result.rows;
  });

  // Admin: create news
  app.post('/', { preHandler: requireAdmin }, async (request, reply) => {
    const { slug, title, description, content, image_url, sort_order, published } = request.body as CreateNewsBody;
    if (!slug || !title) {
      return reply.code(400).send({ error: 'Slug and title are required' });
    }

    const existing = await query('SELECT id FROM public.news WHERE slug = $1', [slug]);
    if (existing.rows.length > 0) {
      return reply.code(409).send({ error: 'News with this slug already exists' });
    }

    const result = await query(
      `INSERT INTO public.news (slug, title, description, content, image_url, sort_order, published)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [slug, title, description || null, content || null, image_url || null, sort_order || 0, published || false]
    );
    return reply.code(201).send(result.rows[0]);
  });

  // Admin: update news
  app.put('/:id', { preHandler: requireAdmin }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const updates = request.body as UpdateNewsBody;
    const allowedFields = ['title', 'description', 'content', 'image_url', 'sort_order', 'published'];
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
      `UPDATE public.news SET ${sets.join(', ')} WHERE id = $${idx} RETURNING *`,
      params
    );
    if (result.rows.length === 0) return reply.code(404).send({ error: 'News not found' });
    return result.rows[0];
  });

  // Admin: delete news
  app.delete('/:id', { preHandler: requireAdmin }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const result = await query('DELETE FROM public.news WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) return reply.code(404).send({ error: 'News not found' });
    return reply.code(204).send();
  });
}
import { FastifyInstance } from 'fastify';
import { query } from '../services/database.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import type { CreateGeneratorBody, UpdateGeneratorBody } from '../types.js';

export async function generatorRoutes(app: FastifyInstance) {
  // List all active generators (public)
  app.get('/', async () => {
    const result = await query(
      `SELECT id, slug, name, description, price, category, country,
              template_config, is_active, sort_order, created_at, updated_at
       FROM public.generators
       WHERE is_active = TRUE
       ORDER BY sort_order ASC, name ASC`
    );
    return result.rows;
  });

  // Get generator by slug (public)
  app.get('/:slug', async (request, reply) => {
    const { slug } = request.params as { slug: string };
    const result = await query(
      `SELECT id, slug, name, description, price, category, country,
              template_config, is_active, sort_order, created_at, updated_at
       FROM public.generators
       WHERE slug = $1 AND is_active = TRUE`,
      [slug]
    );
    if (result.rows.length === 0) {
      return reply.code(404).send({ error: 'Generator not found' });
    }
    return result.rows[0];
  });

  // List all generators including inactive (admin)
  app.get('/admin/all', { preHandler: requireAdmin }, async () => {
    const result = await query(
      `SELECT id, slug, name, description, price, category, country,
              template_config, is_active, sort_order, created_at, updated_at
       FROM public.generators
       ORDER BY sort_order ASC, name ASC`
    );
    return result.rows;
  });

  // Create generator (admin)
  app.post('/', { preHandler: requireAdmin }, async (request, reply) => {
    const { slug, name, description, price, category, country, template_config, is_active, sort_order } =
      request.body as CreateGeneratorBody;

    if (!slug || !name) {
      return reply.code(400).send({ error: 'Slug and name are required' });
    }

    const existing = await query('SELECT id FROM public.generators WHERE slug = $1', [slug]);
    if (existing.rows.length > 0) {
      return reply.code(409).send({ error: 'Generator with this slug already exists' });
    }

    const result = await query(
      `INSERT INTO public.generators (slug, name, description, price, category, country, template_config, is_active, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [slug, name, description || null, price || 0, category || null, country || null, template_config || {}, is_active !== false, sort_order || 0]
    );
    return reply.code(201).send(result.rows[0]);
  });

  // Update generator (admin)
  app.put('/:id', { preHandler: requireAdmin }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const updates = request.body as UpdateGeneratorBody;

    const allowedFields = ['name', 'description', 'price', 'category', 'country', 'template_config', 'is_active', 'sort_order'];
    const sets: string[] = [];
    const params: any[] = [];
    let idx = 1;

    for (const field of allowedFields) {
      if (updates[field] !== undefined) {
        sets.push(`${field} = $${idx++}`);
        params.push(updates[field]);
      }
    }

    if (sets.length === 0) {
      return reply.code(400).send({ error: 'No fields to update' });
    }

    sets.push(`updated_at = NOW()`);
    params.push(id);

    const result = await query(
      `UPDATE public.generators SET ${sets.join(', ')} WHERE id = $${idx} RETURNING *`,
      params
    );

    if (result.rows.length === 0) {
      return reply.code(404).send({ error: 'Generator not found' });
    }
    return result.rows[0];
  });

  // Delete generator (admin)
  app.delete('/:id', { preHandler: requireAdmin }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const result = await query('DELETE FROM public.generators WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) {
      return reply.code(404).send({ error: 'Generator not found' });
    }
    return reply.code(204).send();
  });
}
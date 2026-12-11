import { FastifyInstance } from 'fastify';
import { query } from '../services/database.js';
import { requireAdmin } from '../middleware/auth.js';
import type { CreateMenuItemBody, UpdateMenuItemBody } from '../types.js';

export async function menuRoutes(app: FastifyInstance) {
  // Get active menu tree (public)
  app.get('/', async () => {
    const result = await query(
      `SELECT id, parent_id, name, icon, href, sort_order, is_leaf, slug, is_active, created_at, updated_at
       FROM public.menu_items
       WHERE is_active = TRUE
       ORDER BY sort_order ASC, name ASC`
    );
    return result.rows;
  });

  // Admin: get all menu items including inactive
  app.get('/admin/all', { preHandler: requireAdmin }, async () => {
    const result = await query(
      `SELECT * FROM public.menu_items ORDER BY sort_order ASC, name ASC`
    );
    return result.rows;
  });

  // Admin: create menu item
  app.post('/', { preHandler: requireAdmin }, async (request, reply) => {
    const { parent_id, name, icon, href, sort_order, is_leaf, slug, is_active } = request.body as CreateMenuItemBody;
    if (!name) {
      return reply.code(400).send({ error: 'Name is required' });
    }

    const result = await query(
      `INSERT INTO public.menu_items (parent_id, name, icon, href, sort_order, is_leaf, slug, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [parent_id || null, name, icon || null, href || null, sort_order || 0, is_leaf || false, slug || null, is_active !== false]
    );
    return reply.code(201).send(result.rows[0]);
  });

  // Admin: update menu item
  app.put('/:id', { preHandler: requireAdmin }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const updates = request.body as UpdateMenuItemBody;
    const allowedFields = ['parent_id', 'name', 'icon', 'href', 'sort_order', 'is_leaf', 'slug', 'is_active'];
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
      `UPDATE public.menu_items SET ${sets.join(', ')} WHERE id = $${idx} RETURNING *`,
      params
    );
    if (result.rows.length === 0) return reply.code(404).send({ error: 'Menu item not found' });
    return result.rows[0];
  });

  // Admin: delete menu item
  app.delete('/:id', { preHandler: requireAdmin }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const result = await query('DELETE FROM public.menu_items WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) return reply.code(404).send({ error: 'Menu item not found' });
    return reply.code(204).send();
  });
}
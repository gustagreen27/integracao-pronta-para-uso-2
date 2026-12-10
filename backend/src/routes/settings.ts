import { FastifyInstance } from 'fastify';
import { query } from '../services/database.js';
import { requireAdmin } from '../middleware/auth.js';
import type { UpdateSettingBody } from '../types.js';

export async function settingsRoutes(app: FastifyInstance) {
  // Get all public settings
  app.get('/', async () => {
    const result = await query(
      `SELECT key, value, updated_at FROM public.site_settings ORDER BY key ASC`
    );
    return result.rows;
  });

  // Get single setting by key
  app.get('/:key', async (request, reply) => {
    const { key } = request.params as { key: string };
    const result = await query(
      'SELECT key, value, updated_at FROM public.site_settings WHERE key = $1',
      [key]
    );
    if (result.rows.length === 0) {
      return reply.code(404).send({ error: 'Setting not found' });
    }
    return result.rows[0];
  });

  // Admin: get all settings including legacy table
  app.get('/admin/all', { preHandler: requireAdmin }, async () => {
    const siteSettings = await query('SELECT * FROM public.site_settings ORDER BY key');
    const legacySettings = await query('SELECT * FROM public.settings ORDER BY key');
    return { site_settings: siteSettings.rows, settings: legacySettings.rows };
  });

  // Admin: upsert setting
  app.put('/:key', { preHandler: requireAdmin }, async (request, reply) => {
    const { key } = request.params as { key: string };
    const { value } = request.body as UpdateSettingBody;

    if (value === undefined) {
      return reply.code(400).send({ error: 'Value is required' });
    }

    const result = await query(
      `INSERT INTO public.site_settings (key, value, updated_at)
       VALUES ($1, $2, NOW())
       ON CONFLICT (key) DO UPDATE SET value = $2, updated_at = NOW()
       RETURNING *`,
      [key, value]
    );
    return result.rows[0];
  });

  // Admin: delete setting
  app.delete('/:key', { preHandler: requireAdmin }, async (request, reply) => {
    const { key } = request.params as { key: string };
    const result = await query(
      'DELETE FROM public.site_settings WHERE key = $1 RETURNING key',
      [key]
    );
    if (result.rows.length === 0) {
      return reply.code(404).send({ error: 'Setting not found' });
    }
    return reply.code(204).send();
  });
}
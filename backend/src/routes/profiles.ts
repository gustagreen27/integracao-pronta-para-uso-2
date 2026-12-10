import { FastifyInstance } from 'fastify';
import { query } from '../services/database.js';
import { authenticate, getUserProfile } from '../middleware/auth.js';

export async function profileRoutes(app: FastifyInstance) {
  // Get profile by ID (admin or self)
  app.get('/:id', { preHandler: authenticate }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const userId = request.user!.sub;
    const isAdmin = request.user!.is_admin;

    if (userId !== id && !isAdmin) {
      return reply.code(403).send({ error: 'Access denied' });
    }

    const profile = await getUserProfile(id);
    if (!profile) {
      return reply.code(404).send({ error: 'Profile not found' });
    }
    return profile;
  });

  // Update profile by ID (admin only, except self)
  app.put('/:id', { preHandler: authenticate }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const userId = request.user!.sub;
    const isAdmin = request.user!.is_admin;

    if (userId !== id && !isAdmin) {
      return reply.code(403).send({ error: 'Access denied' });
    }

    const { full_name, avatar_url, is_blocked } = request.body as {
      full_name?: string;
      avatar_url?: string;
      is_blocked?: boolean;
    };

    // Only admin can set is_blocked
    if (is_blocked !== undefined && !isAdmin) {
      return reply.code(403).send({ error: 'Admin access required to block users' });
    }

    const sets: string[] = [];
    const params: any[] = [];
    let idx = 1;

    if (full_name !== undefined) {
      sets.push(`full_name = $${idx++}`);
      params.push(full_name);
    }
    if (avatar_url !== undefined) {
      sets.push(`avatar_url = $${idx++}`);
      params.push(avatar_url);
    }
    if (is_blocked !== undefined && isAdmin) {
      sets.push(`is_blocked = $${idx++}`);
      params.push(is_blocked);
    }

    if (sets.length === 0) {
      return reply.code(400).send({ error: 'No fields to update' });
    }

    sets.push(`updated_at = NOW()`);
    params.push(id);

    await query(
      `UPDATE public.profiles SET ${sets.join(', ')} WHERE id = $${idx}`,
      params
    );

    const profile = await getUserProfile(id);
    return profile;
  });

  // List profiles (admin only)
  app.get('/', { preHandler: authenticate }, async (request, reply) => {
    if (!request.user!.is_admin) {
      return reply.code(403).send({ error: 'Admin access required' });
    }

    const page = parseInt((request.query as any).page || '1', 10);
    const limit = Math.min(parseInt((request.query as any).limit || '50', 10), 100);
    const offset = (page - 1) * limit;

    const result = await query(
      `SELECT p.id, p.email, p.full_name, p.avatar_url, p.is_admin, p.balance,
              p.referral_code, p.referred_by, p.is_blocked, p.created_at, p.updated_at
       FROM public.profiles p
       ORDER BY p.created_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    const countResult = await query('SELECT COUNT(*) as total FROM public.profiles');
    const total = parseInt(countResult.rows[0].total, 10);

    return { data: result.rows, total, page, limit };
  });
}
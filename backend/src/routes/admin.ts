import { FastifyInstance } from 'fastify';
import { query } from '../services/database.js';
import { requireAdmin } from '../middleware/auth.js';
import type { AdminUsersQuery, BlockUserBody, SetAdminBody } from '../types.js';

export async function adminRoutes(app: FastifyInstance) {
  // Dashboard stats
  app.get('/stats', { preHandler: requireAdmin }, async () => {
    const users = await query('SELECT COUNT(*) as total FROM public.profiles');
    const deposits = await query("SELECT COUNT(*) as total, COALESCE(SUM(amount), 0) as total_amount FROM public.deposits WHERE status = 'completed'");
    const orders = await query('SELECT COUNT(*) as total FROM public.orders');
    const balance = await query('SELECT COALESCE(SUM(balance), 0) as total FROM public.profiles');

    return {
      users: parseInt(users.rows[0].total, 10),
      completed_deposits: parseInt(deposits.rows[0].total, 10),
      total_deposited: parseFloat(deposits.rows[0].total_amount),
      orders: parseInt(orders.rows[0].total, 10),
      total_balance: parseFloat(balance.rows[0].total),
    };
  });

  // List all users with pagination
  app.get('/users', { preHandler: requireAdmin }, async (request) => {
    const q = request.query as AdminUsersQuery;
    const page = parseInt(q.page || '1', 10);
    const limit = Math.min(parseInt(q.limit || '50', 10), 100);
    const offset = (page - 1) * limit;
    const search = q.search || '';

    let whereClause = '';
    const params: any[] = [];
    if (search) {
      whereClause = 'WHERE p.email ILIKE $1 OR p.full_name ILIKE $1';
      params.push(`%${search}%`);
    }

    const result = await query(
      `SELECT p.id, p.email, p.full_name, p.is_admin, p.balance, p.is_blocked, p.created_at
       FROM public.profiles p ${whereClause}
       ORDER BY p.created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, offset]
    );

    const countResult = await query(
      `SELECT COUNT(*) as total FROM public.profiles p ${whereClause}`,
      params
    );

    return {
      data: result.rows,
      total: parseInt(countResult.rows[0].total, 10),
      page,
      limit,
    };
  });

  // Block/unblock user
  app.put('/users/:id/block', { preHandler: requireAdmin }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const { is_blocked } = request.body as BlockUserBody;

    const result = await query(
      'UPDATE public.profiles SET is_blocked = $1, updated_at = NOW() WHERE id = $2 RETURNING id, email, is_blocked',
      [is_blocked, id]
    );

    if (result.rows.length === 0) {
      return reply.code(404).send({ error: 'User not found' });
    }
    return result.rows[0];
  });

  // Set admin status
  app.put('/users/:id/admin', { preHandler: requireAdmin }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const { is_admin } = request.body as SetAdminBody;

    const result = await query(
      'UPDATE public.profiles SET is_admin = $1, updated_at = NOW() WHERE id = $2 RETURNING id, email, is_admin',
      [is_admin, id]
    );

    if (result.rows.length === 0) {
      return reply.code(404).send({ error: 'User not found' });
    }
    return result.rows[0];
  });
}
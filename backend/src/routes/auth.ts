import { FastifyInstance } from 'fastify';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { query, withTransaction } from '../services/database.js';
import { authenticate, signToken, getUserProfile, JwtPayload } from '../middleware/auth.js';

export async function authRoutes(app: FastifyInstance) {
  // Register
  app.post('/register', async (request, reply) => {
    const { email, password, full_name } = request.body as {
      email: string;
      password: string;
      full_name?: string;
    };

    if (!email || !password) {
      return reply.code(400).send({ error: 'Email and password are required' });
    }

    if (password.length < 6) {
      return reply.code(400).send({ error: 'Password must be at least 6 characters' });
    }

    const existing = await query('SELECT id FROM public.users WHERE email = $1', [email.toLowerCase()]);
    if (existing.rows.length > 0) {
      return reply.code(409).send({ error: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const userId = crypto.randomUUID();

    await withTransaction(async (client) => {
      await client.query(
        `INSERT INTO public.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at)
         VALUES ($1, $2, $3, NOW(), NOW(), NOW())`,
        [userId, email.toLowerCase(), hashedPassword]
      );

      await client.query(
        `INSERT INTO public.profiles (id, email, full_name, is_admin, balance, created_at, updated_at)
         VALUES ($1, $2, $3, FALSE, 0, NOW(), NOW())`,
        [userId, email.toLowerCase(), full_name || null]
      );
    });

    const token = signToken({ sub: userId, email: email.toLowerCase(), is_admin: false });
    return reply.code(201).send({ access_token: token, user: { id: userId, email: email.toLowerCase() } });
  });

  // Login
  app.post('/login', async (request, reply) => {
    const { email, password } = request.body as { email: string; password: string };

    if (!email || !password) {
      return reply.code(400).send({ error: 'Email and password are required' });
    }

    const result = await query(
      'SELECT u.id, u.email, u.encrypted_password, p.is_admin, p.is_blocked FROM public.users u JOIN public.profiles p ON u.id = p.id WHERE u.email = $1',
      [email.toLowerCase()]
    );

    if (result.rows.length === 0) {
      return reply.code(401).send({ error: 'Invalid credentials' });
    }

    const user = result.rows[0];
    if (user.is_blocked) {
      return reply.code(403).send({ error: 'Account is blocked' });
    }

    const valid = await bcrypt.compare(password, user.encrypted_password);
    if (!valid) {
      return reply.code(401).send({ error: 'Invalid credentials' });
    }

    await query('UPDATE public.users SET last_sign_in_at = NOW() WHERE id = $1', [user.id]);

    const token = signToken({ sub: user.id, email: user.email, is_admin: user.is_admin });
    return { access_token: token, user: { id: user.id, email: user.email, is_admin: user.is_admin } };
  });

  // Get current user profile
  app.get('/me', { preHandler: authenticate }, async (request, reply) => {
    const profile = await getUserProfile(request.user!.sub);
    if (!profile) {
      return reply.code(404).send({ error: 'Profile not found' });
    }
    return profile;
  });

  // Update profile
  app.put('/me', { preHandler: authenticate }, async (request, reply) => {
    const { full_name, avatar_url } = request.body as { full_name?: string; avatar_url?: string };
    const userId = request.user!.sub;

    await query(
      'UPDATE public.profiles SET full_name = COALESCE($1, full_name), avatar_url = COALESCE($2, avatar_url), updated_at = NOW() WHERE id = $3',
      [full_name, avatar_url, userId]
    );

    const profile = await getUserProfile(userId);
    return profile;
  });

  // Change password
  app.post('/change-password', { preHandler: authenticate }, async (request, reply) => {
    const { current_password, new_password } = request.body as {
      current_password: string;
      new_password: string;
    };

    if (!current_password || !new_password) {
      return reply.code(400).send({ error: 'Current and new passwords are required' });
    }

    if (new_password.length < 6) {
      return reply.code(400).send({ error: 'New password must be at least 6 characters' });
    }

    const result = await query('SELECT encrypted_password FROM public.users WHERE id = $1', [request.user!.sub]);
    if (result.rows.length === 0) {
      return reply.code(404).send({ error: 'User not found' });
    }

    const valid = await bcrypt.compare(current_password, result.rows[0].encrypted_password);
    if (!valid) {
      return reply.code(401).send({ error: 'Current password is incorrect' });
    }

    const hashedPassword = await bcrypt.hash(new_password, 12);
    await query('UPDATE public.users SET encrypted_password = $1, updated_at = NOW() WHERE id = $2', [
      hashedPassword,
      request.user!.sub,
    ]);

    return { message: 'Password updated successfully' };
  });

  // Forgot password (generates reset token)
  app.post('/forgot-password', async (request, reply) => {
    const { email } = request.body as { email: string };
    if (!email) {
      return reply.code(400).send({ error: 'Email is required' });
    }

    // Always return success to prevent email enumeration
    const result = await query('SELECT id FROM public.users WHERE email = $1', [email.toLowerCase()]);
    if (result.rows.length > 0) {
      const resetToken = crypto.randomBytes(32).toString('hex');
      const expiresAt = new Date(Date.now() + 3600000); // 1 hour

      await query(
        'UPDATE public.users SET recovery_token = $1, recovery_sent_at = NOW(), updated_at = NOW() WHERE id = $2',
        [resetToken, result.rows[0].id]
      );

      // TODO: Send email with reset link containing the token
      // For now, log it (in production, this would be sent via email service)
      request.log.info({ userId: result.rows[0].id }, 'Password reset token generated');
    }

    return { message: 'If an account exists, a reset link has been sent' };
  });

  // Reset password with token
  app.post('/reset-password', async (request, reply) => {
    const { token, new_password } = request.body as { token: string; new_password: string };

    if (!token || !new_password) {
      return reply.code(400).send({ error: 'Token and new password are required' });
    }

    if (new_password.length < 6) {
      return reply.code(400).send({ error: 'Password must be at least 6 characters' });
    }

    const result = await query(
      'SELECT id FROM public.users WHERE recovery_token = $1 AND recovery_sent_at > NOW() - INTERVAL \'1 hour\'',
      [token]
    );

    if (result.rows.length === 0) {
      return reply.code(400).send({ error: 'Invalid or expired reset token' });
    }

    const hashedPassword = await bcrypt.hash(new_password, 12);
    await query(
      'UPDATE public.users SET encrypted_password = $1, recovery_token = NULL, recovery_sent_at = NULL, updated_at = NOW() WHERE id = $2',
      [hashedPassword, result.rows[0].id]
    );

    return { message: 'Password reset successfully' };
  });
}
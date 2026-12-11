import { FastifyInstance } from 'fastify';
import { query } from '../services/database.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import type { BlogPostsQuery, CreateBlogPostBody, UpdateBlogPostBody } from '../types.js';

export async function blogRoutes(app: FastifyInstance) {
  // List published posts (public)
  app.get('/posts', async (request) => {
    const q = request.query as BlogPostsQuery;
    const page = parseInt(q.page || '1', 10);
    const limit = Math.min(parseInt(q.limit || '20', 10), 50);
    const offset = (page - 1) * limit;
    const categorySlug = q.category;

    let whereClause = 'WHERE bp.published = TRUE';
    const params: any[] = [];

    if (categorySlug) {
      whereClause += ' AND bc.slug = $1';
      params.push(categorySlug);
    }

    const result = await query(
      `SELECT bp.id, bp.slug, bp.title, bp.excerpt, bp.cover_image, bp.author_name,
              bp.author_avatar, bp.read_time, bp.views, bp.published_at, bp.created_at,
              bc.name as category_name, bc.slug as category_slug
       FROM public.blog_posts bp
       LEFT JOIN public.blog_categories bc ON bp.category_id = bc.id
       ${whereClause}
       ORDER BY bp.published_at DESC NULLS LAST
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, offset]
    );

    return result.rows;
  });

  // Get post by slug (public if published)
  app.get('/posts/:slug', async (request, reply) => {
    const { slug } = request.params as { slug: string };
    const result = await query(
      `SELECT bp.*, bc.name as category_name, bc.slug as category_slug
       FROM public.blog_posts bp
       LEFT JOIN public.blog_categories bc ON bp.category_id = bc.id
       WHERE bp.slug = $1 AND bp.published = TRUE`,
      [slug]
    );
    if (result.rows.length === 0) {
      return reply.code(404).send({ error: 'Post not found' });
    }

    // Increment views
    await query('UPDATE public.blog_posts SET views = views + 1 WHERE id = $1', [result.rows[0].id]);

    // Get tags
    const tags = await query(
      `SELECT bt.id, bt.name, bt.slug FROM public.blog_tags bt
       JOIN public.blog_post_tags bpt ON bt.id = bpt.tag_id
       WHERE bpt.post_id = $1`,
      [result.rows[0].id]
    );

    return { ...result.rows[0], tags: tags.rows };
  });

  // List categories (public)
  app.get('/categories', async () => {
    const result = await query(
      'SELECT id, name, slug, description, sort_order FROM public.blog_categories ORDER BY sort_order ASC, name ASC'
    );
    return result.rows;
  });

  // Admin: list all posts including drafts
  app.get('/admin/posts', { preHandler: requireAdmin }, async (request) => {
    const q = request.query as BlogPostsQuery;
    const page = parseInt(q.page || '1', 10);
    const limit = Math.min(parseInt(q.limit || '50', 10), 100);
    const offset = (page - 1) * limit;

    const result = await query(
      `SELECT bp.id, bp.slug, bp.title, bp.published, bp.featured, bp.views,
              bp.published_at, bp.created_at, bp.updated_at,
              bc.name as category_name
       FROM public.blog_posts bp
       LEFT JOIN public.blog_categories bc ON bp.category_id = bc.id
       ORDER BY bp.created_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    const countResult = await query('SELECT COUNT(*) as total FROM public.blog_posts');
    return { data: result.rows, total: parseInt(countResult.rows[0].total, 10), page, limit };
  });

  // Admin: create post
  app.post('/admin/posts', { preHandler: requireAdmin }, async (request, reply) => {
    const { slug, title, excerpt, content, cover_image, category_id, published, featured, meta_title, meta_description, read_time, tags } = request.body as CreateBlogPostBody;

    if (!slug || !title) {
      return reply.code(400).send({ error: 'Slug and title are required' });
    }

    const existing = await query('SELECT id FROM public.blog_posts WHERE slug = $1', [slug]);
    if (existing.rows.length > 0) {
      return reply.code(409).send({ error: 'Post with this slug already exists' });
    }

    const result = await query(
      `INSERT INTO public.blog_posts (slug, title, excerpt, content, cover_image, category_id, published, featured, meta_title, meta_description, read_time, published_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, CASE WHEN $7 THEN NOW() ELSE NULL END)
       RETURNING *`,
      [slug, title, excerpt || null, content || null, cover_image || null, category_id || null, published || false, featured || false, meta_title || null, meta_description || null, read_time || 5]
    );

    // Add tags
    if (tags && Array.isArray(tags)) {
      for (const tagId of tags) {
        await query('INSERT INTO public.blog_post_tags (post_id, tag_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [result.rows[0].id, tagId]);
      }
    }

    return reply.code(201).send(result.rows[0]);
  });

  // Admin: update post
  app.put('/admin/posts/:id', { preHandler: requireAdmin }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const updates = request.body as UpdateBlogPostBody;

    const allowedFields = ['title', 'excerpt', 'content', 'cover_image', 'category_id', 'published', 'featured', 'meta_title', 'meta_description', 'read_time'];
    const sets: string[] = [];
    const params: any[] = [];
    let idx = 1;

    for (const field of allowedFields) {
      if (updates[field] !== undefined) {
        sets.push(`${field} = $${idx++}`);
        params.push(updates[field]);
      }
    }

    // Handle published_at
    if (updates.published === true) {
      sets.push(`published_at = COALESCE(published_at, NOW())`);
    } else if (updates.published === false) {
      sets.push(`published_at = NULL`);
    }

    if (sets.length === 0) {
      return reply.code(400).send({ error: 'No fields to update' });
    }

    sets.push(`updated_at = NOW()`);
    params.push(id);

    const result = await query(
      `UPDATE public.blog_posts SET ${sets.join(', ')} WHERE id = $${idx} RETURNING *`,
      params
    );

    if (result.rows.length === 0) {
      return reply.code(404).send({ error: 'Post not found' });
    }

    // Update tags if provided
    if (updates.tags && Array.isArray(updates.tags)) {
      await query('DELETE FROM public.blog_post_tags WHERE post_id = $1', [id]);
      for (const tagId of updates.tags) {
        await query('INSERT INTO public.blog_post_tags (post_id, tag_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [id, tagId]);
      }
    }

    return result.rows[0];
  });

  // Admin: delete post
  app.delete('/admin/posts/:id', { preHandler: requireAdmin }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const result = await query('DELETE FROM public.blog_posts WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) {
      return reply.code(404).send({ error: 'Post not found' });
    }
    return reply.code(204).send();
  });
}
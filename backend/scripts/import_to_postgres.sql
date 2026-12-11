-- =============================================
-- Veriftools Data Import Script
-- Run against PostgreSQL 17 AFTER running 001_initial_schema.sql
-- Input: JSON data exported from Supabase Cloud via export_supabase_data.sql
-- Usage: psql -U veriftools -d veriftools -f import_to_postgres.sql
-- =============================================

-- IMPORTANT: This script expects JSON files in /tmp/migration/
-- Copy exported JSON files there before running:
--   mkdir -p /tmp/migration
--   cp users.json profiles.json deposits.json ... /tmp/migration/

BEGIN;

-- =============================================
-- 1. Import Users (must be first - other tables reference users.id)
-- =============================================
DO $$
DECLARE
  v_data JSONB;
  v_row JSONB;
BEGIN
  -- Read JSON file (adjust path as needed)
  SELECT pg_read_file('/tmp/migration/users.json')::JSONB INTO v_data;

  IF v_data IS NULL OR jsonb_array_length(v_data) = 0 THEN
    RAISE NOTICE 'No users data found, skipping';
    RETURN;
  END IF;

  FOR v_row IN SELECT * FROM jsonb_array_elements(v_data) LOOP
    INSERT INTO public.users (
      id, email, encrypted_password, email_confirmed_at,
      raw_user_meta_data, created_at, updated_at, last_sign_in_at
    ) VALUES (
      (v_row->>'id')::UUID,
      v_row->>'email',
      v_row->>'encrypted_password',
      (v_row->>'email_confirmed_at')::TIMESTAMPTZ,
      COALESCE((v_row->>'raw_user_meta_data')::JSONB, '{}'),
      COALESCE((v_row->>'created_at')::TIMESTAMPTZ, NOW()),
      COALESCE((v_row->>'updated_at')::TIMESTAMPTZ, NOW()),
      (v_row->>'last_sign_in_at')::TIMESTAMPTZ
    ) ON CONFLICT (id) DO UPDATE SET
      email = EXCLUDED.email,
      encrypted_password = EXCLUDED.encrypted_password,
      email_confirmed_at = EXCLUDED.email_confirmed_at,
      raw_user_meta_data = EXCLUDED.raw_user_meta_data,
      updated_at = EXCLUDED.updated_at,
      last_sign_in_at = EXCLUDED.last_sign_in_at;
  END LOOP;

  RAISE NOTICE 'Users imported: % rows', jsonb_array_length(v_data);
END $$;

-- =============================================
-- 2. Import Profiles
-- =============================================
DO $$
DECLARE
  v_data JSONB;
  v_row JSONB;
BEGIN
  SELECT pg_read_file('/tmp/migration/profiles.json')::JSONB INTO v_data;

  IF v_data IS NULL OR jsonb_array_length(v_data) = 0 THEN
    RAISE NOTICE 'No profiles data found, skipping';
    RETURN;
  END IF;

  FOR v_row IN SELECT * FROM jsonb_array_elements(v_data) LOOP
    INSERT INTO public.profiles (
      id, email, full_name, avatar_url, is_admin, balance,
      referral_code, referred_by, created_at, updated_at, is_blocked
    ) VALUES (
      (v_row->>'id')::UUID,
      v_row->>'email',
      v_row->>'full_name',
      v_row->>'avatar_url',
      COALESCE((v_row->>'is_admin')::BOOLEAN, FALSE),
      COALESCE((v_row->>'balance')::NUMERIC, 0),
      v_row->>'referral_code',
      (v_row->>'referred_by')::UUID,
      COALESCE((v_row->>'created_at')::TIMESTAMPTZ, NOW()),
      COALESCE((v_row->>'updated_at')::TIMESTAMPTZ, NOW()),
      COALESCE((v_row->>'is_blocked')::BOOLEAN, FALSE)
    ) ON CONFLICT (id) DO UPDATE SET
      email = EXCLUDED.email,
      full_name = EXCLUDED.full_name,
      avatar_url = EXCLUDED.avatar_url,
      is_admin = EXCLUDED.is_admin,
      balance = EXCLUDED.balance,
      referral_code = EXCLUDED.referral_code,
      referred_by = EXCLUDED.referred_by,
      updated_at = EXCLUDED.updated_at,
      is_blocked = EXCLUDED.is_blocked;
  END LOOP;

  RAISE NOTICE 'Profiles imported: % rows', jsonb_array_length(v_data);
END $$;

-- =============================================
-- 3. Import Deposits
-- =============================================
DO $$
DECLARE
  v_data JSONB;
  v_row JSONB;
BEGIN
  SELECT pg_read_file('/tmp/migration/deposits.json')::JSONB INTO v_data;

  IF v_data IS NULL OR jsonb_array_length(v_data) = 0 THEN
    RAISE NOTICE 'No deposits data found, skipping';
    RETURN;
  END IF;

  FOR v_row IN SELECT * FROM jsonb_array_elements(v_data) LOOP
    INSERT INTO public.deposits (
      id, user_id, amount, status, payment_method,
      crypto_amount, crypto_currency, crypto_address,
      payment_id, actually_paid, created_at, updated_at
    ) VALUES (
      (v_row->>'id')::UUID,
      (v_row->>'user_id')::UUID,
      COALESCE((v_row->>'amount')::NUMERIC, 0),
      COALESCE(v_row->>'status', 'pending'),
      v_row->>'payment_method',
      (v_row->>'crypto_amount')::NUMERIC,
      v_row->>'crypto_currency',
      v_row->>'crypto_address',
      v_row->>'payment_id',
      (v_row->>'actually_paid')::NUMERIC,
      COALESCE((v_row->>'created_at')::TIMESTAMPTZ, NOW()),
      COALESCE((v_row->>'updated_at')::TIMESTAMPTZ, NOW())
    ) ON CONFLICT (id) DO UPDATE SET
      amount = EXCLUDED.amount,
      status = EXCLUDED.status,
      payment_method = EXCLUDED.payment_method,
      crypto_amount = EXCLUDED.crypto_amount,
      crypto_currency = EXCLUDED.crypto_currency,
      crypto_address = EXCLUDED.crypto_address,
      payment_id = EXCLUDED.payment_id,
      actually_paid = EXCLUDED.actually_paid,
      updated_at = EXCLUDED.updated_at;
  END LOOP;

  RAISE NOTICE 'Deposits imported: % rows', jsonb_array_length(v_data);
END $$;

-- =============================================
-- 4. Import Balance Transactions
-- =============================================
DO $$
DECLARE
  v_data JSONB;
  v_row JSONB;
BEGIN
  SELECT pg_read_file('/tmp/migration/balance_transactions.json')::JSONB INTO v_data;

  IF v_data IS NULL OR jsonb_array_length(v_data) = 0 THEN
    RAISE NOTICE 'No balance transactions data found, skipping';
    RETURN;
  END IF;

  FOR v_row IN SELECT * FROM jsonb_array_elements(v_data) LOOP
    INSERT INTO public.balance_transactions (
      id, user_id, amount, reason, created_by, created_at
    ) VALUES (
      (v_row->>'id')::UUID,
      (v_row->>'user_id')::UUID,
      (v_row->>'amount')::NUMERIC,
      v_row->>'reason',
      (v_row->>'created_by')::UUID,
      COALESCE((v_row->>'created_at')::TIMESTAMPTZ, NOW())
    ) ON CONFLICT (id) DO NOTHING;
  END LOOP;

  RAISE NOTICE 'Balance transactions imported: % rows', jsonb_array_length(v_data);
END $$;

-- =============================================
-- 5. Import Orders
-- =============================================
DO $$
DECLARE
  v_data JSONB;
  v_row JSONB;
BEGIN
  SELECT pg_read_file('/tmp/migration/orders.json')::JSONB INTO v_data;

  IF v_data IS NULL OR jsonb_array_length(v_data) = 0 THEN
    RAISE NOTICE 'No orders data found, skipping';
    RETURN;
  END IF;

  FOR v_row IN SELECT * FROM jsonb_array_elements(v_data) LOOP
    INSERT INTO public.orders (
      id, user_id, generator_slug, status, amount,
      form_data, result_url, created_at, updated_at
    ) VALUES (
      (v_row->>'id')::UUID,
      (v_row->>'user_id')::UUID,
      v_row->>'generator_slug',
      COALESCE(v_row->>'status', 'pending'),
      COALESCE((v_row->>'amount')::NUMERIC, 0),
      COALESCE((v_row->>'form_data')::JSONB, '{}'),
      v_row->>'result_url',
      COALESCE((v_row->>'created_at')::TIMESTAMPTZ, NOW()),
      COALESCE((v_row->>'updated_at')::TIMESTAMPTZ, NOW())
    ) ON CONFLICT (id) DO UPDATE SET
      status = EXCLUDED.status,
      amount = EXCLUDED.amount,
      form_data = EXCLUDED.form_data,
      result_url = EXCLUDED.result_url,
      updated_at = EXCLUDED.updated_at;
  END LOOP;

  RAISE NOTICE 'Orders imported: % rows', jsonb_array_length(v_data);
END $$;

-- =============================================
-- 6. Import Carts
-- =============================================
DO $$
DECLARE
  v_data JSONB;
  v_row JSONB;
BEGIN
  SELECT pg_read_file('/tmp/migration/carts.json')::JSONB INTO v_data;

  IF v_data IS NULL OR jsonb_array_length(v_data) = 0 THEN
    RAISE NOTICE 'No carts data found, skipping';
    RETURN;
  END IF;

  FOR v_row IN SELECT * FROM jsonb_array_elements(v_data) LOOP
    INSERT INTO public.carts (
      id, user_id, item_slug, item_img, price, status, created_at
    ) VALUES (
      (v_row->>'id')::UUID,
      (v_row->>'user_id')::UUID,
      v_row->>'item_slug',
      v_row->>'item_img',
      COALESCE((v_row->>'price')::NUMERIC, 0),
      COALESCE(v_row->>'status', 'nopaid'),
      COALESCE((v_row->>'created_at')::TIMESTAMPTZ, NOW())
    ) ON CONFLICT (id) DO UPDATE SET
      item_slug = EXCLUDED.item_slug,
      item_img = EXCLUDED.item_img,
      price = EXCLUDED.price,
      status = EXCLUDED.status;
  END LOOP;

  RAISE NOTICE 'Carts imported: % rows', jsonb_array_length(v_data);
END $$;

-- =============================================
-- 7. Import Generations
-- =============================================
DO $$
DECLARE
  v_data JSONB;
  v_row JSONB;
BEGIN
  SELECT pg_read_file('/tmp/migration/generations.json')::JSONB INTO v_data;

  IF v_data IS NULL OR jsonb_array_length(v_data) = 0 THEN
    RAISE NOTICE 'No generations data found, skipping';
    RETURN;
  END IF;

  FOR v_row IN SELECT * FROM jsonb_array_elements(v_data) LOOP
    INSERT INTO public.generations (
      id, user_id, generator_slug, status, created_at
    ) VALUES (
      (v_row->>'id')::UUID,
      (v_row->>'user_id')::UUID,
      v_row->>'generator_slug',
      COALESCE(v_row->>'status', 'completed'),
      COALESCE((v_row->>'created_at')::TIMESTAMPTZ, NOW())
    ) ON CONFLICT (id) DO NOTHING;
  END LOOP;

  RAISE NOTICE 'Generations imported: % rows', jsonb_array_length(v_data);
END $$;

-- =============================================
-- 8. Import Blog Categories
-- =============================================
DO $$
DECLARE
  v_data JSONB;
  v_row JSONB;
BEGIN
  SELECT pg_read_file('/tmp/migration/blog_categories.json')::JSONB INTO v_data;

  IF v_data IS NULL OR jsonb_array_length(v_data) = 0 THEN
    RAISE NOTICE 'No blog categories data found, skipping';
    RETURN;
  END IF;

  FOR v_row IN SELECT * FROM jsonb_array_elements(v_data) LOOP
    INSERT INTO public.blog_categories (
      id, name, slug, description, sort_order, created_at
    ) VALUES (
      (v_row->>'id')::UUID,
      v_row->>'name',
      v_row->>'slug',
      v_row->>'description',
      COALESCE((v_row->>'sort_order')::INTEGER, 0),
      COALESCE((v_row->>'created_at')::TIMESTAMPTZ, NOW())
    ) ON CONFLICT (id) DO UPDATE SET
      name = EXCLUDED.name,
      slug = EXCLUDED.slug,
      description = EXCLUDED.description,
      sort_order = EXCLUDED.sort_order;
  END LOOP;

  RAISE NOTICE 'Blog categories imported: % rows', jsonb_array_length(v_data);
END $$;

-- =============================================
-- 9. Import Blog Tags
-- =============================================
DO $$
DECLARE
  v_data JSONB;
  v_row JSONB;
BEGIN
  SELECT pg_read_file('/tmp/migration/blog_tags.json')::JSONB INTO v_data;

  IF v_data IS NULL OR jsonb_array_length(v_data) = 0 THEN
    RAISE NOTICE 'No blog tags data found, skipping';
    RETURN;
  END IF;

  FOR v_row IN SELECT * FROM jsonb_array_elements(v_data) LOOP
    INSERT INTO public.blog_tags (
      id, name, slug, created_at
    ) VALUES (
      (v_row->>'id')::UUID,
      v_row->>'name',
      v_row->>'slug',
      COALESCE((v_row->>'created_at')::TIMESTAMPTZ, NOW())
    ) ON CONFLICT (id) DO UPDATE SET
      name = EXCLUDED.name,
      slug = EXCLUDED.slug;
  END LOOP;

  RAISE NOTICE 'Blog tags imported: % rows', jsonb_array_length(v_data);
END $$;

-- =============================================
-- 10. Import Blog Posts
-- =============================================
DO $$
DECLARE
  v_data JSONB;
  v_row JSONB;
BEGIN
  SELECT pg_read_file('/tmp/migration/blog_posts.json')::JSONB INTO v_data;

  IF v_data IS NULL OR jsonb_array_length(v_data) = 0 THEN
    RAISE NOTICE 'No blog posts data found, skipping';
    RETURN;
  END IF;

  FOR v_row IN SELECT * FROM jsonb_array_elements(v_data) LOOP
    INSERT INTO public.blog_posts (
      id, slug, title, excerpt, content, cover_image,
      author_name, author_avatar, category_id, published,
      featured, read_time, views, meta_title, meta_description,
      published_at, created_at, updated_at
    ) VALUES (
      (v_row->>'id')::UUID,
      v_row->>'slug',
      v_row->>'title',
      v_row->>'excerpt',
      v_row->>'content',
      v_row->>'cover_image',
      COALESCE(v_row->>'author_name', 'Verif Tools Team'),
      v_row->>'author_avatar',
      (v_row->>'category_id')::UUID,
      COALESCE((v_row->>'published')::BOOLEAN, FALSE),
      COALESCE((v_row->>'featured')::BOOLEAN, FALSE),
      COALESCE((v_row->>'read_time')::INTEGER, 5),
      COALESCE((v_row->>'views')::INTEGER, 0),
      v_row->>'meta_title',
      v_row->>'meta_description',
      (v_row->>'published_at')::TIMESTAMPTZ,
      COALESCE((v_row->>'created_at')::TIMESTAMPTZ, NOW()),
      COALESCE((v_row->>'updated_at')::TIMESTAMPTZ, NOW())
    ) ON CONFLICT (id) DO UPDATE SET
      title = EXCLUDED.title,
      excerpt = EXCLUDED.excerpt,
      content = EXCLUDED.content,
      cover_image = EXCLUDED.cover_image,
      author_name = EXCLUDED.author_name,
      author_avatar = EXCLUDED.author_avatar,
      category_id = EXCLUDED.category_id,
      published = EXCLUDED.published,
      featured = EXCLUDED.featured,
      read_time = EXCLUDED.read_time,
      views = EXCLUDED.views,
      meta_title = EXCLUDED.meta_title,
      meta_description = EXCLUDED.meta_description,
      published_at = EXCLUDED.published_at,
      updated_at = EXCLUDED.updated_at;
  END LOOP;

  RAISE NOTICE 'Blog posts imported: % rows', jsonb_array_length(v_data);
END $$;

-- =============================================
-- 11. Import Blog Post Tags (many-to-many)
-- =============================================
DO $$
DECLARE
  v_data JSONB;
  v_row JSONB;
BEGIN
  SELECT pg_read_file('/tmp/migration/blog_post_tags.json')::JSONB INTO v_data;

  IF v_data IS NULL OR jsonb_array_length(v_data) = 0 THEN
    RAISE NOTICE 'No blog post tags data found, skipping';
    RETURN;
  END IF;

  FOR v_row IN SELECT * FROM jsonb_array_elements(v_data) LOOP
    INSERT INTO public.blog_post_tags (post_id, tag_id)
    VALUES (
      (v_row->>'post_id')::UUID,
      (v_row->>'tag_id')::UUID
    ) ON CONFLICT (post_id, tag_id) DO NOTHING;
  END LOOP;

  RAISE NOTICE 'Blog post tags imported: % rows', jsonb_array_length(v_data);
END $$;

-- =============================================
-- 12. Import News
-- =============================================
DO $$
DECLARE
  v_data JSONB;
  v_row JSONB;
BEGIN
  SELECT pg_read_file('/tmp/migration/news.json')::JSONB INTO v_data;

  IF v_data IS NULL OR jsonb_array_length(v_data) = 0 THEN
    RAISE NOTICE 'No news data found, skipping';
    RETURN;
  END IF;

  FOR v_row IN SELECT * FROM jsonb_array_elements(v_data) LOOP
    INSERT INTO public.news (
      id, slug, title, description, content, image_url,
      sort_order, published, created_at, updated_at
    ) VALUES (
      (v_row->>'id')::UUID,
      v_row->>'slug',
      v_row->>'title',
      v_row->>'description',
      v_row->>'content',
      v_row->>'image_url',
      COALESCE((v_row->>'sort_order')::INTEGER, 0),
      COALESCE((v_row->>'published')::BOOLEAN, FALSE),
      COALESCE((v_row->>'created_at')::TIMESTAMPTZ, NOW()),
      COALESCE((v_row->>'updated_at')::TIMESTAMPTZ, NOW())
    ) ON CONFLICT (id) DO UPDATE SET
      title = EXCLUDED.title,
      description = EXCLUDED.description,
      content = EXCLUDED.content,
      image_url = EXCLUDED.image_url,
      sort_order = EXCLUDED.sort_order,
      published = EXCLUDED.published,
      updated_at = EXCLUDED.updated_at;
  END LOOP;

  RAISE NOTICE 'News imported: % rows', jsonb_array_length(v_data);
END $$;

-- =============================================
-- 13. Import FAQ Items
-- =============================================
DO $$
DECLARE
  v_data JSONB;
  v_row JSONB;
BEGIN
  SELECT pg_read_file('/tmp/migration/faq_items.json')::JSONB INTO v_data;

  IF v_data IS NULL OR jsonb_array_length(v_data) = 0 THEN
    RAISE NOTICE 'No FAQ items data found, skipping';
    RETURN;
  END IF;

  FOR v_row IN SELECT * FROM jsonb_array_elements(v_data) LOOP
    INSERT INTO public.faq_items (
      id, label, answer, href, sort_order, is_active, created_at, updated_at
    ) VALUES (
      (v_row->>'id')::UUID,
      v_row->>'label',
      v_row->>'answer',
      v_row->>'href',
      COALESCE((v_row->>'sort_order')::INTEGER, 0),
      COALESCE((v_row->>'is_active')::BOOLEAN, TRUE),
      COALESCE((v_row->>'created_at')::TIMESTAMPTZ, NOW()),
      COALESCE((v_row->>'updated_at')::TIMESTAMPTZ, NOW())
    ) ON CONFLICT (id) DO UPDATE SET
      label = EXCLUDED.label,
      answer = EXCLUDED.answer,
      href = EXCLUDED.href,
      sort_order = EXCLUDED.sort_order,
      is_active = EXCLUDED.is_active,
      updated_at = EXCLUDED.updated_at;
  END LOOP;

  RAISE NOTICE 'FAQ items imported: % rows', jsonb_array_length(v_data);
END $$;

-- =============================================
-- 14. Import Menu Items
-- =============================================
DO $$
DECLARE
  v_data JSONB;
  v_row JSONB;
BEGIN
  SELECT pg_read_file('/tmp/migration/menu_items.json')::JSONB INTO v_data;

  IF v_data IS NULL OR jsonb_array_length(v_data) = 0 THEN
    RAISE NOTICE 'No menu items data found, skipping';
    RETURN;
  END IF;

  FOR v_row IN SELECT * FROM jsonb_array_elements(v_data) LOOP
    INSERT INTO public.menu_items (
      id, parent_id, name, icon, href, sort_order,
      is_leaf, slug, is_active, created_at, updated_at
    ) VALUES (
      (v_row->>'id')::UUID,
      (v_row->>'parent_id')::UUID,
      v_row->>'name',
      v_row->>'icon',
      v_row->>'href',
      COALESCE((v_row->>'sort_order')::INTEGER, 0),
      COALESCE((v_row->>'is_leaf')::BOOLEAN, FALSE),
      v_row->>'slug',
      COALESCE((v_row->>'is_active')::BOOLEAN, TRUE),
      COALESCE((v_row->>'created_at')::TIMESTAMPTZ, NOW()),
      COALESCE((v_row->>'updated_at')::TIMESTAMPTZ, NOW())
    ) ON CONFLICT (id) DO UPDATE SET
      parent_id = EXCLUDED.parent_id,
      name = EXCLUDED.name,
      icon = EXCLUDED.icon,
      href = EXCLUDED.href,
      sort_order = EXCLUDED.sort_order,
      is_leaf = EXCLUDED.is_leaf,
      slug = EXCLUDED.slug,
      is_active = EXCLUDED.is_active,
      updated_at = EXCLUDED.updated_at;
  END LOOP;

  RAISE NOTICE 'Menu items imported: % rows', jsonb_array_length(v_data);
END $$;

-- =============================================
-- 15. Import Site Settings
-- =============================================
DO $$
DECLARE
  v_data JSONB;
  v_row JSONB;
BEGIN
  SELECT pg_read_file('/tmp/migration/site_settings.json')::JSONB INTO v_data;

  IF v_data IS NULL OR jsonb_array_length(v_data) = 0 THEN
    RAISE NOTICE 'No site settings data found, skipping';
    RETURN;
  END IF;

  FOR v_row IN SELECT * FROM jsonb_array_elements(v_data) LOOP
    INSERT INTO public.site_settings (key, value, updated_at)
    VALUES (
      v_row->>'key',
      v_row->>'value',
      COALESCE((v_row->>'updated_at')::TIMESTAMPTZ, NOW())
    ) ON CONFLICT (key) DO UPDATE SET
      value = EXCLUDED.value,
      updated_at = EXCLUDED.updated_at;
  END LOOP;

  RAISE NOTICE 'Site settings imported: % rows', jsonb_array_length(v_data);
END $$;

-- =============================================
-- 16. Import Settings (legacy)
-- =============================================
DO $$
DECLARE
  v_data JSONB;
  v_row JSONB;
BEGIN
  SELECT pg_read_file('/tmp/migration/settings.json')::JSONB INTO v_data;

  IF v_data IS NULL OR jsonb_array_length(v_data) = 0 THEN
    RAISE NOTICE 'No settings data found, skipping';
    RETURN;
  END IF;

  FOR v_row IN SELECT * FROM jsonb_array_elements(v_data) LOOP
    INSERT INTO public.settings (key, value, updated_at)
    VALUES (
      v_row->>'key',
      v_row->>'value',
      COALESCE((v_row->>'updated_at')::TIMESTAMPTZ, NOW())
    ) ON CONFLICT (key) DO UPDATE SET
      value = EXCLUDED.value,
      updated_at = EXCLUDED.updated_at;
  END LOOP;

  RAISE NOTICE 'Settings imported: % rows', jsonb_array_length(v_data);
END $$;

COMMIT;

-- =============================================
-- Post-Import Verification
-- =============================================
SELECT 'users' as table_name, count(*) as row_count FROM public.users
UNION ALL SELECT 'profiles', count(*) FROM public.profiles
UNION ALL SELECT 'deposits', count(*) FROM public.deposits
UNION ALL SELECT 'balance_transactions', count(*) FROM public.balance_transactions
UNION ALL SELECT 'orders', count(*) FROM public.orders
UNION ALL SELECT 'carts', count(*) FROM public.carts
UNION ALL SELECT 'generations', count(*) FROM public.generations
UNION ALL SELECT 'blog_categories', count(*) FROM public.blog_categories
UNION ALL SELECT 'blog_tags', count(*) FROM public.blog_tags
UNION ALL SELECT 'blog_posts', count(*) FROM public.blog_posts
UNION ALL SELECT 'blog_post_tags', count(*) FROM public.blog_post_tags
UNION ALL SELECT 'news', count(*) FROM public.news
UNION ALL SELECT 'faq_items', count(*) FROM public.faq_items
UNION ALL SELECT 'menu_items', count(*) FROM public.menu_items
UNION ALL SELECT 'site_settings', count(*) FROM public.site_settings
UNION ALL SELECT 'settings', count(*) FROM public.settings
ORDER BY table_name;

-- Financial integrity verification
SELECT
  (SELECT sum(balance) FROM public.profiles) as total_balances,
  (SELECT sum(amount) FROM public.deposits WHERE status = 'completed') as total_completed_deposits,
  (SELECT sum(amount) FROM public.balance_transactions WHERE amount > 0) as total_credits,
  (SELECT sum(amount) FROM public.balance_transactions WHERE amount < 0) as total_debits;
-- =============================================
-- Veriftools Data Export Script
-- Run against Supabase Cloud to extract all data for migration
-- Output: JSON files per table for import into PostgreSQL 17
-- =============================================

-- 1. Users (auth.users equivalent)
-- Note: passwords are bcrypt hashes, compatible with new backend
SELECT json_agg(row_to_json(t)) as users_data FROM (
  SELECT
    id,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_user_meta_data,
    created_at,
    updated_at,
    last_sign_in_at
  FROM auth.users
  WHERE deleted_at IS NULL
  ORDER BY created_at
) t;

-- 2. Profiles
SELECT json_agg(row_to_json(t)) as profiles_data FROM (
  SELECT
    id, email, full_name, avatar_url, is_admin, balance,
    referral_code, referred_by, created_at, updated_at, is_blocked
  FROM public.profiles
  ORDER BY created_at
) t;

-- 3. Deposits
SELECT json_agg(row_to_json(t)) as deposits_data FROM (
  SELECT
    id, user_id, amount, status, payment_method,
    crypto_amount, crypto_currency, crypto_address,
    payment_id, actually_paid, created_at, updated_at
  FROM public.deposits
  ORDER BY created_at
) t;

-- 4. Balance Transactions
SELECT json_agg(row_to_json(t)) as balance_transactions_data FROM (
  SELECT id, user_id, amount, reason, created_by, created_at
  FROM public.balance_transactions
  ORDER BY created_at
) t;

-- 5. Orders
SELECT json_agg(row_to_json(t)) as orders_data FROM (
  SELECT
    id, user_id, generator_slug, status, amount,
    form_data, result_url, created_at, updated_at
  FROM public.orders
  ORDER BY created_at
) t;

-- 6. Carts
SELECT json_agg(row_to_json(t)) as carts_data FROM (
  SELECT id, user_id, item_slug, item_img, price, status, created_at
  FROM public.carts
  ORDER BY created_at
) t;

-- 7. Generations
SELECT json_agg(row_to_json(t)) as generations_data FROM (
  SELECT id, user_id, generator_slug, status, created_at
  FROM public.generations
  ORDER BY created_at
) t;

-- 8. Blog Categories
SELECT json_agg(row_to_json(t)) as blog_categories_data FROM (
  SELECT id, name, slug, description, sort_order, created_at
  FROM public.blog_categories
  ORDER BY sort_order
) t;

-- 9. Blog Tags
SELECT json_agg(row_to_json(t)) as blog_tags_data FROM (
  SELECT id, name, slug, created_at
  FROM public.blog_tags
  ORDER BY name
) t;

-- 10. Blog Posts
SELECT json_agg(row_to_json(t)) as blog_posts_data FROM (
  SELECT
    id, slug, title, excerpt, content, cover_image,
    author_name, author_avatar, category_id, published,
    featured, read_time, views, meta_title, meta_description,
    published_at, created_at, updated_at
  FROM public.blog_posts
  ORDER BY created_at
) t;

-- 11. Blog Post Tags (many-to-many)
SELECT json_agg(row_to_json(t)) as blog_post_tags_data FROM (
  SELECT post_id, tag_id
  FROM public.blog_post_tags
) t;

-- 12. News
SELECT json_agg(row_to_json(t)) as news_data FROM (
  SELECT
    id, slug, title, description, content, image_url,
    sort_order, published, created_at, updated_at
  FROM public.news
  ORDER BY sort_order
) t;

-- 13. FAQ Items
SELECT json_agg(row_to_json(t)) as faq_items_data FROM (
  SELECT id, label, answer, href, sort_order, is_active, created_at, updated_at
  FROM public.faq_items
  ORDER BY sort_order
) t;

-- 14. Menu Items
SELECT json_agg(row_to_json(t)) as menu_items_data FROM (
  SELECT
    id, parent_id, name, icon, href, sort_order,
    is_leaf, slug, is_active, created_at, updated_at
  FROM public.menu_items
  ORDER BY sort_order
) t;

-- 15. Site Settings
SELECT json_agg(row_to_json(t)) as site_settings_data FROM (
  SELECT key, value, updated_at
  FROM public.site_settings
) t;

-- 16. Settings (legacy)
SELECT json_agg(row_to_json(t)) as settings_data FROM (
  SELECT key, value, updated_at
  FROM public.settings
) t;

-- =============================================
-- Verification Queries (run after import)
-- =============================================

-- Record counts per table
SELECT 'users' as table_name, count(*) as row_count FROM auth.users WHERE deleted_at IS NULL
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

-- Financial integrity check
SELECT
  (SELECT sum(balance) FROM public.profiles) as total_balances,
  (SELECT sum(amount) FROM public.deposits WHERE status = 'completed') as total_completed_deposits,
  (SELECT sum(amount) FROM public.balance_transactions WHERE amount > 0) as total_credits,
  (SELECT sum(amount) FROM public.balance_transactions WHERE amount < 0) as total_debits;
-- =============================================
-- Veriftools PostgreSQL 17 Migration
-- Generated from live Supabase Cloud schema
-- Date: 2026-12-10
-- =============================================

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- =============================================
-- Users table (replaces auth.users)
-- =============================================
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  encrypted_password TEXT NOT NULL,
  email_confirmed_at TIMESTAMPTZ,
  raw_user_meta_data JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  last_sign_in_at TIMESTAMPTZ,
  deleted_at TIMESTAMPTZ
);

-- =============================================
-- public.profiles
-- =============================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  is_admin BOOLEAN DEFAULT FALSE,
  balance NUMERIC(12,2),
  referral_code TEXT,
  referred_by UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  is_blocked BOOLEAN DEFAULT FALSE,
  CONSTRAINT profiles_referred_by_fkey FOREIGN KEY (referred_by) REFERENCES public.profiles(id) ON DELETE CASCADE,
  CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES public.users(id) ON DELETE CASCADE
);

-- =============================================
-- public.menu_items
-- =============================================
CREATE TABLE IF NOT EXISTS public.menu_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  parent_id UUID,
  name TEXT,
  icon TEXT,
  href TEXT,
  sort_order INTEGER DEFAULT 0,
  is_leaf BOOLEAN DEFAULT FALSE,
  slug TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT menu_items_parent_id_fkey FOREIGN KEY (parent_id) REFERENCES public.menu_items(id) ON DELETE CASCADE
);

-- =============================================
-- public.orders
-- =============================================
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID,
  generator_slug TEXT,
  status TEXT DEFAULT 'pending',
  amount NUMERIC(12,2),
  form_data JSONB DEFAULT '{}',
  result_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT orders_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE
);

-- =============================================
-- public.generations
-- =============================================
CREATE TABLE IF NOT EXISTS public.generations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID,
  generator_slug TEXT,
  status TEXT DEFAULT 'completed',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT generations_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE
);

-- =============================================
-- public.news
-- =============================================
CREATE TABLE IF NOT EXISTS public.news (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT,
  title TEXT,
  description TEXT,
  content TEXT,
  image_url TEXT,
  sort_order INTEGER DEFAULT 0,
  published BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- public.faq_items
-- =============================================
CREATE TABLE IF NOT EXISTS public.faq_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  label TEXT,
  answer TEXT,
  href TEXT,
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- public.site_settings
-- =============================================
CREATE TABLE IF NOT EXISTS public.site_settings (
  key TEXT PRIMARY KEY,
  value TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- public.settings
-- =============================================
CREATE TABLE IF NOT EXISTS public.settings (
  key TEXT PRIMARY KEY,
  value TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- public.blog_categories
-- =============================================
CREATE TABLE IF NOT EXISTS public.blog_categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT,
  slug TEXT,
  description TEXT,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT blog_posts_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.blog_categories(id) ON DELETE CASCADE
);

-- =============================================
-- public.blog_tags
-- =============================================
CREATE TABLE IF NOT EXISTS public.blog_tags (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT,
  slug TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT blog_post_tags_tag_id_fkey FOREIGN KEY (tag_id) REFERENCES public.blog_tags(id) ON DELETE CASCADE
);

-- =============================================
-- public.blog_posts
-- =============================================
CREATE TABLE IF NOT EXISTS public.blog_posts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT,
  title TEXT,
  excerpt TEXT,
  content TEXT,
  cover_image TEXT,
  author_name TEXT DEFAULT 'Verif Tools Team',
  author_avatar TEXT,
  category_id UUID,
  published BOOLEAN DEFAULT FALSE,
  featured BOOLEAN DEFAULT FALSE,
  read_time INTEGER DEFAULT 5,
  views INTEGER DEFAULT 0,
  meta_title TEXT,
  meta_description TEXT,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT blog_posts_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.blog_categories(id) ON DELETE CASCADE,
  CONSTRAINT blog_post_tags_post_id_fkey FOREIGN KEY (post_id) REFERENCES public.blog_posts(id) ON DELETE CASCADE
);

-- =============================================
-- public.blog_post_tags
-- =============================================
CREATE TABLE IF NOT EXISTS public.blog_post_tags (
  post_id UUID,
  tag_id UUID,
  PRIMARY KEY (post_id, tag_id),
  CONSTRAINT blog_post_tags_post_id_fkey FOREIGN KEY (post_id) REFERENCES public.blog_posts(id) ON DELETE CASCADE,
  CONSTRAINT blog_post_tags_tag_id_fkey FOREIGN KEY (tag_id) REFERENCES public.blog_tags(id) ON DELETE CASCADE
);

-- =============================================
-- public.carts
-- =============================================
CREATE TABLE IF NOT EXISTS public.carts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID,
  item_slug TEXT,
  item_img TEXT,
  price NUMERIC(12,2) DEFAULT 0,
  status TEXT DEFAULT 'nopaid',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT carts_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE
);

-- =============================================
-- public.deposits
-- =============================================
CREATE TABLE IF NOT EXISTS public.deposits (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID,
  amount NUMERIC(12,2) DEFAULT 0,
  status TEXT DEFAULT 'pending',
  payment_method TEXT,
  crypto_amount NUMERIC(12,2),
  crypto_currency TEXT,
  crypto_address TEXT,
  payment_id TEXT,
  actually_paid NUMERIC(12,2),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT deposits_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE
);

-- =============================================
-- public.balance_transactions
-- =============================================
CREATE TABLE IF NOT EXISTS public.balance_transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID,
  amount NUMERIC(12,2),
  reason TEXT,
  created_by UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT balance_transactions_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE
);

-- =============================================
-- Indexes
-- =============================================
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);
CREATE INDEX IF NOT EXISTS idx_orders_user ON public.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_deposits_user ON public.deposits(user_id);
CREATE INDEX IF NOT EXISTS idx_deposits_payment_id ON public.deposits(payment_id) WHERE payment_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_balance_transactions_user ON public.balance_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_blog_posts_slug ON public.blog_posts(slug);
CREATE INDEX IF NOT EXISTS idx_blog_posts_published ON public.blog_posts(published);
CREATE INDEX IF NOT EXISTS idx_news_slug ON public.news(slug);
CREATE INDEX IF NOT EXISTS idx_generations_user ON public.generations(user_id);
CREATE INDEX IF NOT EXISTS idx_carts_user ON public.carts(user_id);
CREATE INDEX IF NOT EXISTS idx_menu_items_parent ON public.menu_items(parent_id);

-- =============================================
-- Payment processing function (NOWPayments)
-- =============================================

CREATE OR REPLACE FUNCTION public.process_nowpayments_payment(
  p_deposit_id UUID,
  p_payment_id TEXT,
  p_status TEXT,
  p_price_amount NUMERIC,
  p_price_currency TEXT,
  p_actually_paid NUMERIC,
  p_pay_currency TEXT
) RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  d RECORD;
  v_credited NUMERIC;
BEGIN
  SELECT * INTO d FROM public.deposits WHERE id = p_deposit_id FOR UPDATE;
  
  IF NOT FOUND THEN
    RETURN 'deposit_not_found';
  END IF;
  
  IF d.status = 'completed' THEN
    RETURN 'already_completed';
  END IF;
  
  IF p_status NOT IN ('finished', 'confirmed') THEN
    UPDATE public.deposits SET status = p_status, updated_at = NOW() WHERE id = p_deposit_id;
    RETURN 'status_' || p_status;
  END IF;
  
  v_credited := COALESCE(p_actually_paid, p_price_amount);
  
  UPDATE public.deposits 
  SET status = 'completed', actually_paid = p_actually_paid, updated_at = NOW()
  WHERE id = p_deposit_id;
  
  INSERT INTO public.balance_transactions (user_id, amount, reason, created_by)
  VALUES (d.user_id, v_credited, 'deposit_' || p_payment_id, d.user_id);
  
  UPDATE public.profiles 
  SET balance = balance + v_credited, updated_at = NOW()
  WHERE id = d.user_id;
  
  RETURN 'credited';
END;
$$;

COMMIT;
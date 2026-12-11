# Supabase to Fastify Backend Migration Checklist

## Completed

### New Auth Utilities Created
- [x] `lib/auth/client.ts` - Browser-side JWT token management (localStorage)
- [x] `lib/auth/server.ts` - Server-side JWT validation and user fetching
- [x] `lib/auth/middleware.ts` - JWT-based session validation for middleware

### Core Files Updated
- [x] `app/api/auth/login/route.ts` - Now calls new backend API
- [x] `app/admin/layout.tsx` - Uses new auth system via `getUser()`
- [x] `middleware.ts` - Imports from `@/lib/auth/middleware` instead of Supabase

---

## Remaining Files Requiring Updates

### Authentication Routes
- [ ] `app/api/auth/signup/route.ts` - Currently uses Supabase admin client to create users
- [ ] `app/auth/sign-out/route.ts` - Needs to call new logout endpoint and clear cookie
- [ ] `app/auth/callback/route.ts` - OAuth callback (may not be needed if no OAuth)
- [ ] `app/api/auth/confirm-user/route.ts` - User confirmation (backend auto-confirms)

### Login Components
- [ ] `components/login-modal.tsx` - Uses `createClient()` from Supabase for browser auth
- [ ] `app/auth/login/page.tsx` - May use Supabase client directly
- [ ] `app/auth/sign-up/page.tsx` - May use Supabase client directly

### Admin Pages & Actions (Server-Side Supabase Usage)
All admin pages use `createClient()` or `createAdminClient()` from `@/lib/supabase/server`:

- [ ] `app/admin/page.tsx`
- [ ] `app/admin/users/page.tsx`
- [ ] `app/admin/users/actions.ts`
- [ ] `app/admin/orders/page.tsx`
- [ ] `app/admin/orders/actions.ts`
- [ ] `app/admin/blog/actions.ts`
- [ ] `app/admin/news/page.tsx`
- [ ] `app/admin/news/actions.ts`
- [ ] `app/admin/faq/page.tsx`
- [ ] `app/admin/faq/actions.ts`
- [ ] `app/admin/generators/page.tsx`
- [ ] `app/admin/generators/actions.ts`
- [ ] `app/admin/generators/seed-from-nav/route.ts`
- [ ] `app/admin/generations/page.tsx`
- [ ] `app/admin/credits/page.tsx`
- [ ] `app/admin/credits/actions.ts`
- [ ] `app/admin/settings/page.tsx`
- [ ] `app/admin/settings/actions.ts`
- [ ] `app/admin/logs/page.tsx`

### Cart & Payment Routes
- [ ] `app/api/cart/add/route.ts`
- [ ] `app/api/cart/route.ts`
- [ ] `app/api/cart/delete/route.ts`
- [ ] `app/api/cart/count/route.ts`
- [ ] `app/api/payment/create/route.ts`
- [ ] `app/api/payment/status/route.ts`
- [ ] `app/api/webhook/nowpayments/route.ts`
- [ ] `app/[lang]/cart/page.tsx`
- [ ] `app/cart/page.tsx`

### Content/Data Fetching
- [ ] `lib/menu.ts` - Fetches menu data
- [ ] `lib/blog.ts` - Fetches blog posts
- [ ] `app/[lang]/faq/page.tsx`
- [ ] `app/[lang]/news/page.tsx`
- [ ] `app/[lang]/news/[slug]/page.tsx`
- [ ] `app/news/page.tsx`
- [ ] `app/news/[slug]/page.tsx`

### Components
- [ ] `components/header.tsx` - May check auth state
- [ ] `components/generator-form.tsx` - May submit to Supabase

### Supabase Library Files (Keep Until Full Migration)
These files should remain as fallback until cutover is complete:
- `lib/supabase/client.ts`
- `lib/supabase/server.ts`
- `lib/supabase/middleware.ts`

---

## New Environment Variables Required in Coolify

Add these to the frontend service in Coolify:

```bash
# Required: New backend API URL
NEXT_PUBLIC_API_URL=https://api.veriftools.info
```

Existing Supabase variables can remain during transition:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

---

## Testing Checklist

### Pre-Deployment Testing
1. [ ] Verify backend health: `curl https://api.veriftools.info/health`
2. [ ] Test login endpoint: `POST /api/auth/login` with valid credentials
3. [ ] Test signup endpoint: `POST /api/auth/signup` with new email
4. [ ] Verify JWT cookie is set after login
5. [ ] Verify admin layout loads for admin users
6. [ ] Verify non-admin users see "Access denied" on /admin
7. [ ] Verify unauthenticated users redirect to login on /admin

### Post-Deployment Validation
1. [ ] Existing Supabase sessions still work (fallback)
2. [ ] New JWT sessions work after fresh login
3. [ ] Logout clears both Supabase and JWT cookies
4. [ ] Admin pages load correctly with new auth
5. [ ] Profile data fetches correctly from new API

### Rollback Plan
If issues arise:
1. Revert `middleware.ts` import to `@/lib/supabase/middleware`
2. Revert `app/admin/layout.tsx` to use Supabase client
3. Revert `app/api/auth/login/route.ts` to use Supabase auth
4. Remove `NEXT_PUBLIC_API_URL` env var

---

## Migration Strategy Notes

### Dual-Auth Period
During transition, the app supports both auth systems:
- Old Supabase sessions continue working
- New logins use JWT via the Fastify backend
- Middleware validates JWT tokens for protected routes

### Cutover Steps (After All Files Updated)
1. Update all remaining files listed above
2. Test thoroughly in staging
3. Force re-login for all users (optional)
4. Remove Supabase dependencies from package.json
5. Delete `lib/supabase/` directory
6. Remove Supabase env vars from Coolify

### API Endpoint Mapping
| Old (Supabase) | New (Fastify) |
|----------------|---------------|
| `supabase.auth.signInWithPassword()` | `POST /api/auth/login` |
| `supabase.auth.signUp()` | `POST /api/auth/signup` |
| `supabase.auth.signOut()` | `POST /api/auth/logout` |
| `supabase.auth.getUser()` | `GET /api/profiles/me` |
| `supabase.from('profiles').select()` | `GET /api/profiles/me` |
| `supabase.from('X').select()` | `GET /api/X` |
| `supabase.from('X').insert()` | `POST /api/X` |
| `supabase.from('X').update()` | `PUT /api/X/:id` |
| `supabase.from('X').delete()` | `DELETE /api/X/:id` |
import { updateSession } from '@/lib/supabase/middleware'
import { type NextRequest, NextResponse } from 'next/server'

// Supported locales - sync with lib/i18n.ts
const locales = [
  'en', 'pt', 'es', 'ru', 'de', 'fr', 'it', 'zh', 'ja', 'ko',
  'ar', 'hi', 'tr', 'pl', 'nl', 'vi', 'th', 'id', 'sv', 'cs'
]
const defaultLocale = 'en'

// Private routes that should have noindex
const privateRoutes = ['/admin', '/dashboard', '/private', '/auth', '/api', '/checkout']

function getPreferredLocale(request: NextRequest): string {
  // Check cookie first
  const localeCookie = request.cookies.get('NEXT_LOCALE')?.value
  if (localeCookie && locales.includes(localeCookie)) {
    return localeCookie
  }

  // Check Accept-Language header
  const acceptLanguage = request.headers.get('Accept-Language')
  if (acceptLanguage) {
    const languages = acceptLanguage.split(',').map(lang => {
      const [code] = lang.trim().split(';')
      return code.split('-')[0].toLowerCase()
    })
    
    for (const lang of languages) {
      if (locales.includes(lang)) {
        return lang
      }
    }
  }

  return defaultLocale
}

function isPrivateRoute(pathname: string): boolean {
  return privateRoutes.some(route => pathname.startsWith(route))
}

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname
  
  // Skip static files and API routes for session update
  if (pathname.startsWith('/_next') || pathname.includes('.')) {
    return NextResponse.next()
  }

  // Update Supabase session
  const response = await updateSession(request)
  
  // Add noindex header for private routes
  if (isPrivateRoute(pathname)) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow')
  }

  // Add security headers for SEO
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('X-Frame-Options', 'SAMEORIGIN')
  
  // Set locale cookie if not present
  if (!request.cookies.get('NEXT_LOCALE')) {
    const preferredLocale = getPreferredLocale(request)
    response.cookies.set('NEXT_LOCALE', preferredLocale, {
      maxAge: 60 * 60 * 24 * 365, // 1 year
      path: '/',
    })
  }

  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - images - .svg, .png, .jpg, .jpeg, .gif, .webp
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}

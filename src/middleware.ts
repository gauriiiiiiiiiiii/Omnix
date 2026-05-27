import { getToken } from 'next-auth/jwt';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });

  const isAuthPage = pathname === '/' || pathname === '/signin' || pathname === '/signup';
  const isProtected = pathname.startsWith('/dashboard') || pathname.startsWith('/apps') || pathname.startsWith('/admin');
  const isAdminPath = pathname.startsWith('/admin') || pathname.startsWith('/api/admin');

  if (isProtected && !token) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  if (isAuthPage && token) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  if (isAdminPath && token?.userRole !== 'ADMIN') {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/apps/:path*', '/admin/:path*', '/api/admin/:path*', '/', '/signin', '/signup'],
};

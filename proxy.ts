import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

// Rate limiting is disabled; pass all requests through.
export function proxy(_request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: '/api/:path*',
};

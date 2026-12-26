import type { NextRequest, NextResponse } from 'next/server';

// Rate limiting is disabled.
export async function checkRateLimit(
  _req: NextRequest,
  _requests: number,
  _window: `${number} ${'s' | 'm' | 'h' | 'd'}`,
  _identifier?: string,
): Promise<NextResponse | null> {
  return null;
}

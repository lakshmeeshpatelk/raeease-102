import { NextRequest, NextResponse } from 'next/server';

// Admin password is checked SERVER-SIDE only.
// Use ADMIN_PASSWORD (no NEXT_PUBLIC_ prefix) so it never appears in the browser bundle.
export async function POST(req: NextRequest) {
  try {
    const { password } = await req.json();
    const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'rareease2025';

    if (typeof password !== 'string' || password !== ADMIN_PASSWORD) {
      // Constant-time-ish: always wait a tick to prevent timing attacks
      await new Promise(r => setTimeout(r, 400));
      return NextResponse.json({ error: 'Incorrect password' }, { status: 401 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Bad request' }, { status: 400 });
  }
}

import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const challenge = searchParams.get('hub.challenge');
  if (challenge) {
    return new NextResponse(challenge, { status: 200 });
  }
  return NextResponse.json({ ok: true, bot: 'Tá Novo Bot v2.4', status: 'connected' });
}

export async function POST(request: Request) {
  const payload = await request.json().catch(() => ({}));
  return NextResponse.json({
    ok: true,
    received: true,
    bot: 'Tá Novo Bot v2.4',
    timestamp: new Date().toISOString(),
    preview: payload,
  });
}

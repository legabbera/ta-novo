import { NextResponse } from 'next/server';
import { INITIAL_INVENTORY } from '@/lib/mock-data';

export async function GET() {
  return NextResponse.json({ ok: true, data: INITIAL_INVENTORY });
}

export async function PATCH(request: Request) {
  const body = await request.json();
  return NextResponse.json({
    ok: true,
    message: 'Estoque atualizado (pronto para Prisma/Supabase).',
    data: body,
  });
}

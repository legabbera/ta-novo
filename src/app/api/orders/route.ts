import { NextResponse } from 'next/server';
import { INITIAL_ORDERS } from '@/lib/mock-data';

export async function GET() {
  return NextResponse.json({ ok: true, data: INITIAL_ORDERS });
}

export async function POST(request: Request) {
  const body = await request.json();
  return NextResponse.json(
    {
      ok: true,
      message: 'Ordem de serviço registrada (pronto para persistência Prisma/Supabase).',
      data: { id: `ord-${Date.now()}`, ...body },
    },
    { status: 201 }
  );
}

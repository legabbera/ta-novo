import { NextResponse } from 'next/server';
import { INITIAL_CUSTOMERS } from '@/lib/mock-data';

export async function GET() {
  return NextResponse.json({ ok: true, data: INITIAL_CUSTOMERS });
}

export async function POST(request: Request) {
  const body = await request.json();
  return NextResponse.json(
    {
      ok: true,
      message: 'Cliente salvo no CRM (pronto para Prisma/Supabase).',
      data: { id: `cli-${Date.now()}`, ...body },
    },
    { status: 201 }
  );
}

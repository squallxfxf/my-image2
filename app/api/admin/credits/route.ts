import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { userId, amount, reason } = await req.json();
  await prisma.$transaction(async (tx) => {
    await tx.user.update({ where: { id: userId }, data: { credits: { increment: amount } } });
    await tx.creditTransaction.create({ data: { userId, amount, reason: reason || 'admin 调整', type: 'admin_adjust' } });
    await tx.adminActionLog.create({ data: { adminUserId: session.user.id, action: 'adjust_credit', targetId: userId, detail: JSON.stringify({ amount, reason }) } });
  });

  return NextResponse.json({ ok: true });
}

import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { email, password, name } = body;
  const hash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({ data: { email, name, passwordHash: hash } });
  return NextResponse.json({ id: user.id });
}

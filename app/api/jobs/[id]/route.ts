import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { AppError, handleApiError } from '@/lib/errors';

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user) throw new AppError('Unauthorized', 401);
    const job = await prisma.generationJob.findFirst({ where: { id: params.id, userId: session.user.id }, include: { images: true } });
    if (!job) throw new AppError('Job not found', 404);
    return NextResponse.json(job);
  } catch (error) {
    return handleApiError(error);
  }
}

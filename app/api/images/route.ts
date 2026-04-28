import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { AppError, handleApiError } from '@/lib/errors';

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) throw new AppError('Unauthorized', 401);

    const page = Number(req.nextUrl.searchParams.get('page') || 1);
    const pageSize = Number(req.nextUrl.searchParams.get('pageSize') || 12);
    const q = req.nextUrl.searchParams.get('q') || '';
    const favorite = req.nextUrl.searchParams.get('favorite');

    const where: any = {
      userId: session.user.id,
      OR: q ? [{ image2Prompt: { contains: q, mode: 'insensitive' } }, { imageDescription: { contains: q, mode: 'insensitive' } }] : undefined,
      isFavorite: favorite === 'true' ? true : undefined
    };

    const [items, total] = await Promise.all([
      prisma.generatedImage.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (page - 1) * pageSize, take: pageSize }),
      prisma.generatedImage.count({ where })
    ]);
    return NextResponse.json({ items, total, page, pageSize });
  } catch (error) {
    return handleApiError(error);
  }
}

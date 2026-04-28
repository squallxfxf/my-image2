import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { AppError, handleApiError } from '@/lib/errors';

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user) throw new AppError('Unauthorized', 401);
    const body = await req.json();
    const image = await prisma.generatedImage.findFirst({ where: { id: params.id, userId: session.user.id } });
    if (!image) throw new AppError('Image not found', 404);

    const updated = await prisma.generatedImage.update({
      where: { id: params.id },
      data: {
        imageDescription: body.imageDescription,
        image2Prompt: body.image2Prompt,
        ltxPrompt: body.ltxPrompt,
        wanPrompt: body.wanPrompt,
        isFavorite: body.isFavorite
      }
    });
    return NextResponse.json(updated);
  } catch (error) {
    return handleApiError(error);
  }
}

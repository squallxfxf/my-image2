import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { AppError, handleApiError } from '@/lib/errors';
import { optimizeSchema } from '@/lib/schemas/generate';
import { openai } from '@/lib/openai';

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) throw new AppError('Unauthorized', 401);
    const body = optimizeSchema.parse(await req.json());
    const image = await prisma.generatedImage.findFirst({ where: { id: body.generatedImageId, userId: session.user.id } });
    if (!image) throw new AppError('Image not found', 404);

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: `目标:${body.targetType}\n当前内容:${body.currentContent}\n用户要求:${body.userInstruction}\n请按要求优化并输出单段中文，不要解释。` }]
    });
    const optimizedContent = completion.choices[0]?.message?.content || body.currentContent;

    await prisma.promptConversation.create({
      data: {
        generatedImageId: body.generatedImageId,
        targetType: body.targetType,
        userMessage: body.userInstruction,
        aiResponse: optimizedContent
      }
    });

    const max = await prisma.promptVersion.aggregate({ where: { generatedImageId: body.generatedImageId, type: body.targetType }, _max: { versionNumber: true } });
    await prisma.promptVersion.updateMany({ where: { generatedImageId: body.generatedImageId, type: body.targetType }, data: { isCurrent: false } });
    await prisma.promptVersion.create({
      data: {
        generatedImageId: body.generatedImageId,
        type: body.targetType,
        content: optimizedContent,
        userInstruction: body.userInstruction,
        versionNumber: (max._max.versionNumber || 0) + 1,
        isCurrent: true
      }
    });

    return NextResponse.json({ optimizedContent });
  } catch (error) {
    return handleApiError(error);
  }
}

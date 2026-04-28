import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { handleApiError, AppError } from '@/lib/errors';
import { generateImageSchema } from '@/lib/schemas/generate';
import { moderatePrompt } from '@/lib/moderation';
import { prisma } from '@/lib/prisma';
import { calculateCredits } from '@/lib/credits';
import { imageQueue } from '@/lib/queue';

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) throw new AppError('Unauthorized', 401);
    const body = generateImageSchema.parse(await req.json());
    const mod = moderatePrompt(body.prompt);
    if (mod.blocked) {
      await prisma.promptBlockLog.create({ data: { userId: session.user.id, prompt: body.prompt, reason: mod.reason } });
      throw new AppError(`提示词被拦截: ${mod.reason}`, 400);
    }

    const creditCost = calculateCredits(body.count, body.quality, body.aspectRatio);
    const user = await prisma.user.findUnique({ where: { id: session.user.id } });
    if (!user || user.credits < creditCost) throw new AppError('积分不足', 400);

    const job = await prisma.$transaction(async (tx) => {
      await tx.user.update({ where: { id: session.user.id }, data: { credits: { decrement: creditCost } } });
      const created = await tx.generationJob.create({
        data: {
          userId: session.user.id,
          prompt: body.prompt,
          negativePrompt: body.negativePrompt,
          aspectRatio: body.aspectRatio,
          quality: body.quality,
          style: body.style,
          count: body.count,
          outputFormat: body.outputFormat,
          creditCost,
          status: 'queued'
        }
      });
      await tx.creditTransaction.create({ data: { userId: session.user.id, type: 'consume', amount: -creditCost, reason: '图片生成预扣', relatedJobId: created.id } });
      return created;
    });

    await imageQueue.add('generate', { jobId: job.id });
    return NextResponse.json({ jobId: job.id, status: job.status });
  } catch (error) {
    return handleApiError(error);
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { openai } from '@/lib/openai';
import { AppError, handleApiError } from '@/lib/errors';

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) throw new AppError('Unauthorized', 401);
    const { generatedImageId } = await req.json();
    const image = await prisma.generatedImage.findFirst({ where: { id: generatedImageId, userId: session.user.id } });
    if (!image) throw new AppError('Image not found', 404);

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: `基于这个IMAGE2提示词生成三个结果：1)100-200字中文客观图片描述；2)LTX2.3中文I2V提示词(20秒、写实、无字幕无文字无水印无UI)；3)WAN2.2中文I2V提示词(6秒、简洁、无字幕无文字无水印无UI)。\n提示词:${image.image2Prompt}` }]
    });
    const txt = completion.choices[0]?.message?.content || '';
    const [desc = '', ltx = '', wan = ''] = txt.split('\n---\n');

    const updated = await prisma.generatedImage.update({ where: { id: image.id }, data: { imageDescription: desc, ltxPrompt: ltx, wanPrompt: wan } });
    return NextResponse.json(updated);
  } catch (error) {
    return handleApiError(error);
  }
}

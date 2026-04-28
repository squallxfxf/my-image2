import { Worker } from 'bullmq';
import { IMAGE_QUEUE } from '@/lib/queue';
import { redis } from '@/lib/redis';
import { prisma } from '@/lib/prisma';
import { openai } from '@/lib/openai';
import { uploadBase64Image } from '@/lib/s3';
import { logger } from '@/lib/logger';

async function generatePromptBundle(imagePrompt: string) {
  const resp = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{ role: 'user', content: `按以下JSON输出，不要markdown：{"imageDescription":"","ltxPrompt":"","wanPrompt":""}。\n要求：imageDescription中文100-200字客观描述。ltxPrompt中文20秒写实I2V，保留主体和场景，无字幕无屏幕文字无水印无UI。wanPrompt中文6秒简洁I2V，保留主体和场景，无字幕无屏幕文字无水印无UI。\n输入提示词:${imagePrompt}` }],
    response_format: { type: 'json_object' }
  });
  return JSON.parse(resp.choices[0]?.message?.content || '{}') as { imageDescription: string; ltxPrompt: string; wanPrompt: string };
}

new Worker(
  IMAGE_QUEUE,
  async (job) => {
    const dbJob = await prisma.generationJob.findUnique({ where: { id: job.data.jobId } });
    if (!dbJob) return;

    await prisma.generationJob.update({ where: { id: dbJob.id }, data: { status: 'processing' } });

    try {
      for (let i = 0; i < dbJob.count; i += 1) {
        const fullPrompt = `${dbJob.prompt}\n风格:${dbJob.style}\n画幅:${dbJob.aspectRatio}\n负面提示词:${dbJob.negativePrompt || '无'}`;
        const image = await openai.images.generate({
          model: 'gpt-image-1',
          prompt: fullPrompt,
          size: dbJob.aspectRatio === '1:1' ? '1024x1024' : dbJob.aspectRatio === '9:16' ? '1024x1792' : '1792x1024',
          quality: dbJob.quality as any,
          output_format: dbJob.outputFormat as any
        });

        const b64 = image.data?.[0]?.b64_json;
        if (!b64) throw new Error('生成失败: 无b64数据');
        const mime = dbJob.outputFormat === 'jpeg' ? 'image/jpeg' : dbJob.outputFormat === 'webp' ? 'image/webp' : 'image/png';
        const imageUrl = await uploadBase64Image(b64, mime);

        const created = await prisma.generatedImage.create({
          data: {
            userId: dbJob.userId,
            jobId: dbJob.id,
            imageUrl,
            thumbnailUrl: imageUrl,
            image2Prompt: dbJob.prompt,
            negativePrompt: dbJob.negativePrompt,
            aspectRatio: dbJob.aspectRatio,
            quality: dbJob.quality,
            style: dbJob.style,
            status: 'processing'
          }
        });

        const bundle = await generatePromptBundle(dbJob.prompt);
        await prisma.generatedImage.update({
          where: { id: created.id },
          data: {
            imageDescription: bundle.imageDescription,
            ltxPrompt: bundle.ltxPrompt,
            wanPrompt: bundle.wanPrompt,
            status: 'completed'
          }
        });

        await prisma.promptVersion.createMany({
          data: [
            { generatedImageId: created.id, type: 'image_description', content: bundle.imageDescription, versionNumber: 1, isCurrent: true },
            { generatedImageId: created.id, type: 'image2_prompt', content: dbJob.prompt, versionNumber: 1, isCurrent: true },
            { generatedImageId: created.id, type: 'ltx_prompt', content: bundle.ltxPrompt, versionNumber: 1, isCurrent: true },
            { generatedImageId: created.id, type: 'wan_prompt', content: bundle.wanPrompt, versionNumber: 1, isCurrent: true }
          ]
        });
      }

      await prisma.generationJob.update({ where: { id: dbJob.id }, data: { status: 'completed' } });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'unknown';
      await prisma.$transaction(async (tx) => {
        await tx.generationJob.update({ where: { id: dbJob.id }, data: { status: 'failed', errorMessage: msg } });
        await tx.user.update({ where: { id: dbJob.userId }, data: { credits: { increment: dbJob.creditCost } } });
        await tx.creditTransaction.create({ data: { userId: dbJob.userId, type: 'refund', amount: dbJob.creditCost, reason: '任务失败自动退款', relatedJobId: dbJob.id } });
        await tx.generationJob.update({ where: { id: dbJob.id }, data: { status: 'refunded' } });
      });
      logger.error('job failed', { jobId: dbJob.id, msg });
    }
  },
  { connection: redis }
);

logger.info('worker started');

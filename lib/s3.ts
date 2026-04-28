import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { randomUUID } from 'crypto';

const client = new S3Client({
  endpoint: process.env.S3_ENDPOINT,
  region: 'auto',
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || ''
  }
});

export async function uploadBase64Image(base64: string, contentType: string) {
  const ext = contentType.split('/')[1] || 'png';
  const key = `generated/${Date.now()}-${randomUUID()}.${ext}`;
  const body = Buffer.from(base64, 'base64');
  await client.send(new PutObjectCommand({ Bucket: process.env.S3_BUCKET, Key: key, Body: body, ContentType: contentType }));
  const base = process.env.S3_PUBLIC_BASE_URL;
  return `${base}/${key}`;
}

import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import ExcelJS from 'exceljs';

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const items = await prisma.generatedImage.findMany({ where: { userId: session.user.id }, orderBy: { createdAt: 'desc' } });

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('images');
  ws.columns = [
    { header: '图片URL', key: 'imageUrl', width: 30 },
    { header: '图片描述', key: 'imageDescription', width: 50 },
    { header: 'IMAGE2提示词', key: 'image2Prompt', width: 50 },
    { header: 'LTX2.3提示词', key: 'ltxPrompt', width: 50 },
    { header: 'WAN2.2提示词', key: 'wanPrompt', width: 50 },
    { header: '创建时间', key: 'createdAt', width: 24 }
  ];
  items.forEach((item) => ws.addRow(item as any));

  const buf = await wb.xlsx.writeBuffer();
  return new NextResponse(buf, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename="images.xlsx"'
    }
  });
}

import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';

async function main() {
  const adminPwd = await bcrypt.hash('Admin123456', 10);
  const userPwd = await bcrypt.hash('User123456', 10);

  await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    create: { email: 'admin@example.com', name: 'Admin', role: 'admin', credits: 10000, passwordHash: adminPwd },
    update: { role: 'admin', credits: 10000 }
  });

  await prisma.user.upsert({
    where: { email: 'user@example.com' },
    create: { email: 'user@example.com', name: 'User', role: 'user', credits: 300, passwordHash: userPwd },
    update: { credits: 300 }
  });
}

main().finally(async () => prisma.$disconnect());

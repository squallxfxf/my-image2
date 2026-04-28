import { prisma } from '@/lib/prisma';

export async function AdminDashboard() {
  const [users, jobs, transactions] = await Promise.all([
    prisma.user.findMany({ take: 20, orderBy: { createdAt: 'desc' } }),
    prisma.generationJob.findMany({ take: 20, orderBy: { createdAt: 'desc' }, include: { user: true, images: true } }),
    prisma.creditTransaction.findMany({ take: 20, orderBy: { createdAt: 'desc' }, include: { user: true } })
  ]);
  return (
    <div className="space-y-6">
      <section className="rounded bg-white p-4 shadow"><h2 className="font-semibold">用户</h2>{users.map(u=><p key={u.id} className="text-sm">{u.email} / {u.role} / credits:{u.credits}</p>)}</section>
      <section className="rounded bg-white p-4 shadow"><h2 className="font-semibold">任务</h2>{jobs.map(j=><p key={j.id} className="text-sm">{j.id} {j.status} 用户:{j.user.email} 图片:{j.images.length} 错误:{j.errorMessage || '-'}</p>)}</section>
      <section className="rounded bg-white p-4 shadow"><h2 className="font-semibold">积分流水</h2>{transactions.map(t=><p key={t.id} className="text-sm">{t.user.email} {t.type} {t.amount} {t.reason}</p>)}</section>
    </div>
  );
}

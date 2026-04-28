'use client';

export function CreditBalance({ credits }: { credits: number }) {
  return <div className="rounded bg-amber-100 px-3 py-2 text-sm">积分余额：{credits}</div>;
}

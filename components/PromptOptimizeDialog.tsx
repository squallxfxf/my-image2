'use client';

import { useState } from 'react';
import { PromptType } from '@/types/image';

export function PromptOptimizeDialog({ generatedImageId, targetType, currentContent, onApply }: { generatedImageId: string; targetType: PromptType; currentContent: string; onApply: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const [instruction, setInstruction] = useState('');
  const [candidate, setCandidate] = useState('');
  const optimize = async () => {
    const res = await fetch('/api/prompt/optimize', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ generatedImageId, targetType, userInstruction: instruction, currentContent }) });
    const data = await res.json();
    setCandidate(data.optimizedContent);
  };
  return (
    <div>
      <button className="rounded border px-2 py-1" onClick={() => setOpen(true)}>AI 优化</button>
      {open && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30"><div className="w-[600px] space-y-3 rounded bg-white p-4"><textarea className="h-24 w-full rounded border p-2" value={instruction} onChange={(e) => setInstruction(e.target.value)} placeholder="补充要求" /><button className="rounded bg-blue-600 px-3 py-1 text-white" onClick={optimize}>生成新版本</button><textarea className="h-40 w-full rounded border p-2" value={candidate} readOnly /><div className="flex gap-2"><button className="rounded bg-green-600 px-3 py-1 text-white" onClick={() => { onApply(candidate); setOpen(false); }}>替换当前内容</button><button className="rounded border px-3 py-1" onClick={() => setOpen(false)}>取消</button></div></div></div>}
    </div>
  );
}

'use client';

import { useState } from 'react';

export function PromptInputPanel({ onSubmit }: { onSubmit: (payload: any) => Promise<void> }) {
  const [form, setForm] = useState({ prompt: '', negativePrompt: '', style: 'realistic', aspectRatio: '1:1', count: 1, quality: 'medium', outputFormat: 'png' });
  return (
    <div className="space-y-3 rounded bg-white p-4 shadow">
      <textarea className="w-full rounded border p-2" placeholder="主提示词" value={form.prompt} onChange={(e) => setForm({ ...form, prompt: e.target.value })} />
      <textarea className="w-full rounded border p-2" placeholder="负面提示词" value={form.negativePrompt} onChange={(e) => setForm({ ...form, negativePrompt: e.target.value })} />
      <div className="grid grid-cols-2 gap-2 text-sm">
        <select className="rounded border p-2" value={form.style} onChange={(e) => setForm({ ...form, style: e.target.value })}><option value="realistic">realistic</option><option value="anime">anime</option></select>
        <select className="rounded border p-2" value={form.aspectRatio} onChange={(e) => setForm({ ...form, aspectRatio: e.target.value })}><option>1:1</option><option>9:16</option><option>16:9</option><option>4:3</option><option>3:4</option></select>
        <input className="rounded border p-2" type="number" min={1} max={4} value={form.count} onChange={(e) => setForm({ ...form, count: Number(e.target.value) })} />
        <select className="rounded border p-2" value={form.quality} onChange={(e) => setForm({ ...form, quality: e.target.value })}><option>low</option><option>medium</option><option>high</option><option>auto</option></select>
        <select className="rounded border p-2" value={form.outputFormat} onChange={(e) => setForm({ ...form, outputFormat: e.target.value })}><option>png</option><option>jpeg</option><option>webp</option></select>
      </div>
      <button onClick={() => onSubmit(form)} className="w-full rounded bg-blue-600 p-2 text-white">生成</button>
    </div>
  );
}

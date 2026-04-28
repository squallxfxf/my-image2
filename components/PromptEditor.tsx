'use client';

import { useState } from 'react';

export function PromptEditor({ value, onSave }: { value: string; onSave: (value: string) => Promise<void> }) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(value);
  return editing ? (
    <div className="space-y-2">
      <textarea className="w-full rounded border p-2" value={text} onChange={(e) => setText(e.target.value)} />
      <button className="rounded bg-green-600 px-3 py-1 text-white" onClick={async () => { await onSave(text); setEditing(false); }}>保存</button>
    </div>
  ) : (
    <div className="space-y-2">
      <p className="whitespace-pre-wrap text-sm">{value}</p>
      <div className="flex gap-2">
        <button className="rounded border px-2 py-1" onClick={() => navigator.clipboard.writeText(value)}>复制</button>
        <button className="rounded border px-2 py-1" onClick={() => setEditing(true)}>编辑</button>
      </div>
    </div>
  );
}

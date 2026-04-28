'use client';

export function PromptVersionHistory({ versions }: { versions: Array<{ versionNumber: number; content: string; createdAt: string }> }) {
  return <details><summary className="cursor-pointer text-sm text-blue-600">历史版本</summary><ul className="mt-2 space-y-2">{versions.map((v) => <li key={v.versionNumber} className="rounded border p-2 text-xs">v{v.versionNumber} {new Date(v.createdAt).toLocaleString()}<p>{v.content}</p></li>)}</ul></details>;
}

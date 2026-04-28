'use client';

import { GeneratedImageDTO } from '@/types/image';
import { ImagePreviewModal } from './ImagePreviewModal';
import { PromptTabs } from './PromptTabs';

export function GeneratedImageCard({ image, refresh }: { image: GeneratedImageDTO; refresh: () => Promise<void> }) {
  return (
    <div className="space-y-3 rounded bg-white p-4 shadow">
      <ImagePreviewModal imageUrl={image.imageUrl} />
      <div className="flex gap-2 text-sm">
        <a className="rounded border px-2 py-1" href={image.imageUrl} download>下载</a>
        <button className="rounded border px-2 py-1" onClick={() => navigator.clipboard.writeText(image.imageUrl)}>复制链接</button>
        <button className="rounded border px-2 py-1" onClick={async()=>{await fetch(`/api/images/${image.id}`,{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({isFavorite:!image.isFavorite})});await refresh();}}>{image.isFavorite ? '取消收藏' : '收藏'}</button>
      </div>
      <PromptTabs image={image} refresh={refresh} />
    </div>
  );
}

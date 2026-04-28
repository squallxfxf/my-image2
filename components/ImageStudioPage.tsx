'use client';

import { useEffect, useState } from 'react';
import { GeneratedImageDTO } from '@/types/image';
import { PromptInputPanel } from './PromptInputPanel';
import { GeneratedImageList } from './GeneratedImageList';

export function ImageStudioPage() {
  const [images, setImages] = useState<GeneratedImageDTO[]>([]);
  const [jobId, setJobId] = useState<string | null>(null);

  const loadImages = async () => {
    const res = await fetch('/api/images');
    const data = await res.json();
    setImages(data.items || []);
  };

  useEffect(() => { void loadImages(); }, []);
  useEffect(() => {
    if (!jobId) return;
    const timer = setInterval(async () => {
      const res = await fetch(`/api/jobs/${jobId}`);
      const data = await res.json();
      if (['completed', 'failed', 'refunded'].includes(data.status)) {
        clearInterval(timer);
        await loadImages();
      }
    }, 3000);
    return () => clearInterval(timer);
  }, [jobId]);

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-[360px_1fr]">
      <PromptInputPanel onSubmit={async(payload)=>{const res=await fetch('/api/generate/image',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});const data=await res.json();setJobId(data.jobId);}} />
      <GeneratedImageList images={images} refresh={loadImages} />
    </div>
  );
}

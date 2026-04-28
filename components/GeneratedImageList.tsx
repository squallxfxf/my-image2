'use client';

import { GeneratedImageDTO } from '@/types/image';
import { GeneratedImageCard } from './GeneratedImageCard';

export function GeneratedImageList({ images, refresh }: { images: GeneratedImageDTO[]; refresh: () => Promise<void> }) {
  return <div className="space-y-4">{images.map((img) => <GeneratedImageCard key={img.id} image={img} refresh={refresh} />)}</div>;
}

'use client';

import { useState } from 'react';

export function ImagePreviewModal({ imageUrl }: { imageUrl: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <img src={imageUrl} alt="generated" className="h-40 w-full cursor-zoom-in rounded object-cover" onClick={() => setOpen(true)} />
      {open && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70" onClick={() => setOpen(false)}><img src={imageUrl} alt="preview" className="max-h-[90vh] max-w-[90vw]" /></div>}
    </>
  );
}

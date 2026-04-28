'use client';

import { GeneratedImageDTO } from '@/types/image';
import { PromptEditor } from './PromptEditor';
import { PromptOptimizeDialog } from './PromptOptimizeDialog';

export function PromptTabs({ image, refresh }: { image: GeneratedImageDTO; refresh: () => Promise<void> }) {
  const patch = async (payload: any) => {
    await fetch(`/api/images/${image.id}`, { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) });
    await refresh();
  };
  return (
    <div className="space-y-4 rounded border p-2">
      <section><h4 className="font-medium">图片描述</h4><PromptEditor value={image.imageDescription || ''} onSave={(v)=>patch({ imageDescription: v })} /><PromptOptimizeDialog generatedImageId={image.id} targetType="image_description" currentContent={image.imageDescription || ''} onApply={(v)=>patch({ imageDescription: v })} /></section>
      <section><h4 className="font-medium">IMAGE2 提示词</h4><PromptEditor value={image.image2Prompt} onSave={(v)=>patch({ image2Prompt: v })} /><PromptOptimizeDialog generatedImageId={image.id} targetType="image2_prompt" currentContent={image.image2Prompt} onApply={(v)=>patch({ image2Prompt: v })} /></section>
      <section><h4 className="font-medium">LTX2.3 提示词</h4><PromptEditor value={image.ltxPrompt || ''} onSave={(v)=>patch({ ltxPrompt: v })} /><PromptOptimizeDialog generatedImageId={image.id} targetType="ltx_prompt" currentContent={image.ltxPrompt || ''} onApply={(v)=>patch({ ltxPrompt: v })} /></section>
      <section><h4 className="font-medium">WAN2.2 提示词</h4><PromptEditor value={image.wanPrompt || ''} onSave={(v)=>patch({ wanPrompt: v })} /><PromptOptimizeDialog generatedImageId={image.id} targetType="wan_prompt" currentContent={image.wanPrompt || ''} onApply={(v)=>patch({ wanPrompt: v })} /></section>
    </div>
  );
}

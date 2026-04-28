export type PromptType = 'image_description' | 'image2_prompt' | 'ltx_prompt' | 'wan_prompt';

export interface GeneratedImageDTO {
  id: string;
  imageUrl: string;
  imageDescription: string | null;
  image2Prompt: string;
  ltxPrompt: string | null;
  wanPrompt: string | null;
  isFavorite: boolean;
  createdAt: string;
}

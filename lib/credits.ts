const qualityMultiplier: Record<string, number> = { low: 1, medium: 2, high: 3, auto: 2 };
const ratioMultiplier: Record<string, number> = { '1:1': 1, '9:16': 2, '16:9': 2, '4:3': 1.5, '3:4': 1.5 };

export function calculateCredits(count: number, quality: string, aspectRatio: string) {
  return Math.ceil(count * (qualityMultiplier[quality] ?? 2) * (ratioMultiplier[aspectRatio] ?? 1));
}

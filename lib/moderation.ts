const blockedWords = ['未成年色情', '儿童色情', '暴恐', '血腥虐杀', '政治谣言', '名人换脸', '强奸'];

export function moderatePrompt(prompt: string) {
  const hit = blockedWords.find((w) => prompt.includes(w));
  return hit ? { blocked: true, reason: `命中敏感词: ${hit}` } : { blocked: false };
}

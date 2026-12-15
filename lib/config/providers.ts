export interface ExternalProviderStatus {
  backgroundRemovalConfigured: boolean;
  backgroundRemovalProvider: string | null;
  aiEnhanceConfigured: boolean;
  aiEnhanceProvider: string | null;
}

export function getServerProviderStatus(): ExternalProviderStatus {
  const bgProvider = process.env.BACKGROUND_REMOVAL_PROVIDER?.trim() || null;
  const bgKey = process.env.BACKGROUND_REMOVAL_API_KEY?.trim() || "";
  const aiProvider = process.env.AI_ENHANCE_PROVIDER?.trim() || null;
  const aiUrl = process.env.AI_ENHANCE_API_URL?.trim() || "";
  const aiKey = process.env.AI_ENHANCE_API_KEY?.trim() || "";

  return {
    backgroundRemovalConfigured: Boolean(bgProvider === "removebg" && bgKey),
    backgroundRemovalProvider: bgProvider === "removebg" && bgKey ? "remove.bg API" : null,
    aiEnhanceConfigured: Boolean(aiProvider === "custom_http" && aiUrl && aiKey),
    aiEnhanceProvider:
      aiProvider === "custom_http" && aiUrl && aiKey ? "Configured External AI API" : null,
  };
}

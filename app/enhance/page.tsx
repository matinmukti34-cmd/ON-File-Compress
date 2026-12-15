import type { Metadata } from "next";
import { EnhanceWorkspace } from "@/features/enhance/EnhanceWorkspace";
import { getServerProviderStatus } from "@/lib/config/providers";

export const metadata: Metadata = {
  title: "Photo Enhancer",
  description: "Apply real local pixel adjustments or configured external AI restoration.",
};

export default function EnhancePage() {
  const status = getServerProviderStatus();
  return (
    <EnhanceWorkspace
      aiConfigured={status.aiEnhanceConfigured}
      aiProviderLabel={status.aiEnhanceProvider}
    />
  );
}

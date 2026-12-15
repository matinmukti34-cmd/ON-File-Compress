import type { Metadata } from "next";
import { RemoveBackgroundWorkspace } from "@/features/background-removal/RemoveBackgroundWorkspace";
import { getServerProviderStatus } from "@/lib/config/providers";

export const metadata: Metadata = {
  title: "Background Remover",
  description: "Remove image backgrounds with a configured server-side segmentation API.",
};

export default function RemoveBackgroundPage() {
  const status = getServerProviderStatus();
  return (
    <RemoveBackgroundWorkspace
      configured={status.backgroundRemovalConfigured}
      providerLabel={status.backgroundRemovalProvider}
    />
  );
}

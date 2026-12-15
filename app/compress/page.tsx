import type { Metadata } from "next";
import { CompressWorkspace } from "@/features/compress/CompressWorkspace";

export const metadata: Metadata = {
  title: "Image Compressor",
  description: "Compress JPEG, PNG, WebP, and supported AVIF images locally in your browser.",
};

export default function CompressPage() {
  return <CompressWorkspace />;
}

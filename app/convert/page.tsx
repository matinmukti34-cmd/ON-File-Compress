import type { Metadata } from "next";
import { ConvertWorkspace } from "@/features/convert/ConvertWorkspace";

export const metadata: Metadata = {
  title: "Image Converter",
  description: "Convert PNG, JPEG, WebP, and supported AVIF images locally with alpha controls.",
};

export default function ConvertPage() {
  return <ConvertWorkspace />;
}

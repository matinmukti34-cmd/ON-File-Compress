import type { Metadata } from "next";
import { ResizeWorkspace } from "@/features/resize/ResizeWorkspace";

export const metadata: Metadata = {
  title: "Image Resizer",
  description: "Resize images by exact pixels or percentage locally in your browser.",
};

export default function ResizePage() {
  return <ResizeWorkspace />;
}

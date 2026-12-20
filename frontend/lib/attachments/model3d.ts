import type { ItemAttachment } from "~~/lib/api/types/data-contracts";

// 3D model formats that <model-viewer> can render directly.
const MODEL_EXTENSIONS = [".glb", ".gltf"];
const MODEL_MIME_TYPES = ["model/gltf-binary", "model/gltf+json"];

function hasModelExtension(value: string | undefined): boolean {
  if (!value) {
    return false;
  }
  const lower = value.toLowerCase().split("?")[0] ?? "";
  return MODEL_EXTENSIONS.some(ext => lower.endsWith(ext));
}

/**
 * Whether an attachment is a 3D model that can be previewed in the browser.
 * Detection is by MIME type, file name or stored path, because many browsers
 * upload .glb files as application/octet-stream.
 */
export function isModelAttachment(attachment: ItemAttachment): boolean {
  if (attachment.type === "photo" || attachment.mimeType === "link/url") {
    return false;
  }
  if (MODEL_MIME_TYPES.includes(attachment.mimeType?.toLowerCase())) {
    return true;
  }
  return hasModelExtension(attachment.title) || hasModelExtension(attachment.path);
}

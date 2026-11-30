// Prepares photos and PDFs for Claude: photos are shrunk on the phone, PDFs are size-checked.
import { t } from "./i18n.js";

export const MAX_SIDE = 1568;
export const MAX_PDF_BYTES = 10 * 1024 * 1024;
export const THUMB_SIDE = 480;

export function fitSize(w, h, max = MAX_SIDE) {
  const scale = Math.min(1, max / Math.max(w, h));
  return { w: Math.round(w * scale), h: Math.round(h * scale) };
}

export function checkPdf(sizeBytes) {
  return sizeBytes > MAX_PDF_BYTES ? t("err_pdf_too_big") : null;
}

function drawJpeg(image, max, quality) {
  const { w, h } = fitSize(image.width, image.height, max);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d").drawImage(image, 0, 0, w, h);
  return canvas.toDataURL("image/jpeg", quality);
}

export async function prepareImage(file) {
  const image = await createImageBitmap(file, { imageOrientation: "from-image" });
  const full = drawJpeg(image, MAX_SIDE, 0.85);
  const thumb = drawJpeg(image, THUMB_SIDE, 0.85);
  image.close?.();
  return { base64: full.split(",")[1], thumb };
}

export async function preparePdf(file) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return { base64: btoa(binary), name: file.name };
}

const isAttachable = (f) => !!f && (f.type === "application/pdf" || f.type?.startsWith("image/"));

// First photo or PDF in a paste or drop (a DataTransfer); null when there is none.
// Some browsers put a copied image only in `items`, not in `files`.
export function pickFile(data) {
  if (!data) return null;
  const fromFiles = Array.from(data.files ?? []).find(isAttachable);
  if (fromFiles) return fromFiles;
  for (const item of Array.from(data.items ?? [])) {
    if (item.kind !== "file") continue;
    const f = item.getAsFile();
    if (isAttachable(f)) return f;
  }
  return null;
}

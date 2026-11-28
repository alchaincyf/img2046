// Cloudflare Images 绑定（wrangler.jsonc 里的 images.binding = IMAGES），替代原先在 Vercel 上用的 sharp。
// Workers 里跑不了 sharp 这类原生模块；Images 绑定支持 PNG/JPEG/GIF/WebP/HEIC 等输入，输出 JPEG/PNG/GIF/WebP/AVIF。
import { getCloudflareContext } from '@opennextjs/cloudflare';

type ImageTransformer = {
  transform(options: Record<string, unknown>): ImageTransformer;
  output(options: { format: string; quality?: number }): Promise<{ response(): Response }>;
};
type ImagesBinding = { input(stream: ReadableStream<Uint8Array>): ImageTransformer };

const MIME: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
};

export function outputMime(format: string): string | undefined {
  return MIME[format.toLowerCase()];
}

export async function transformImage(
  data: ArrayBuffer | Uint8Array,
  format: string,
  options: { width?: number; height?: number; fit?: string; quality?: number } = {},
): Promise<Uint8Array> {
  const mime = outputMime(format);
  if (!mime) throw new Error(`Unsupported format: ${format}`);
  const { env } = getCloudflareContext();
  const images = (env as unknown as { IMAGES: ImagesBinding }).IMAGES;
  let image = images.input(new Blob([data as BlobPart]).stream());
  const { quality, ...transform } = options;
  if (transform.width || transform.height) image = image.transform(transform);
  const result = await image.output({ format: mime, ...(quality ? { quality } : {}) });
  return new Uint8Array(await result.response().arrayBuffer());
}

import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";

const contentTypes: Record<string, string> = {
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ filename: string }> },
) {
  const { filename } = await params;
  const type = contentTypes[extname(filename).toLowerCase()];
  if (!/^[a-z0-9][a-z0-9._-]*$/i.test(filename) || !type) {
    return new Response(null, { status: 404 });
  }
  try {
    const data = await readFile(join(process.cwd(), "..", "photos", filename));
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": type,
        "Cache-Control": "public, max-age=0, must-revalidate",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return new Response(null, { status: 404 });
    }
    throw error;
  }
}

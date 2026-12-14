import { readUploadedFile } from "@/lib/uploads";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(
  _request: Request,
  props: { params: Promise<{ path: string[] }> },
) {
  try {
    const { path: pathSegments } = await props.params;
    if (!pathSegments || pathSegments.length === 0) {
      return new NextResponse("File not found", { status: 404 });
    }

    const found = await readUploadedFile(pathSegments);
    if (!found) {
      return new NextResponse("File not found", { status: 404 });
    }

    return new NextResponse(new Uint8Array(found.buffer), {
      status: 200,
      headers: {
        "Content-Type": found.contentType,
        "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
      },
    });
  } catch (error) {
    console.error("Error serving uploaded file:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}

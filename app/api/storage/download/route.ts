import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { getServiceRoleClient } from "@/lib/supabase/service-role";

const STORAGE_BUCKET = process.env.NEXT_PUBLIC_STORAGE_BUCKET || "uploads";

/**
 * Storage 파일 다운로드
 * GET /api/storage/download?path={file_path}
 */
export async function GET(request: NextRequest) {
  try {
    // Clerk 인증 확인
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const path = searchParams.get("path");

    if (!path) {
      return NextResponse.json(
        { error: "Path parameter is required" },
        { status: 400 }
      );
    }

    // 사용자가 자신의 파일만 다운로드할 수 있도록 검증
    if (path !== userId && !path.startsWith(`${userId}/`)) {
      return NextResponse.json(
        { error: "Forbidden: Cannot download other user's files" },
        { status: 403 }
      );
    }

    const supabase = getServiceRoleClient();

    const { data, error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .download(path);

    if (error) {
      console.error("Storage download error:", error);
      return NextResponse.json(
        { error: "Failed to download file", details: error.message },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: "File not found" },
        { status: 404 }
      );
    }

    // 파일명 추출
    const fileName = path.split("/").pop() || "download";

    // Blob을 Response로 변환
    return new NextResponse(data, {
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition": `attachment; filename="${fileName}"`,
      },
    });
  } catch (error) {
    console.error("Storage download API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}


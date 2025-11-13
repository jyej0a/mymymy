import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { getServiceRoleClient } from "@/lib/supabase/service-role";

const STORAGE_BUCKET = process.env.NEXT_PUBLIC_STORAGE_BUCKET || "uploads";

/**
 * Storage 파일 목록 가져오기
 * GET /api/storage?path={user_id}
 */
export async function GET(request: NextRequest) {
  try {
    // Clerk 인증 확인
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const path = searchParams.get("path") || userId;

    // 사용자가 자신의 폴더만 접근할 수 있도록 검증
    if (path !== userId && !path.startsWith(`${userId}/`)) {
      return NextResponse.json(
        { error: "Forbidden: Cannot access other user's files" },
        { status: 403 }
      );
    }

    const supabase = getServiceRoleClient();

    const { data, error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .list(path, {
        limit: 100,
        offset: 0,
        sortBy: { column: "created_at", order: "desc" },
      });

    if (error) {
      console.error("Storage list error:", error);
      return NextResponse.json(
        { error: "Failed to list files", details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ files: data || [] });
  } catch (error) {
    console.error("Storage API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * Storage 파일 업로드
 * POST /api/storage
 * Body: FormData with 'file' field
 */
export async function POST(request: NextRequest) {
  try {
    // Clerk 인증 확인
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      );
    }

    // 파일명 생성
    const fileExt = file.name.split(".").pop();
    const fileName = `${Date.now()}-${Math.random()
      .toString(36)
      .substring(7)}.${fileExt}`;
    const filePath = `${userId}/${fileName}`;

    const supabase = getServiceRoleClient();

    // 파일을 Blob으로 변환하여 업로드
    const { data, error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type,
      });

    if (error) {
      console.error("Storage upload error:", error);
      return NextResponse.json(
        { error: "Failed to upload file", details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      path: data.path,
      name: fileName,
    });
  } catch (error) {
    console.error("Storage upload API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * Storage 파일 삭제
 * DELETE /api/storage?path={file_path}
 */
export async function DELETE(request: NextRequest) {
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

    // 사용자가 자신의 파일만 삭제할 수 있도록 검증
    if (path !== userId && !path.startsWith(`${userId}/`)) {
      return NextResponse.json(
        { error: "Forbidden: Cannot delete other user's files" },
        { status: 403 }
      );
    }

    const supabase = getServiceRoleClient();

    const { error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .remove([path]);

    if (error) {
      console.error("Storage delete error:", error);
      return NextResponse.json(
        { error: "Failed to delete file", details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Storage delete API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}


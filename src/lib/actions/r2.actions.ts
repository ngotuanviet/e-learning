"use server";

import { PutObjectCommand, DeleteObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { r2 } from "@/lib/r2";
import slugify from "slugify";

/**
 * Tạo presigned URL để client upload trực tiếp video lên Cloudflare R2 theo cấu trúc thư mục:
 * - Khóa học: courses/[course-slug]/intro/[timestamp]-[filename].[ext]
 * - Bài học: courses/[course-slug]/lessons/[lesson-slug]/[timestamp]-[filename].[ext]
 */
export async function getUploadVideoUrl(
  filename: string,
  fileType: string,
  folder?: string
) {
  try {
    const ext = filename.split(".").pop() || "mp4";
    const rawName = filename.substring(0, filename.lastIndexOf(".")) || filename;
    const cleanName = slugify(rawName, {
      lower: true,
      strict: true,
      trim: true,
    });

    // Chuẩn hóa đường dẫn thư mục
    const cleanFolder = folder
      ? folder
          .split("/")
          .map((part) => slugify(part, { lower: true, strict: true, trim: true }))
          .filter(Boolean)
          .join("/")
      : "videos";

    const uniqueKey = `${cleanFolder}/${Date.now()}-${cleanName}.${ext}`;

    const command = new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME!,
      Key: uniqueKey,
      ContentType: fileType || "video/mp4",
    });

    // Link upload presigned hết hạn sau 15 phút
    const uploadUrl = await getSignedUrl(r2, command, { expiresIn: 900 });

    const rawPublic = process.env.R2_PUBLIC_URL || "";
    const isPublicDomain =
      rawPublic.startsWith("https://pub-") ||
      (rawPublic.length > 0 && !rawPublic.includes("r2.cloudflarestorage.com"));

    const publicBase = isPublicDomain
      ? rawPublic.replace(/\/+$/, "")
      : `https://${process.env.R2_BUCKET_NAME}.${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`;

    const publicUrl = `${publicBase}/${uniqueKey}`;

    return {
      success: true,
      uploadUrl,
      publicUrl,
      key: uniqueKey,
    };
  } catch (error: any) {
    console.error("Lỗi getUploadVideoUrl:", error);
    return {
      success: false,
      message: error?.message || "Không thể tạo link upload video",
    };
  }
}

/**
 * Trích xuất S3 Key từ bất kỳ URL hoặc pathname nào
 */
function extractS3Key(videoUrlOrKey: string): string {
  let key = videoUrlOrKey;
  if (videoUrlOrKey.startsWith("http://") || videoUrlOrKey.startsWith("https://")) {
    try {
      const urlObj = new URL(videoUrlOrKey);
      let pathname = decodeURIComponent(urlObj.pathname.replace(/^\/+/, ""));
      const bucketName = process.env.R2_BUCKET_NAME || "";
      if (bucketName && pathname.startsWith(`${bucketName}/`)) {
        pathname = pathname.substring(bucketName.length + 1);
      }
      key = pathname;
    } catch {
      key = videoUrlOrKey;
    }
  }
  return key.split("?")[0];
}

/**
 * Tạo link phát video an toàn cho học viên:
 * - Nếu là link YouTube: giữ nguyên.
 * - Nếu là link public Cloudflare R2 (pub-xxx.r2.dev): giữ nguyên.
 * - Nếu là file R2 private: tự động ký Signed URL (có hiệu lực 24h, hỗ trợ streaming tua video Range 206).
 */
export async function getVideoPlaybackUrl(videoUrlOrKey: string): Promise<string> {
  if (!videoUrlOrKey) return "";

  // 1. YouTube link
  if (videoUrlOrKey.includes("youtube.com") || videoUrlOrKey.includes("youtu.be")) {
    return videoUrlOrKey;
  }

  // 2. Public R2 domain đã hoạt động (bắt đầu bằng pub- hoặc custom domain khác r2.cloudflarestorage.com)
  if (videoUrlOrKey.includes(".r2.dev") && videoUrlOrKey.includes("pub-")) {
    return videoUrlOrKey;
  }

  // 3. File R2 private hoặc endpoint r2.cloudflarestorage.com: sinh Signed URL xem video
  if (
    videoUrlOrKey.includes("r2.cloudflarestorage.com") ||
    videoUrlOrKey.includes("courses/") ||
    videoUrlOrKey.includes("videos/") ||
    videoUrlOrKey.includes(".mp4") ||
    videoUrlOrKey.includes(".webm")
  ) {
    try {
      const key = extractS3Key(videoUrlOrKey);

      const command = new GetObjectCommand({
        Bucket: process.env.R2_BUCKET_NAME!,
        Key: key,
      });

      // Tạo Signed URL xem video trong 24 giờ
      const signedUrl = await getSignedUrl(r2, command, { expiresIn: 86400 });
      return signedUrl;
    } catch (error) {
      console.error("Lỗi sinh link phát video R2:", error);
      return videoUrlOrKey;
    }
  }

  return videoUrlOrKey;
}

/**
 * Xóa video trên Cloudflare R2
 */
export async function deleteVideoFromR2(fileUrlOrKey: string) {
  try {
    const key = extractS3Key(fileUrlOrKey);

    const command = new DeleteObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME!,
      Key: key,
    });

    await r2.send(command);
    return { success: true };
  } catch (error: any) {
    console.error("Lỗi deleteVideoFromR2:", error);
    return { success: false, message: error?.message };
  }
}

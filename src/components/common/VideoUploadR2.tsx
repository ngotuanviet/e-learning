'use client';

import React, { useRef, useState } from 'react';
import { getUploadVideoUrl } from '@/lib/actions/r2.actions';
import { Button } from '@/components/ui/button';
import { Upload, Film, Loader2, X } from 'lucide-react';
import { toast } from 'react-toastify';

interface VideoUploadR2Props {
  value?: string;
  onChange: (url: string) => void;
  onDurationChange?: (duration: number) => void;
  folder?: string;
}

export const VideoUploadR2: React.FC<VideoUploadR2Props> = ({
  value,
  onChange,
  onDurationChange,
  folder,
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [fileName, setFileName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Chỉ nhận video
    if (!file.type.startsWith('video/')) {
      toast.error('Vui lòng chọn file định dạng video (.mp4, .webm, .mov)');
      return;
    }

    setFileName(file.name);
    setIsUploading(true);
    setProgress(0);

    // Tự động lấy thời lượng video bằng HTML5 Video element
    if (onDurationChange) {
      try {
        const videoElement = document.createElement('video');
        videoElement.preload = 'metadata';
        videoElement.src = URL.createObjectURL(file);
        videoElement.onloadedmetadata = () => {
          URL.revokeObjectURL(videoElement.src);
          const durationInMinutes = Math.round(videoElement.duration / 60) || 1;
          onDurationChange(durationInMinutes);
        };
      } catch (err) {
        console.error('Không thể đọc metadata video:', err);
      }
    }

    try {
      // 1. Lấy presigned URL từ server
      const res = await getUploadVideoUrl(file.name, file.type, folder);
      if (!res.success || !res.uploadUrl || !res.publicUrl) {
        throw new Error(res.message || 'Không thể tạo link upload');
      }

      // 2. Upload file trực tiếp lên Cloudflare R2 qua XMLHttpRequest để có progress
      const xhr = new XMLHttpRequest();
      xhr.open('PUT', res.uploadUrl, true);
      xhr.setRequestHeader('Content-Type', file.type);

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const percentComplete = Math.round((event.loaded / event.total) * 100);
          setProgress(percentComplete);
        }
      };

      xhr.onload = () => {
        setIsUploading(false);
        if (xhr.status >= 200 && xhr.status < 300) {
          toast.success('Tải video lên Cloudflare R2 thành công!');
          onChange(res.publicUrl);
        } else {
          toast.error(`Upload thất bại (HTTP ${xhr.status}). Vui lòng kiểm tra CORS trên Cloudflare R2.`);
        }
      };

      xhr.onerror = () => {
        setIsUploading(false);
        toast.error('Lỗi kết nối khi tải video. Hãy chắc chắn đã bật CORS cho localhost trên Cloudflare R2.');
      };

      xhr.send(file);
    } catch (error: any) {
      setIsUploading(false);
      toast.error(error.message || 'Lỗi khi tải video lên Cloudflare R2');
    }
  };

  const handleClear = () => {
    onChange('');
    setFileName('');
    setProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="w-full space-y-2">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="video/mp4,video/webm,video/ogg,video/quicktime"
        className="hidden"
      />

      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="outline"
          disabled={isUploading}
          onClick={() => fileInputRef.current?.click()}
          className="cursor-pointer flex items-center gap-2 text-sm"
        >
          {isUploading ? (
            <Loader2 className="w-4 h-4 animate-spin text-primary" />
          ) : (
            <Upload className="w-4 h-4" />
          )}
          {isUploading ? `Đang tải lên (${progress}%)...` : 'Tải video lên R2'}
        </Button>

        {value && !isUploading && (
          <div className="flex items-center gap-2 text-xs text-green-600 dark:text-green-400 bg-green-500/10 px-3 py-1.5 rounded-md truncate max-w-[280px]">
            <Film className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{value}</span>
            <button
              type="button"
              onClick={handleClear}
              className="text-muted-foreground hover:text-destructive cursor-pointer ml-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {isUploading && (
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span className="truncate max-w-[200px]">{fileName}</span>
            <span>{progress}%</span>
          </div>
          <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-200 rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoUploadR2;


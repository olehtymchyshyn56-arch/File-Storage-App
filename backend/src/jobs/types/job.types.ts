export enum JobType {
  IMAGE_COMPRESSION = 'image_compression',
  IMAGE_THUMBNAIL = 'image_thumbnail',
  VIDEO_COMPRESSION = 'video_compression',
  VIDEO_THUMBNAIL = 'video_thumbnail',
  FILE_SCAN = 'file_scan',
}

export enum JobStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
}

export interface BaseJobData {
  fileId: string;
  userId: string;
  originalPath: string;
}

export interface ImageCompressionJobData extends BaseJobData {
  type: JobType.IMAGE_COMPRESSION;
  quality: number; // 1-100
  maxWidth?: number;
  maxHeight?: number;
  format?: 'jpeg' | 'png' | 'webp';
}

export interface ImageThumbnailJobData extends BaseJobData {
  type: JobType.IMAGE_THUMBNAIL;
  sizes: Array<{
    width: number;
    height: number;
    suffix: string; // e.g., '_thumb', '_small', '_medium'
  }>;
}

export interface VideoCompressionJobData extends BaseJobData {
  type: JobType.VIDEO_COMPRESSION;
  quality: 'low' | 'medium' | 'high';
  maxWidth?: number;
  maxHeight?: number;
  bitrate?: string; // e.g., '1000k'
}

export interface VideoThumbnailJobData extends BaseJobData {
  type: JobType.VIDEO_THUMBNAIL;
  timeOffset: number; // seconds from start
  sizes: Array<{
    width: number;
    height: number;
    suffix: string;
  }>;
}

export interface FileScanJobData extends BaseJobData {
  type: JobType.FILE_SCAN;
  scanType: 'virus' | 'malware' | 'content';
}

export type JobData =
  | ImageCompressionJobData
  | ImageThumbnailJobData
  | VideoCompressionJobData
  | VideoThumbnailJobData
  | FileScanJobData;

export interface JobResult {
  success: boolean;
  outputPath?: string;
  outputPaths?: string[]; // for multiple outputs (thumbnails)
  error?: string;
  metadata?: {
    originalSize: number;
    compressedSize?: number;
    compressionRatio?: number;
    processingTime: number;
    [key: string]: any;
  };
}

export interface JobProgress {
  jobId: string;
  status: JobStatus;
  progress: number; // 0-100
  message?: string;
  result?: JobResult;
  error?: string;
  createdAt: Date;
  updatedAt: Date;
}

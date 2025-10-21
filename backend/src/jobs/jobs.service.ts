import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import type { Queue, Job } from 'bull';
import { PrismaService } from '../prisma/prisma.service';
import {
  JobType,
  JobStatus,
  JobProgress,
  JobResult,
  ImageCompressionJobData,
  ImageThumbnailJobData,
  VideoCompressionJobData,
  VideoThumbnailJobData,
  FileScanJobData,
} from './types/job.types';

function safeJsonParse(jsonString: string): JobResult | undefined {
  try {
    return JSON.parse(jsonString) as JobResult;
  } catch {
    return undefined;
  }
}

@Injectable()
export class JobsService {
  constructor(
    @InjectQueue('image-processing') private imageQueue: Queue,
    @InjectQueue('video-processing') private videoQueue: Queue,
    @InjectQueue('file-processing') private fileQueue: Queue,
    private prisma: PrismaService,
  ) {}

  async addImageCompressionJob(
    fileId: string,
    userId: string,
    originalPath: string,
    options: {
      quality?: number;
      maxWidth?: number;
      maxHeight?: number;
      format?: 'jpeg' | 'png' | 'webp';
    } = {},
  ): Promise<Job<ImageCompressionJobData>> {
    const jobData: ImageCompressionJobData = {
      type: JobType.IMAGE_COMPRESSION,
      fileId,
      userId,
      originalPath,
      quality: options.quality || 80,
      maxWidth: options.maxWidth,
      maxHeight: options.maxHeight,
      format: options.format || 'jpeg',
    };

    const job = await this.imageQueue.add(JobType.IMAGE_COMPRESSION, jobData, {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 2000,
      },
      removeOnComplete: 10,
      removeOnFail: 5,
    });

    await this.saveJobProgress(
      job.id.toString(),
      fileId,
      userId,
      JobStatus.PENDING,
    );

    return job;
  }

  async addImageThumbnailJob(
    fileId: string,
    userId: string,
    originalPath: string,
    sizes: Array<{ width: number; height: number; suffix: string }>,
  ): Promise<Job<ImageThumbnailJobData>> {
    const jobData: ImageThumbnailJobData = {
      type: JobType.IMAGE_THUMBNAIL,
      fileId,
      userId,
      originalPath,
      sizes,
    };

    const job = await this.imageQueue.add(JobType.IMAGE_THUMBNAIL, jobData, {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 2000,
      },
      removeOnComplete: 10,
      removeOnFail: 5,
    });

    await this.saveJobProgress(
      job.id.toString(),
      fileId,
      userId,
      JobStatus.PENDING,
    );

    return job;
  }

  async addVideoCompressionJob(
    fileId: string,
    userId: string,
    originalPath: string,
    options: {
      quality?: 'low' | 'medium' | 'high';
      maxWidth?: number;
      maxHeight?: number;
      bitrate?: string;
    } = {},
  ): Promise<Job<VideoCompressionJobData>> {
    const jobData: VideoCompressionJobData = {
      type: JobType.VIDEO_COMPRESSION,
      fileId,
      userId,
      originalPath,
      quality: options.quality || 'medium',
      maxWidth: options.maxWidth,
      maxHeight: options.maxHeight,
      bitrate: options.bitrate,
    };

    const job = await this.videoQueue.add(JobType.VIDEO_COMPRESSION, jobData, {
      attempts: 2,
      backoff: {
        type: 'exponential',
        delay: 5000,
      },
      removeOnComplete: 5,
      removeOnFail: 3,
    });

    await this.saveJobProgress(
      job.id.toString(),
      fileId,
      userId,
      JobStatus.PENDING,
    );

    return job;
  }

  async addVideoThumbnailJob(
    fileId: string,
    userId: string,
    originalPath: string,
    timeOffset: number,
    sizes: Array<{ width: number; height: number; suffix: string }>,
  ): Promise<Job<VideoThumbnailJobData>> {
    const jobData: VideoThumbnailJobData = {
      type: JobType.VIDEO_THUMBNAIL,
      fileId,
      userId,
      originalPath,
      timeOffset,
      sizes,
    };

    const job = await this.videoQueue.add(JobType.VIDEO_THUMBNAIL, jobData, {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 2000,
      },
      removeOnComplete: 10,
      removeOnFail: 5,
    });

    await this.saveJobProgress(
      job.id.toString(),
      fileId,
      userId,
      JobStatus.PENDING,
    );

    return job;
  }

  async addFileScanJob(
    fileId: string,
    userId: string,
    originalPath: string,
    scanType: 'virus' | 'malware' | 'content' = 'virus',
  ): Promise<Job<FileScanJobData>> {
    const jobData: FileScanJobData = {
      type: JobType.FILE_SCAN,
      fileId,
      userId,
      originalPath,
      scanType,
    };

    const job = await this.fileQueue.add(JobType.FILE_SCAN, jobData, {
      attempts: 2,
      backoff: {
        type: 'exponential',
        delay: 3000,
      },
      removeOnComplete: 20,
      removeOnFail: 10,
    });

    await this.saveJobProgress(
      job.id.toString(),
      fileId,
      userId,
      JobStatus.PENDING,
    );

    return job;
  }

  async getJobStatus(jobId: string): Promise<JobProgress | null> {
    const jobProgress = await this.prisma.jobProgress.findUnique({
      where: { jobId },
    });

    if (!jobProgress) {
      return null;
    }

    return {
      jobId: jobProgress.jobId,
      status: jobProgress.status as JobStatus,
      progress: jobProgress.progress,
      message: jobProgress.message || undefined,
      result: jobProgress.result
        ? safeJsonParse(jobProgress.result)
        : undefined,
      error: jobProgress.error || undefined,
      createdAt: jobProgress.createdAt,
      updatedAt: jobProgress.updatedAt,
    };
  }

  async getUserJobs(
    userId: string,
    limit = 50,
    offset = 0,
  ): Promise<JobProgress[]> {
    const jobProgresses = await this.prisma.jobProgress.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });

    return jobProgresses.map((job) => ({
      jobId: job.jobId,
      status: job.status as JobStatus,
      progress: job.progress,
      message: job.message || undefined,
      result: job.result ? safeJsonParse(job.result) : undefined,
      error: job.error || undefined,
      createdAt: job.createdAt,
      updatedAt: job.updatedAt,
    }));
  }

  async cancelJob(jobId: string, userId: string): Promise<boolean> {
    const jobProgress = await this.prisma.jobProgress.findFirst({
      where: { jobId, userId },
    });

    if (!jobProgress) {
      return false;
    }

    const queues = [this.imageQueue, this.videoQueue, this.fileQueue];
    for (const queue of queues) {
      const job = await queue.getJob(jobId);
      if (job) {
        await job.remove();
        break;
      }
    }

    await this.prisma.jobProgress.update({
      where: { jobId },
      data: {
        status: JobStatus.CANCELLED,
        updatedAt: new Date(),
      },
    });

    return true;
  }

  private async saveJobProgress(
    jobId: string,
    fileId: string,
    userId: string,
    status: JobStatus,
  ): Promise<void> {
    await this.prisma.jobProgress.upsert({
      where: { jobId },
      update: {
        status,
        updatedAt: new Date(),
      },
      create: {
        jobId,
        fileId,
        userId,
        status,
        progress: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });
  }

  async updateJobProgress(
    jobId: string,
    status: JobStatus,
    progress: number,
    message?: string,
    result?: unknown,
    error?: string,
  ): Promise<void> {
    await this.prisma.jobProgress.update({
      where: { jobId },
      data: {
        status,
        progress,
        message,
        result: result ? JSON.stringify(result) : null,
        error,
        updatedAt: new Date(),
      },
    });
  }

  async getQueueStats(): Promise<{
    imageProcessing: unknown;
    videoProcessing: unknown;
    fileProcessing: unknown;
  }> {
    const [imageStats, videoStats, fileStats] = await Promise.all([
      this.imageQueue.getJobCounts(),
      this.videoQueue.getJobCounts(),
      this.fileQueue.getJobCounts(),
    ]);

    return {
      imageProcessing: imageStats,
      videoProcessing: videoStats,
      fileProcessing: fileStats,
    };
  }
}

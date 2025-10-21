import { Process, Processor } from '@nestjs/bull';
import type { Job } from 'bull';
import ffmpeg from 'fluent-ffmpeg';
import * as fs from 'fs';
import * as path from 'path';
import {
  VideoCompressionJobData,
  VideoThumbnailJobData,
  JobResult,
  JobType,
} from '../types/job.types';

@Processor('video-processing')
export class VideoProcessor {
  @Process(JobType.VIDEO_COMPRESSION)
  async handleVideoCompression(
    job: Job<VideoCompressionJobData>,
  ): Promise<JobResult> {
    const startTime = Date.now();
    const { originalPath, quality, maxWidth, maxHeight, bitrate } = job.data;

    try {
      if (!fs.existsSync(originalPath)) {
        throw new Error(`Файл не знайдений: ${originalPath}`);
      }

      const originalStats = fs.statSync(originalPath);
      const originalSize = originalStats.size;

      const outputDir = path.dirname(originalPath);
      const originalName = path.basename(
        originalPath,
        path.extname(originalPath),
      );
      const outputPath = path.join(outputDir, `${originalName}_compressed.mp4`);

      let videoBitrate = bitrate;
      let audioBitrate = '128k';

      switch (quality) {
        case 'low':
          videoBitrate = videoBitrate || '500k';
          audioBitrate = '96k';
          break;
        case 'medium':
          videoBitrate = videoBitrate || '1000k';
          audioBitrate = '128k';
          break;
        case 'high':
          videoBitrate = videoBitrate || '2000k';
          audioBitrate = '192k';
          break;
        default:
          videoBitrate = videoBitrate || '1000k';
      }

      await new Promise<void>((resolve, reject) => {
        let command = ffmpeg(originalPath)
          .videoCodec('libx264')
          .audioCodec('aac')
          .videoBitrate(videoBitrate)
          .audioBitrate(audioBitrate)
          .format('mp4');

        if (maxWidth || maxHeight) {
          command = command.size(`${maxWidth || '?'}x${maxHeight || '?'}`);
        }

        command
          .on('end', () => resolve())
          .on('error', (err) => reject(err))
          .on('progress', (progress) => {
            const progressPercent = Math.round(progress.percent || 0);
            void job.progress(progressPercent);
          })
          .save(outputPath);
      });

      const compressedStats = fs.statSync(outputPath);
      const compressedSize = compressedStats.size;
      const compressionRatio =
        ((originalSize - compressedSize) / originalSize) * 100;

      const processingTime = Date.now() - startTime;

      return {
        success: true,
        outputPath,
        metadata: {
          originalSize,
          compressedSize,
          compressionRatio,
          processingTime,
          quality,
          videoBitrate,
          audioBitrate,
        },
      };
    } catch (error) {
      const processingTime = Date.now() - startTime;
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        metadata: {
          originalSize: 0,
          processingTime,
        },
      };
    }
  }

  @Process(JobType.VIDEO_THUMBNAIL)
  async handleVideoThumbnail(
    job: Job<VideoThumbnailJobData>,
  ): Promise<JobResult> {
    const startTime = Date.now();
    const { originalPath, timeOffset, sizes } = job.data;

    try {
      if (!fs.existsSync(originalPath)) {
        throw new Error(`File not found: ${originalPath}`);
      }

      const originalStats = fs.statSync(originalPath);
      const originalSize = originalStats.size;

      const outputPaths: string[] = [];
      const outputDir = path.dirname(originalPath);
      const originalName = path.basename(
        originalPath,
        path.extname(originalPath),
      );

      for (const size of sizes) {
        const outputPath = path.join(
          outputDir,
          `${originalName}${size.suffix}.jpg`,
        );

        await new Promise<void>((resolve, reject) => {
          ffmpeg(originalPath)
            .seekInput(timeOffset)
            .frames(1)
            .size(`${size.width}x${size.height}`)
            .format('image2')
            .on('end', () => resolve())
            .on('error', (err) => reject(err))
            .save(outputPath);
        });

        outputPaths.push(outputPath);
      }

      const processingTime = Date.now() - startTime;

      return {
        success: true,
        outputPaths,
        metadata: {
          originalSize,
          processingTime,
          thumbnailCount: sizes.length,
          timeOffset,
        },
      };
    } catch (error) {
      const processingTime = Date.now() - startTime;
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        metadata: {
          originalSize: 0,
          processingTime,
        },
      };
    }
  }
}

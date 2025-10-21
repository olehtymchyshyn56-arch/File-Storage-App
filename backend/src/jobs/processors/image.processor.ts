import { Process, Processor } from '@nestjs/bull';
import type { Job } from 'bull';
import sharp from 'sharp';
import * as fs from 'fs';
import * as path from 'path';
import {
  ImageCompressionJobData,
  ImageThumbnailJobData,
  JobResult,
  JobType,
} from '../types/job.types';

@Processor('image-processing')
export class ImageProcessor {
  @Process(JobType.IMAGE_COMPRESSION)
  async handleImageCompression(
    job: Job<ImageCompressionJobData>,
  ): Promise<JobResult> {
    const startTime = Date.now();
    const { originalPath, quality, maxWidth, maxHeight, format } = job.data;

    try {
      if (!fs.existsSync(originalPath)) {
        throw new Error(`File not found: ${originalPath}`);
      }

      const originalStats = fs.statSync(originalPath);
      const originalSize = originalStats.size;

      const outputDir = path.dirname(originalPath);
      const originalName = path.basename(
        originalPath,
        path.extname(originalPath),
      );
      const outputExtension = format || 'jpeg';
      const outputPath = path.join(
        outputDir,
        `${originalName}_compressed.${outputExtension}`,
      );

      let sharpInstance = sharp(originalPath);

      if (maxWidth || maxHeight) {
        sharpInstance = sharpInstance.resize(maxWidth, maxHeight, {
          fit: 'inside',
          withoutEnlargement: true,
        });
      }

      switch (outputExtension) {
        case 'jpeg':
          sharpInstance = sharpInstance.jpeg({ quality });
          break;
        case 'png':
          sharpInstance = sharpInstance.png({ quality });
          break;
        case 'webp':
          sharpInstance = sharpInstance.webp({ quality });
          break;
        default:
          sharpInstance = sharpInstance.jpeg({ quality });
      }

      await sharpInstance.toFile(outputPath);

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
          format: outputExtension,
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

  @Process(JobType.IMAGE_THUMBNAIL)
  async handleImageThumbnail(
    job: Job<ImageThumbnailJobData>,
  ): Promise<JobResult> {
    const startTime = Date.now();
    const { originalPath, sizes } = job.data;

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

        await sharp(originalPath)
          .resize(size.width, size.height, {
            fit: 'cover',
            position: 'center',
          })
          .jpeg({ quality: 85 })
          .toFile(outputPath);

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

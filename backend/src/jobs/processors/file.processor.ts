import { Process, Processor } from '@nestjs/bull';
import type { Job } from 'bull';
import * as fs from 'fs';
import { FileScanJobData, JobResult, JobType } from '../types/job.types';

@Processor('file-processing')
export class FileProcessor {
  @Process(JobType.FILE_SCAN)
  async handleFileScan(job: Job<FileScanJobData>): Promise<JobResult> {
    const startTime = Date.now();
    const { originalPath, scanType } = job.data;

    try {
      if (!fs.existsSync(originalPath)) {
        throw new Error(`File not found: ${originalPath}`);
      }

      const fileStats = fs.statSync(originalPath);
      const fileSize = fileStats.size;

      await this.simulateFileScan(originalPath, scanType, job);

      const processingTime = Date.now() - startTime;

      return {
        success: true,
        metadata: {
          originalSize: fileSize,
          processingTime,
          scanType,
          scanResult: 'clean',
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
          scanType,
        },
      };
    }
  }

  private async simulateFileScan(
    filePath: string,
    scanType: string,
    job: Job<FileScanJobData>,
  ): Promise<void> {
    const steps = [
      'Initializing scanner...',
      'Reading file...',
      'Analyzing content...',
      'Checking for harmful code...',
      'Ending scan...',
    ];

    for (let i = 0; i < steps.length; i++) {
      const progress = Math.round(((i + 1) / steps.length) * 100);
      void job.progress(progress);

      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }
}

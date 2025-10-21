import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Param,
  UseGuards,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { JobsService } from './jobs.service';
import {
  CreateImageCompressionJobDto,
  CreateImageThumbnailJobDto,
  CreateVideoCompressionJobDto,
  CreateVideoThumbnailJobDto,
  CreateFileScanJobDto,
} from './dto/create-job.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { User } from '../common/decorators/user.decorator';
import { FilesService } from '../files/files.service';

interface JobResponse {
  jobId: string | number;
  status: string;
  message: string;
}

interface JobStatus {
  jobId: string | number;
  status: string;
  progress: number;
  result?: unknown;
  error?: string;
}

@ApiTags('jobs')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('jobs')
export class JobsController {
  constructor(
    private readonly jobsService: JobsService,
    private readonly filesService: FilesService,
  ) {}

  @Post('image/compress')
  @ApiOperation({ summary: 'Create image compression job' })
  @ApiResponse({ status: 201, description: 'Job created' })
  @ApiResponse({ status: 400, description: 'Invalid data' })
  @ApiResponse({ status: 404, description: 'File not found' })
  async createImageCompressionJob(
    @Body() createJobDto: CreateImageCompressionJobDto,
    @User('userId') userId: string,
  ): Promise<JobResponse> {
    const file = await this.filesService.findOne(createJobDto.fileId, userId);
    if (!file.mimetype.startsWith('image/')) {
      throw new Error('File is not an image');
    }

    const job = await this.jobsService.addImageCompressionJob(
      createJobDto.fileId,
      userId,
      file.path,
      {
        quality: createJobDto.quality,
        maxWidth: createJobDto.maxWidth,
        maxHeight: createJobDto.maxHeight,
        format: createJobDto.format,
      },
    );

    return {
      jobId: job.id,
      status: 'pending',
      message: 'Image compression job created',
    };
  }

  @Post('image/thumbnails')
  @ApiOperation({ summary: 'Create image thumbnail job' })
  @ApiResponse({ status: 201, description: 'Job created' })
  @ApiResponse({ status: 400, description: 'Invalid data' })
  @ApiResponse({ status: 404, description: 'File not found' })
  async createImageThumbnailJob(
    @Body() createJobDto: CreateImageThumbnailJobDto,
    @User('userId') userId: string,
  ): Promise<JobResponse> {
    const file = await this.filesService.findOne(createJobDto.fileId, userId);

    if (!file.mimetype.startsWith('image/')) {
      throw new Error('File is not an image');
    }

    const job = await this.jobsService.addImageThumbnailJob(
      createJobDto.fileId,
      userId,
      file.path,
      createJobDto.sizes,
    );

    return {
      jobId: job.id,
      status: 'pending',
      message: 'Image thumbnail job created',
    };
  }

  @Post('video/compress')
  @ApiOperation({ summary: 'Create video compression job' })
  @ApiResponse({ status: 201, description: 'Job created' })
  @ApiResponse({ status: 400, description: 'Invalid data' })
  @ApiResponse({ status: 404, description: 'File not found' })
  async createVideoCompressionJob(
    @Body() createJobDto: CreateVideoCompressionJobDto,
    @User('userId') userId: string,
  ): Promise<JobResponse> {
    const file = await this.filesService.findOne(createJobDto.fileId, userId);
    if (!file.mimetype.startsWith('video/')) {
      throw new Error('File is not a video');
    }

    const job = await this.jobsService.addVideoCompressionJob(
      createJobDto.fileId,
      userId,
      file.path,
      {
        quality: createJobDto.quality,
        maxWidth: createJobDto.maxWidth,
        maxHeight: createJobDto.maxHeight,
        bitrate: createJobDto.bitrate,
      },
    );

    return {
      jobId: job.id,
      status: 'pending',
      message: 'Video compression job created',
    };
  }

  @Post('video/thumbnails')
  @ApiOperation({ summary: 'Create video thumbnail job' })
  @ApiResponse({ status: 201, description: 'Job created' })
  @ApiResponse({ status: 400, description: 'Invalid data' })
  @ApiResponse({ status: 404, description: 'File not found' })
  async createVideoThumbnailJob(
    @Body() createJobDto: CreateVideoThumbnailJobDto,
    @User('userId') userId: string,
  ): Promise<JobResponse> {
    const file = await this.filesService.findOne(createJobDto.fileId, userId);
    if (!file.mimetype.startsWith('video/')) {
      throw new Error('File is not a video');
    }

    const job = await this.jobsService.addVideoThumbnailJob(
      createJobDto.fileId,
      userId,
      file.path,
      createJobDto.timeOffset,
      createJobDto.sizes,
    );

    return {
      jobId: job.id,
      status: 'pending',
      message: 'Video thumbnail job created',
    };
  }

  @Post('file/scan')
  @ApiOperation({ summary: 'Create file scan job' })
  @ApiResponse({ status: 201, description: 'Job created' })
  @ApiResponse({ status: 400, description: 'Invalid data' })
  @ApiResponse({ status: 404, description: 'File not found' })
  async createFileScanJob(
    @Body() createJobDto: CreateFileScanJobDto,
    @User('userId') userId: string,
  ): Promise<JobResponse> {
    const file = await this.filesService.findOne(createJobDto.fileId, userId);

    const job = await this.jobsService.addFileScanJob(
      createJobDto.fileId,
      userId,
      file.path,
      createJobDto.scanType,
    );

    return {
      jobId: job.id,
      status: 'pending',
      message: 'File scan job created',
    };
  }

  @Get()
  @ApiOperation({ summary: 'Get user jobs list' })
  @ApiQuery({
    name: 'limit',
    description: 'Number of jobs per page',
    required: false,
    example: '50',
  })
  @ApiQuery({
    name: 'offset',
    description: 'Offset for pagination',
    required: false,
    example: '0',
  })
  @ApiResponse({ status: 200, description: 'User jobs list obtained' })
  async getUserJobs(
    @User('userId') userId: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ): Promise<JobStatus[]> {
    const limitNum = limit ? parseInt(limit, 10) : 50;
    const offsetNum = offset ? parseInt(offset, 10) : 0;

    return this.jobsService.getUserJobs(userId, limitNum, offsetNum);
  }

  @Get(':jobId')
  @ApiOperation({ summary: 'Get job status' })
  @ApiParam({ name: 'jobId', description: 'ID job' })
  @ApiResponse({ status: 200, description: 'Job status obtained' })
  @ApiResponse({ status: 404, description: 'Job not found' })
  async getJobStatus(
    @Param('jobId') jobId: string,
    @User('userId') userId: string,
  ): Promise<JobStatus> {
    const jobProgress = await this.jobsService.getJobStatus(jobId);
    if (!jobProgress) {
      throw new Error('Job not found');
    }
    const job = await this.jobsService.getUserJobs(userId, 1000, 0);
    const userJob = job.find((j) => j.jobId === jobId);
    if (!userJob) {
      throw new Error('No access to this job');
    }

    return jobProgress;
  }

  @Delete(':jobId')
  @ApiOperation({ summary: 'Cancel job' })
  @ApiParam({ name: 'jobId', description: 'ID job' })
  @ApiResponse({ status: 200, description: 'Job cancelled' })
  @ApiResponse({ status: 404, description: 'Job not found' })
  async cancelJob(
    @Param('jobId') jobId: string,
    @User('userId') userId: string,
  ): Promise<{ message: string }> {
    const success = await this.jobsService.cancelJob(jobId, userId);
    if (!success) {
      throw new Error('Job not found or no access');
    }

    return {
      message: 'Job cancelled successfully',
    };
  }

  @Get('stats/queues')
  @ApiOperation({ summary: 'Get queues statistics' })
  @ApiResponse({ status: 200, description: 'Queues statistics obtained' })
  async getQueueStats(): Promise<Record<string, unknown>> {
    return this.jobsService.getQueueStats();
  }
}

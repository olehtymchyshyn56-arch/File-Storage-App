import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateFileDto } from './dto/update-file.dto';
import { JobsService } from '../jobs/jobs.service';
import * as fs from 'fs';

interface File {
  id: string;
  name: string;
  originalName: string;
  mimetype: string;
  size: number;
  path: string;
  folderId?: string | null;
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
}

@Injectable()
export class FilesService {
  constructor(
    private prisma: PrismaService,
    @Inject(forwardRef(() => JobsService))
    private jobsService: JobsService,
  ) {}

  async uploadFile(
    file: Express.Multer.File,
    userId: string,
    folderId?: string,
  ): Promise<File> {
    if (folderId) {
      const folder = await this.prisma.folder.findUnique({
        where: { id: folderId },
      });

      if (!folder) {
        throw new NotFoundException('Folder not found');
      }

      if (folder.ownerId !== userId) {
        throw new ForbiddenException('No access to folder');
      }
    }

    const fileRecord = await this.prisma.file.create({
      data: {
        name: file.filename,
        originalName: file.originalname,
        mimetype: file.mimetype,
        size: file.size,
        path: file.path,
        folderId: folderId || null,
        ownerId: userId,
      },
    });

    await this.scheduleFileProcessing(fileRecord as File, userId);

    return fileRecord as File;
  }

  async findAll(userId: string, folderId?: string): Promise<File[]> {
    const where: {
      ownerId: string;
      folderId?: string | null;
    } = {
      ownerId: userId,
    };

    if (folderId !== undefined) {
      where.folderId = folderId;
    }

    const files = await this.prisma.file.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return files as File[];
  }

  async findOne(id: string, userId: string): Promise<File> {
    const file = await this.prisma.file.findUnique({
      where: { id },
    });

    if (!file) {
      throw new NotFoundException('File not found');
    }

    if (file.ownerId !== userId) {
      throw new ForbiddenException('No access to this file');
    }

    return file as File;
  }

  async update(
    id: string,
    updateFileDto: UpdateFileDto,
    userId: string,
  ): Promise<File> {
    await this.findOne(id, userId);

    const file = await this.prisma.file.update({
      where: { id },
      data: updateFileDto,
    });

    return file as File;
  }

  async remove(id: string, userId: string): Promise<void> {
    const file = await this.findOne(id, userId);

    try {
      if (fs.existsSync(file.path)) {
        await fs.promises.unlink(file.path);
      }
    } catch (error) {
      console.error('Error deleting file from disk:', error);
    }

    await this.prisma.file.delete({
      where: { id },
    });
  }

  async getFileStream(
    id: string,
    userId: string,
  ): Promise<{ stream: fs.ReadStream; file: File }> {
    const file = await this.findOne(id, userId);

    if (!fs.existsSync(file.path)) {
      throw new NotFoundException('Physical file not found');
    }

    const stream = fs.createReadStream(file.path);

    return { stream, file };
  }

  async getFileStats(id: string, userId: string): Promise<fs.Stats> {
    const file = await this.findOne(id, userId);

    if (!fs.existsSync(file.path)) {
      throw new NotFoundException('Physical file not found');
    }

    return fs.statSync(file.path);
  }

  private async scheduleFileProcessing(
    file: File,
    userId: string,
  ): Promise<void> {
    try {
      const mimetype = file.mimetype.toLowerCase();

      if (mimetype.startsWith('image/')) {
        await this.jobsService.addImageCompressionJob(
          file.id,
          userId,
          file.path,
          {
            quality: 85,
            maxWidth: 1920,
            maxHeight: 1080,
            format: 'jpeg',
          },
        );

        await this.jobsService.addImageThumbnailJob(
          file.id,
          userId,
          file.path,
          [
            { width: 150, height: 150, suffix: '_thumb' },
            { width: 300, height: 300, suffix: '_small' },
            { width: 600, height: 600, suffix: '_medium' },
          ],
        );
      }

      if (mimetype.startsWith('video/')) {
        if (file.size > 50 * 1024 * 1024) {
          await this.jobsService.addVideoCompressionJob(
            file.id,
            userId,
            file.path,
            {
              quality: 'medium',
              maxWidth: 1920,
              maxHeight: 1080,
            },
          );
        }

        await this.jobsService.addVideoThumbnailJob(
          file.id,
          userId,
          file.path,
          5,
          [
            { width: 320, height: 180, suffix: '_thumb' },
            { width: 640, height: 360, suffix: '_small' },
          ],
        );
      }

      await this.jobsService.addFileScanJob(
        file.id,
        userId,
        file.path,
        'virus',
      );
    } catch (error) {
      console.error('Error scheduling file processing:', error);
    }
  }
}

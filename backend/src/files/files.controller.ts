import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Query,
  Res,
  StreamableFile,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiConsumes,
  ApiQuery,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { FilesService } from './files.service';
import { UpdateFileDto } from './dto/update-file.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { User } from '../common/decorators/user.decorator';
import { diskStorage } from 'multer';
import { extname, join } from 'path';

@ApiTags('files')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('files')
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  @Post('upload')
  @ApiOperation({ summary: 'Завантажити файл' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'File to upload',
    type: 'multipart/form-data',
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'File to upload',
        },
      },
      required: ['file'],
    },
  })
  @ApiQuery({
    name: 'folderId',
    required: false,
    description: 'ID folder to upload file',
  })
  @ApiResponse({ status: 201, description: 'File uploaded successfully' })
  @ApiResponse({ status: 400, description: 'Invalid data' })
  @ApiResponse({ status: 403, description: 'No access to folder' })
  @ApiResponse({ status: 404, description: 'Folder not found' })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: join(process.cwd(), 'uploads'),
        filename: (req, file, cb) => {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          const filename = `${file.fieldname}-${uniqueSuffix}${ext}`;
          cb(null, filename);
        },
      }),
      limits: {
        fileSize: 50 * 1024 * 1024,
        fieldSize: 50 * 1024 * 1024,
      },
      fileFilter: (req, file, cb) => {
        const allowedMimeTypes = [
          'image/jpeg',
          'image/png',
          'image/gif',
          'image/webp',
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'application/vnd.ms-excel',
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'application/vnd.ms-powerpoint',
          'application/vnd.openxmlformats-officedocument.presentationml.presentation',
          'text/plain',
          'text/csv',
          'application/zip',
          'application/x-rar-compressed',
          'application/json',
          'application/xml',
        ];

        const allowedExtensions = [
          '.jpg',
          '.jpeg',
          '.png',
          '.gif',
          '.webp',
          '.pdf',
          '.doc',
          '.docx',
          '.xls',
          '.xlsx',
          '.ppt',
          '.pptx',
          '.txt',
          '.csv',
          '.zip',
          '.rar',
          '.json',
          '.xml',
        ];

        const fileExtension = extname(file.originalname).toLowerCase();

        if (
          allowedMimeTypes.includes(file.mimetype) &&
          allowedExtensions.includes(fileExtension)
        ) {
          cb(null, true);
        } else {
          cb(new Error('File type not allowed'), false);
        }
      },
    }),
  )
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @User('userId') userId: string,
    @Query('folderId') folderId?: string,
  ): Promise<any> {
    console.log('Received request to upload file:', {
      fileName: file?.originalname,
      fileSize: file?.size,
      fileType: file?.mimetype,
      userId,
      folderId,
    });

    if (!file) {
      console.error('File not uploaded');
      throw new Error(
        'File not uploaded. Please make sure you selected a file and are using the correct Content-Type: multipart/form-data',
      );
    }

    if (file.size === 0) {
      console.error('Empty file uploaded');
      throw new Error('Empty files are not allowed');
    }

    if (file.size > 50 * 1024 * 1024) {
      console.error('File too large:', file.size);
      throw new Error('File size exceeds 50MB limit');
    }

    try {
      const result = await this.filesService.uploadFile(file, userId, folderId);
      console.log('File uploaded successfully:', result);
      return result;
    } catch (error) {
      console.error('File upload error:', error);
      throw error;
    }
  }

  @Get()
  @ApiOperation({ summary: 'Get list of user files' })
  @ApiQuery({
    name: 'folderId',
    required: false,
    description: 'ID folder to filter files',
  })
  @ApiResponse({ status: 200, description: 'List of files obtained' })
  async findAll(
    @User('userId') userId: string,
    @Query('folderId') folderId?: string,
  ): Promise<any[]> {
    return this.filesService.findAll(userId, folderId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get file by ID' })
  @ApiParam({ name: 'id', description: 'ID file' })
  @ApiResponse({ status: 200, description: 'File found' })
  @ApiResponse({ status: 403, description: 'No access to file' })
  @ApiResponse({ status: 404, description: 'File not found' })
  async findOne(
    @Param('id') id: string,
    @User('userId') userId: string,
  ): Promise<any> {
    return this.filesService.findOne(id, userId);
  }

  @Get(':id/download')
  @ApiOperation({ summary: 'Download file' })
  @ApiParam({ name: 'id', description: 'ID file' })
  @ApiResponse({ status: 200, description: 'File downloaded' })
  @ApiResponse({ status: 403, description: 'No access to file' })
  @ApiResponse({ status: 404, description: 'File not found' })
  async downloadFile(
    @Param('id') id: string,
    @User('userId') userId: string,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile> {
    const { stream, file } = await this.filesService.getFileStream(id, userId);

    res.set({
      'Content-Type': file.mimetype,
      'Content-Disposition': `attachment; filename="${file.originalName}"`,
      'Content-Length': file.size.toString(),
    });

    return new StreamableFile(stream);
  }

  @Get(':id/view')
  @ApiOperation({ summary: 'View file in browser' })
  @ApiParam({ name: 'id', description: 'ID file' })
  @ApiResponse({ status: 200, description: 'File viewed' })
  @ApiResponse({ status: 403, description: 'No access to file' })
  @ApiResponse({ status: 404, description: 'File not found' })
  async viewFile(
    @Param('id') id: string,
    @User('userId') userId: string,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile> {
    const { stream, file } = await this.filesService.getFileStream(id, userId);

    res.set({
      'Content-Type': file.mimetype,
      'Content-Disposition': `inline; filename="${file.originalName}"`,
      'Content-Length': file.size.toString(),
    });

    return new StreamableFile(stream);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update file' })
  @ApiParam({ name: 'id', description: 'ID file' })
  @ApiResponse({ status: 200, description: 'File updated successfully' })
  @ApiResponse({ status: 400, description: 'Invalid data' })
  @ApiResponse({ status: 403, description: 'No access to file' })
  @ApiResponse({ status: 404, description: 'File not found' })
  async update(
    @Param('id') id: string,
    @Body() updateFileDto: UpdateFileDto,
    @User('userId') userId: string,
  ): Promise<any> {
    return this.filesService.update(id, updateFileDto, userId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete file' })
  @ApiParam({ name: 'id', description: 'ID file' })
  @ApiResponse({ status: 200, description: 'File deleted successfully' })
  @ApiResponse({ status: 403, description: 'No access to file' })
  @ApiResponse({ status: 404, description: 'File not found' })
  async remove(
    @Param('id') id: string,
    @User('userId') userId: string,
  ): Promise<{ message: string }> {
    await this.filesService.remove(id, userId);
    return { message: 'File deleted successfully' };
  }

  @Get(':id/secure-access')
  @ApiOperation({ summary: 'Get secure file access' })
  @ApiParam({ name: 'id', description: 'File ID' })
  @ApiResponse({ status: 200, description: 'File stream' })
  @ApiResponse({ status: 403, description: 'No access to file' })
  @ApiResponse({ status: 404, description: 'File not found' })
  async getSecureFileAccess(
    @Param('id') id: string,
    @User('userId') userId: string,
    @Res() res: Response,
  ): Promise<void> {
    const fileStream = await this.filesService.getFileStream(id, userId);

    res.set({
      'Content-Type': fileStream.file.mimetype,
      'Content-Disposition': `inline; filename="${fileStream.file.originalName}"`,
      'Content-Length': fileStream.file.size.toString(),
    });

    fileStream.stream.pipe(res);
  }
}

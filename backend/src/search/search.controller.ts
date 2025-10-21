import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { SearchService } from './search.service';
import { SearchDto } from './dto/search.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { User } from '../common/decorators/user.decorator';

@ApiTags('search')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get()
  @ApiOperation({ summary: 'Search files and folders by name' })
  @ApiQuery({
    name: 'query',
    description: 'Search query',
    example: 'document',
  })
  @ApiQuery({
    name: 'type',
    description: 'Search type',
    enum: ['ALL', 'FILES', 'FOLDERS'],
    required: false,
    example: 'ALL',
  })
  @ApiQuery({
    name: 'folderId',
    description: 'ID folder to search in a specific folder',
    required: false,
    example: 'folder-id-123',
  })
  @ApiQuery({
    name: 'limit',
    description: 'Number of results per page',
    required: false,
    example: '20',
  })
  @ApiQuery({
    name: 'page',
    description: 'Page number (starting from 0)',
    required: false,
    example: '0',
  })
  @ApiResponse({
    status: 200,
    description: 'Search results obtained',
    schema: {
      type: 'object',
      properties: {
        results: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string', description: 'ID resource' },
              name: { type: 'string', description: 'Resource name' },
              type: {
                type: 'string',
                enum: ['file', 'folder'],
                description: 'Resource type',
              },
              path: {
                type: 'string',
                description: 'Path to file (only for files)',
              },
              size: {
                type: 'number',
                description: 'File size in bytes (only for files)',
              },
              mimetype: {
                type: 'string',
                description: 'MIME type of file (only for files)',
              },
              createdAt: { type: 'string', format: 'date-time' },
              updatedAt: { type: 'string', format: 'date-time' },
              folderId: { type: 'string', description: 'ID parent folder' },
              folderName: { type: 'string', description: 'Parent folder name' },
            },
          },
        },
        total: { type: 'number', description: 'Total number of results' },
        page: { type: 'number', description: 'Current page' },
        limit: { type: 'number', description: 'Number of results per page' },
        totalPages: { type: 'number', description: 'Total number of pages' },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Invalid search parameters' })
  async search(
    @Query() searchDto: SearchDto,
    @User('userId') userId: string,
  ): Promise<any> {
    return this.searchService.search(searchDto, userId);
  }

  @Get('shared')
  @ApiOperation({ summary: 'Search in shared files and folders' })
  @ApiQuery({
    name: 'query',
    description: 'Search query',
    example: 'document',
  })
  @ApiQuery({
    name: 'type',
    description: 'Search type',
    enum: ['ALL', 'FILES', 'FOLDERS'],
    required: false,
    example: 'ALL',
  })
  @ApiQuery({
    name: 'limit',
    description: 'Number of results per page',
    required: false,
    example: '20',
  })
  @ApiQuery({
    name: 'page',
    description: 'Page number (starting from 0)',
    required: false,
    example: '0',
  })
  @ApiResponse({
    status: 200,
    description: 'Search results in shared resources obtained',
    schema: {
      type: 'object',
      properties: {
        results: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string', description: 'ID resource' },
              name: { type: 'string', description: 'Resource name' },
              type: {
                type: 'string',
                enum: ['file', 'folder'],
                description: 'Resource type',
              },
              path: {
                type: 'string',
                description: 'Path to file (only for files)',
              },
              size: {
                type: 'number',
                description: 'File size in bytes (only for files)',
              },
              mimetype: {
                type: 'string',
                description: 'MIME type of file (only for files)',
              },
              createdAt: { type: 'string', format: 'date-time' },
              updatedAt: { type: 'string', format: 'date-time' },
              folderId: { type: 'string', description: 'ID parent folder' },
              folderName: { type: 'string', description: 'Parent folder name' },
            },
          },
        },
        total: { type: 'number', description: 'Total number of results' },
        page: { type: 'number', description: 'Current page' },
        limit: { type: 'number', description: 'Number of results per page' },
        totalPages: { type: 'number', description: 'Total number of pages' },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Invalid search parameters' })
  async searchShared(
    @Query() searchDto: SearchDto,
    @User('userId') userId: string,
  ): Promise<any> {
    return this.searchService.searchInSharedResources(searchDto, userId);
  }
}

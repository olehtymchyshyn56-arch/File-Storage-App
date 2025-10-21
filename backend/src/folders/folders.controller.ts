import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';
import { FoldersService } from './folders.service';
import { CreateFolderDto } from './dto/create-folder.dto';
import { UpdateFolderDto } from './dto/update-folder.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { User } from '../common/decorators/user.decorator';

@ApiTags('folders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('folders')
export class FoldersController {
  constructor(private readonly foldersService: FoldersService) {}

  @Post()
  @ApiOperation({ summary: 'Create new folder' })
  @ApiResponse({ status: 201, description: 'Folder created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid data' })
  @ApiResponse({ status: 403, description: 'No access to parent folder' })
  @ApiResponse({ status: 404, description: 'Parent folder not found' })
  async create(
    @Body() createFolderDto: CreateFolderDto,
    @User('userId') userId: string,
  ): Promise<any> {
    return this.foldersService.create(createFolderDto, userId);
  }

  @Get()
  @ApiOperation({ summary: 'Get list of user folders' })
  @ApiQuery({
    name: 'parentId',
    required: false,
    description: 'ID parent folder to filter folders',
  })
  @ApiResponse({ status: 200, description: 'List of folders obtained' })
  async findAll(
    @User('userId') userId: string,
    @Query('parentId') parentId?: string,
  ): Promise<any[]> {
    return this.foldersService.findAll(userId, parentId);
  }

  @Get('tree')
  @ApiOperation({ summary: 'Get tree of user folders' })
  @ApiQuery({
    name: 'parentId',
    required: false,
    description: 'ID parent folder to start tree',
  })
  @ApiResponse({ status: 200, description: 'Tree of folders obtained' })
  async getFolderTree(
    @User('userId') userId: string,
    @Query('parentId') parentId?: string,
  ): Promise<any[]> {
    return this.foldersService.getFolderTree(userId, parentId);
  }

  @Get('starred')
  @ApiOperation({ summary: 'Get starred folders' })
  @ApiResponse({ status: 200, description: 'List of starred folders' })
  async getStarredFolders(@User('userId') userId: string): Promise<any[]> {
    return this.foldersService.getStarredFolders(userId);
  }

  @Get('trash')
  @ApiOperation({ summary: 'Get trash folders' })
  @ApiResponse({ status: 200, description: 'List of trash folders' })
  async getTrashFolders(@User('userId') userId: string): Promise<any[]> {
    return this.foldersService.getTrashFolders(userId);
  }

  @Get('recent')
  @ApiOperation({ summary: 'Get recent folders' })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Number of folders to get (default 10)',
  })
  @ApiResponse({ status: 200, description: 'List of recent folders' })
  async getRecentFolders(
    @User('userId') userId: string,
    @Query('limit') limit?: string,
  ): Promise<any[]> {
    const limitNum = limit ? parseInt(limit, 10) : 10;
    return this.foldersService.getRecentFolders(userId, limitNum);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get folder by ID' })
  @ApiParam({ name: 'id', description: 'ID folder' })
  @ApiResponse({ status: 200, description: 'Folder found' })
  @ApiResponse({ status: 403, description: 'No access to folder' })
  @ApiResponse({ status: 404, description: 'Folder not found' })
  async findOne(
    @Param('id') id: string,
    @User('userId') userId: string,
  ): Promise<any> {
    return this.foldersService.findOne(id, userId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update folder' })
  @ApiParam({ name: 'id', description: 'ID folder' })
  @ApiResponse({ status: 200, description: 'Folder updated successfully' })
  @ApiResponse({ status: 400, description: 'Invalid data' })
  @ApiResponse({ status: 403, description: 'No access to folder' })
  @ApiResponse({ status: 404, description: 'Folder not found' })
  async update(
    @Param('id') id: string,
    @Body() updateFolderDto: UpdateFolderDto,
    @User('userId') userId: string,
  ): Promise<any> {
    return this.foldersService.update(id, updateFolderDto, userId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete folder' })
  @ApiParam({ name: 'id', description: 'ID folder' })
  @ApiResponse({ status: 200, description: 'Folder deleted successfully' })
  @ApiResponse({ status: 403, description: 'No access to folder or folder' })
  @ApiResponse({ status: 404, description: 'Folder not found' })
  async remove(
    @Param('id') id: string,
    @User('userId') userId: string,
  ): Promise<{ message: string }> {
    await this.foldersService.remove(id, userId);
    return { message: 'Folder deleted successfully' };
  }

  @Post(':id/star')
  @ApiOperation({ summary: 'Toggle star folder' })
  @ApiParam({ name: 'id', description: 'ID folder' })
  @ApiResponse({ status: 200, description: 'Star status changed' })
  @ApiResponse({ status: 404, description: 'Folder not found' })
  async toggleStar(
    @Param('id') id: string,
    @User('userId') userId: string,
  ): Promise<any> {
    return this.foldersService.toggleStar(id, userId);
  }

  @Post(':id/trash')
  @ApiOperation({ summary: 'Move folder to trash' })
  @ApiParam({ name: 'id', description: 'ID folder' })
  @ApiResponse({ status: 200, description: 'Folder moved to trash' })
  @ApiResponse({ status: 404, description: 'Folder not found' })
  async moveToTrash(
    @Param('id') id: string,
    @User('userId') userId: string,
  ): Promise<any> {
    return this.foldersService.moveToTrash(id, userId);
  }

  @Post(':id/restore')
  @ApiOperation({ summary: 'Restore folder from trash' })
  @ApiParam({ name: 'id', description: 'ID folder' })
  @ApiResponse({ status: 200, description: 'Folder restored from trash' })
  @ApiResponse({ status: 404, description: 'Folder not found in trash' })
  async restoreFromTrash(
    @Param('id') id: string,
    @User('userId') userId: string,
  ): Promise<any> {
    return this.foldersService.restoreFromTrash(id, userId);
  }

  @Post(':id/access')
  @ApiOperation({ summary: 'Update last access time to folder' })
  @ApiParam({ name: 'id', description: 'ID folder' })
  @ApiResponse({ status: 200, description: 'Last access time updated' })
  async updateLastAccessed(
    @Param('id') id: string,
    @User('userId') userId: string,
  ): Promise<{ message: string }> {
    await this.foldersService.updateLastAccessed(id, userId);
    return { message: 'Last access time updated' };
  }

  @Delete('trash/clear')
  @ApiOperation({ summary: 'Clear trash (delete all folders from trash)' })
  @ApiResponse({ status: 200, description: 'Trash cleared' })
  async clearTrash(
    @User('userId') userId: string,
  ): Promise<{ message: string; deletedCount: number }> {
    return this.foldersService.clearTrash(userId);
  }
}

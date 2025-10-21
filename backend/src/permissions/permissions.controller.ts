import {
  Controller,
  Get,
  Post,
  Delete,
  Patch,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { PermissionsService } from './permissions.service';
import { SharePermissionDto } from './dto/share-permission.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { User } from '../common/decorators/user.decorator';

@ApiTags('permissions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('permissions')
export class PermissionsController {
  constructor(private readonly permissionsService: PermissionsService) {}

  @Post('share')
  @ApiOperation({ summary: 'Share access to file or folder' })
  @ApiResponse({ status: 201, description: 'Access granted successfully' })
  @ApiResponse({ status: 400, description: 'Invalid data' })
  @ApiResponse({ status: 403, description: 'No access to grant access' })
  @ApiResponse({ status: 404, description: 'File/folder or user not found' })
  async sharePermission(
    @Body() shareDto: SharePermissionDto,
    @User('userId') userId: string,
  ): Promise<{ message: string }> {
    return this.permissionsService.sharePermission(shareDto, userId);
  }

  @Get()
  @ApiOperation({ summary: 'Get list of shared files and folders' })
  @ApiResponse({
    status: 200,
    description: 'List of shared resources obtained',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'ID resource' },
          type: {
            type: 'string',
            enum: ['file', 'folder'],
            description: 'Resource type',
          },
          name: { type: 'string', description: 'Resource name' },
          permission: {
            type: 'string',
            enum: ['VIEW', 'EDIT'],
            description: 'Access level',
          },
          grantedBy: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              displayName: { type: 'string' },
              email: { type: 'string' },
            },
          },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
    },
  })
  async getSharedResources(@User('userId') userId: string): Promise<any[]> {
    return this.permissionsService.getSharedResources(userId);
  }

  @Get('resource/:resourceType/:resourceId')
  @ApiOperation({ summary: 'Get permissions for a specific resource' })
  @ApiParam({
    name: 'resourceType',
    description: 'Resource type',
    enum: ['file', 'folder'],
  })
  @ApiParam({
    name: 'resourceId',
    description: 'ID resource',
  })
  @ApiResponse({
    status: 200,
    description: 'Permissions for the resource obtained',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'ID permission' },
          resourceId: { type: 'string', description: 'ID resource' },
          resourceType: { type: 'string', enum: ['FILE', 'FOLDER'] },
          resourceName: { type: 'string', description: 'Resource name' },
          permissionLevel: { type: 'string', enum: ['VIEW', 'EDIT'] },
          sharedBy: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              email: { type: 'string' },
            },
          },
          sharedWith: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              email: { type: 'string' },
            },
          },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
    },
  })
  @ApiResponse({
    status: 403,
    description: 'No access to view permissions',
  })
  @ApiResponse({ status: 404, description: 'Resource not found' })
  async getResourcePermissions(
    @Param('resourceType') resourceType: 'file' | 'folder',
    @Param('resourceId') resourceId: string,
    @User('userId') userId: string,
  ): Promise<any[]> {
    return await this.permissionsService.getResourcePermissions(
      resourceId,
      resourceType,
      userId,
    );
  }

  @Patch(':permissionId')
  @ApiOperation({ summary: 'Update access level' })
  @ApiParam({
    name: 'permissionId',
    description: 'ID permission',
  })
  @ApiResponse({ status: 200, description: 'Permission updated successfully' })
  @ApiResponse({ status: 403, description: 'No access to update permission' })
  @ApiResponse({ status: 404, description: 'Permission not found' })
  async updatePermission(
    @Param('permissionId') permissionId: string,
    @Body() updateDto: { permission: string },
    @User('userId') userId: string,
  ): Promise<any> {
    return await this.permissionsService.updatePermission(
      permissionId,
      updateDto.permission,
      userId,
    );
  }

  @Delete('revoke/:resourceType/:resourceId')
  @ApiOperation({ summary: 'Revoke access to file or folder' })
  @ApiParam({
    name: 'resourceType',
    description: 'Resource type',
    enum: ['file', 'folder'],
  })
  @ApiParam({
    name: 'resourceId',
    description: 'ID resource',
  })
  @ApiResponse({ status: 200, description: 'Access revoked successfully' })
  @ApiResponse({
    status: 403,
    description: 'No access to revoke access',
  })
  @ApiResponse({ status: 404, description: 'File/folder not found' })
  async revokePermission(
    @Param('resourceType') resourceType: 'file' | 'folder',
    @Param('resourceId') resourceId: string,
    @User('userId') userId: string,
  ): Promise<{ message: string }> {
    return this.permissionsService.revokePermission(
      resourceId,
      resourceType,
      userId,
    );
  }
}

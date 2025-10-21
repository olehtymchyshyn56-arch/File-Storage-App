import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  SharePermissionDto,
  PermissionLevel,
} from './dto/share-permission.dto';

interface SharedResource {
  id: string;
  type: 'file' | 'folder';
  name: string;
  permission: PermissionLevel;
  grantedBy: {
    id: string;
    name: string;
    email: string;
  };
  createdAt: Date;
}

interface ResourcePermission {
  id: string;
  resourceId: string;
  resourceType: string;
  resourceName: string;
  permissionLevel: string;
  sharedBy: {
    id: string;
    displayName: string;
    email: string;
  };
  sharedWith: {
    id: string;
    displayName: string;
    email: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

@Injectable()
export class PermissionsService {
  constructor(private prisma: PrismaService) {}

  async sharePermission(
    shareDto: SharePermissionDto,
    ownerId: string,
  ): Promise<{ message: string }> {
    const { email, permission, fileId, folderId, recursive = false } = shareDto;

    if ((fileId && folderId) || (!fileId && !folderId)) {
      throw new BadRequestException(
        'You must specify either fileId or folderId, but not both',
      );
    }

    const targetUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!targetUser) {
      throw new NotFoundException('User with this email not found');
    }

    if (targetUser.id === ownerId) {
      throw new BadRequestException('You cannot grant access to yourself');
    }

    if (fileId) {
      const file = await this.prisma.file.findUnique({
        where: { id: fileId },
      });

      if (!file) {
        throw new NotFoundException('File not found');
      }

      if (file.ownerId !== ownerId) {
        throw new ForbiddenException(
          'You do not have permission to access this file.',
        );
      }

      const existingPermission = await this.prisma.filePermission.findFirst({
        where: {
          fileId,
          userId: targetUser.id,
        },
      });

      if (existingPermission) {
        await this.prisma.filePermission.update({
          where: { id: existingPermission.id },
          data: { level: permission },
        });
      } else {
        await this.prisma.filePermission.create({
          data: {
            fileId,
            userId: targetUser.id,
            level: permission,
            grantedById: ownerId,
          },
        });
      }
    } else if (folderId) {
      const folder = await this.prisma.folder.findUnique({
        where: { id: folderId },
      });

      if (!folder) {
        throw new NotFoundException('Folder not found');
      }

      if (folder.ownerId !== ownerId) {
        throw new ForbiddenException(
          'You do not have permission to access this folder.',
        );
      }

      if (recursive) {
        await this.shareFolderRecursively(
          folderId,
          targetUser.id,
          permission,
          ownerId,
        );
      } else {
        await this.shareSingleFolder(
          folderId,
          targetUser.id,
          permission,
          ownerId,
        );
      }
    }

    return { message: 'Access granted successfully' };
  }

  async getSharedResources(userId: string): Promise<SharedResource[]> {
    const sharedResources: SharedResource[] = [];

    const filePermissions = await this.prisma.filePermission.findMany({
      where: { userId },
      include: {
        file: {
          select: {
            id: true,
            name: true,
            originalName: true,
          },
        },
        grantedBy: {
          select: {
            id: true,
            displayName: true,
            email: true,
          },
        },
      },
    });

    for (const permission of filePermissions) {
      sharedResources.push({
        id: permission.file.id,
        type: 'file',
        name: permission.file.originalName,
        permission: permission.level as PermissionLevel,
        grantedBy: {
          id: permission.grantedBy.id,
          name: permission.grantedBy.displayName,
          email: permission.grantedBy.email,
        },
        createdAt: permission.createdAt,
      });
    }

    const folderPermissions = await this.prisma.folderPermission.findMany({
      where: { userId },
      include: {
        folder: {
          select: {
            id: true,
            name: true,
          },
        },
        grantedBy: {
          select: {
            id: true,
            displayName: true,
            email: true,
          },
        },
      },
    });

    for (const permission of folderPermissions) {
      sharedResources.push({
        id: permission.folder.id,
        type: 'folder',
        name: permission.folder.name,
        permission: permission.level as PermissionLevel,
        grantedBy: {
          id: permission.grantedBy.id,
          name: permission.grantedBy.displayName,
          email: permission.grantedBy.email,
        },
        createdAt: permission.createdAt,
      });
    }

    return sharedResources.sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
    );
  }

  async revokePermission(
    resourceId: string,
    resourceType: 'file' | 'folder',
    ownerId: string,
  ): Promise<{ message: string }> {
    if (resourceType === 'file') {
      const file = await this.prisma.file.findUnique({
        where: { id: resourceId },
      });

      if (!file) {
        throw new NotFoundException('File not found');
      }

      if (file.ownerId !== ownerId) {
        throw new ForbiddenException(
          'You do not have permission to revoke access to this file.',
        );
      }

      await this.prisma.filePermission.deleteMany({
        where: { fileId: resourceId },
      });
    } else {
      const folder = await this.prisma.folder.findUnique({
        where: { id: resourceId },
      });

      if (!folder) {
        throw new NotFoundException('Folder not found');
      }

      if (folder.ownerId !== ownerId) {
        throw new ForbiddenException(
          'You do not have permission to revoke access to this folder.',
        );
      }

      await this.prisma.folderPermission.deleteMany({
        where: { folderId: resourceId },
      });
    }

    return { message: 'Access revoked successfully' };
  }

  async getResourcePermissions(
    resourceId: string,
    resourceType: 'file' | 'folder',
    ownerId: string,
  ): Promise<ResourcePermission[]> {
    if (resourceType === 'file') {
      const file = await this.prisma.file.findUnique({
        where: { id: resourceId },
      });

      if (!file) {
        throw new NotFoundException('File not found');
      }

      if (file.ownerId !== ownerId) {
        throw new ForbiddenException(
          'You do not have permission to view permissions for this file.',
        );
      }

      const permissions = await this.prisma.filePermission.findMany({
        where: { fileId: resourceId },
        include: {
          user: {
            select: {
              id: true,
              displayName: true,
              email: true,
            },
          },
          grantedBy: {
            select: {
              id: true,
              displayName: true,
              email: true,
            },
          },
        },
      });

      return permissions.map((permission) => ({
        id: permission.id,
        resourceId: file.id,
        resourceType: 'FILE',
        resourceName: file.originalName,
        permissionLevel: permission.level,
        sharedBy: permission.grantedBy,
        sharedWith: permission.user,
        createdAt: permission.createdAt,
        updatedAt: permission.createdAt,
      }));
    } else {
      const folder = await this.prisma.folder.findUnique({
        where: { id: resourceId },
      });

      if (!folder) {
        throw new NotFoundException('Folder not found');
      }

      if (folder.ownerId !== ownerId) {
        throw new ForbiddenException(
          'You do not have permission to view permissions for this folder.',
        );
      }

      const permissions = await this.prisma.folderPermission.findMany({
        where: { folderId: resourceId },
        include: {
          user: {
            select: {
              id: true,
              displayName: true,
              email: true,
            },
          },
          grantedBy: {
            select: {
              id: true,
              displayName: true,
              email: true,
            },
          },
        },
      });

      return permissions.map((permission) => ({
        id: permission.id,
        resourceId: folder.id,
        resourceType: 'FOLDER',
        resourceName: folder.name,
        permissionLevel: permission.level,
        sharedBy: permission.grantedBy,
        sharedWith: permission.user,
        createdAt: permission.createdAt,
        updatedAt: permission.createdAt,
      }));
    }
  }

  async updatePermission(
    permissionId: string,
    newLevel: string,
    ownerId: string,
  ): Promise<ResourcePermission> {
    const filePermission = await this.prisma.filePermission.findUnique({
      where: { id: permissionId },
      include: {
        file: true,
      },
    });

    if (filePermission) {
      if (filePermission.file.ownerId !== ownerId) {
        throw new ForbiddenException(
          'You do not have permission to update this permission.',
        );
      }

      const updatedPermission = await this.prisma.filePermission.update({
        where: { id: permissionId },
        data: { level: newLevel as PermissionLevel },
        include: {
          user: {
            select: {
              id: true,
              displayName: true,
              email: true,
            },
          },
          grantedBy: {
            select: {
              id: true,
              displayName: true,
              email: true,
            },
          },
        },
      });

      return {
        id: updatedPermission.id,
        resourceId: filePermission.file.id,
        resourceType: 'FILE',
        resourceName: filePermission.file.originalName,
        permissionLevel: updatedPermission.level,
        sharedBy: updatedPermission.grantedBy,
        sharedWith: updatedPermission.user,
        createdAt: updatedPermission.createdAt,
        updatedAt: updatedPermission.createdAt,
      };
    }

    const folderPermission = await this.prisma.folderPermission.findUnique({
      where: { id: permissionId },
      include: {
        folder: true,
      },
    });

    if (folderPermission) {
      if (folderPermission.folder.ownerId !== ownerId) {
        throw new ForbiddenException(
          'You do not have permission to update this permission.',
        );
      }

      const updatedPermission = await this.prisma.folderPermission.update({
        where: { id: permissionId },
        data: { level: newLevel as PermissionLevel },
        include: {
          user: {
            select: {
              id: true,
              displayName: true,
              email: true,
            },
          },
          grantedBy: {
            select: {
              id: true,
              displayName: true,
              email: true,
            },
          },
        },
      });

      return {
        id: updatedPermission.id,
        resourceId: folderPermission.folder.id,
        resourceType: 'FOLDER',
        resourceName: folderPermission.folder.name,
        permissionLevel: updatedPermission.level,
        sharedBy: updatedPermission.grantedBy,
        sharedWith: updatedPermission.user,
        createdAt: updatedPermission.createdAt,
        updatedAt: updatedPermission.createdAt,
      };
    }

    throw new NotFoundException('Permission not found');
  }

  private async shareSingleFolder(
    folderId: string,
    userId: string,
    permission: PermissionLevel,
    grantedById: string,
  ): Promise<void> {
    const existingPermission = await this.prisma.folderPermission.findFirst({
      where: {
        folderId,
        userId,
      },
    });

    if (existingPermission) {
      await this.prisma.folderPermission.update({
        where: { id: existingPermission.id },
        data: { level: permission },
      });
    } else {
      await this.prisma.folderPermission.create({
        data: {
          folderId,
          userId,
          level: permission,
          grantedById,
        },
      });
    }
  }

  private async shareFolderRecursively(
    folderId: string,
    userId: string,
    permission: PermissionLevel,
    grantedById: string,
  ): Promise<void> {
    await this.shareSingleFolder(folderId, userId, permission, grantedById);

    const files = await this.prisma.file.findMany({
      where: { folderId },
    });

    for (const file of files) {
      const existingFilePermission = await this.prisma.filePermission.findFirst(
        {
          where: {
            fileId: file.id,
            userId,
          },
        },
      );

      if (existingFilePermission) {
        await this.prisma.filePermission.update({
          where: { id: existingFilePermission.id },
          data: { level: permission },
        });
      } else {
        await this.prisma.filePermission.create({
          data: {
            fileId: file.id,
            userId,
            level: permission,
            grantedById,
          },
        });
      }
    }

    const subfolders = await this.prisma.folder.findMany({
      where: { parentId: folderId },
    });

    for (const subfolder of subfolders) {
      await this.shareFolderRecursively(
        subfolder.id,
        userId,
        permission,
        grantedById,
      );
    }
  }
}

import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateFolderDto } from './dto/create-folder.dto';
import { UpdateFolderDto } from './dto/update-folder.dto';

interface Folder {
  id: string;
  name: string;
  ownerId: string;
  parentId?: string | null;
  isPublic: boolean;
  isStarred?: boolean;
  isDeleted?: boolean;
  deletedAt?: Date | null;
  lastAccessedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

@Injectable()
export class FoldersService {
  constructor(private prisma: PrismaService) {}

  async create(
    createFolderDto: CreateFolderDto,
    userId: string,
  ): Promise<Folder> {
    if (createFolderDto.parentId) {
      const parentFolder = await this.prisma.folder.findUnique({
        where: { id: createFolderDto.parentId },
      });

      if (!parentFolder) {
        throw new NotFoundException('Parent folder not found');
      }

      if (parentFolder.ownerId !== userId) {
        throw new ForbiddenException('No access to parent folder');
      }
    }

    const folder = await this.prisma.folder.create({
      data: {
        name: createFolderDto.name,
        ownerId: userId,
        parentId: createFolderDto.parentId || null,
        isPublic: createFolderDto.isPublic || false,
      },
    });

    return folder as Folder;
  }

  async findAll(userId: string, parentId?: string): Promise<Folder[]> {
    const where: {
      ownerId: string;
      parentId?: string;
    } = {
      ownerId: userId,
    };

    if (parentId !== undefined) {
      where.parentId = parentId;
    }

    const folders = await this.prisma.folder.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return folders as Folder[];
  }

  async findOne(id: string, userId: string): Promise<Folder> {
    const folder = await this.prisma.folder.findUnique({
      where: { id },
    });

    if (!folder) {
      throw new NotFoundException('Folder not found');
    }

    if (folder.ownerId !== userId) {
      throw new ForbiddenException('No access to this folder');
    }

    return folder as Folder;
  }

  async update(
    id: string,
    updateFolderDto: UpdateFolderDto,
    userId: string,
  ): Promise<Folder> {
    await this.findOne(id, userId);

    const folder = await this.prisma.folder.update({
      where: { id },
      data: updateFolderDto,
    });

    return folder as Folder;
  }

  async remove(id: string, userId: string): Promise<void> {
    await this.findOne(id, userId);

    const childFolders = await this.prisma.folder.findMany({
      where: { parentId: id },
    });

    if (childFolders.length > 0) {
      throw new ForbiddenException(
        'Cannot delete folder that contains other folders',
      );
    }

    const files = await this.prisma.file.findMany({
      where: { folderId: id },
    });

    if (files.length > 0) {
      throw new ForbiddenException('Cannot delete a folder containing files');
    }

    await this.prisma.folder.delete({
      where: { id },
    });
  }

  async getFolderTree(userId: string, parentId?: string): Promise<Folder[]> {
    const where: {
      ownerId: string;
      parentId?: string;
    } = {
      ownerId: userId,
    };

    if (parentId !== undefined) {
      where.parentId = parentId;
    }

    const folders = await this.prisma.folder.findMany({
      where,
      orderBy: { name: 'asc' },
    });

    const result: Folder[] = [];
    for (const folder of folders) {
      const children = await this.getFolderTree(userId, folder.id);
      result.push({
        ...folder,
        children,
      } as Folder);
    }

    return result;
  }

  async toggleStar(folderId: string, userId: string): Promise<Folder> {
    const folder = await this.prisma.folder.findFirst({
      where: {
        id: folderId,
        ownerId: userId,
        isDeleted: false,
      },
    });

    if (!folder) {
      throw new NotFoundException('Folder not found');
    }

    const currentStarred = Boolean(folder.isStarred);

    const updatedFolder = await this.prisma.folder.update({
      where: { id: folderId },
      data: { isStarred: !currentStarred },
    });

    return updatedFolder as Folder;
  }

  async moveToTrash(folderId: string, userId: string): Promise<Folder> {
    const folder = await this.prisma.folder.findFirst({
      where: {
        id: folderId,
        ownerId: userId,
        isDeleted: false,
      },
    });

    if (!folder) {
      throw new NotFoundException('Folder not found');
    }

    const updatedFolder = await this.prisma.folder.update({
      where: { id: folderId },
      data: {
        isDeleted: true,
        deletedAt: new Date(),
      },
    });

    return updatedFolder as Folder;
  }

  async restoreFromTrash(folderId: string, userId: string): Promise<Folder> {
    const folder = await this.prisma.folder.findFirst({
      where: {
        id: folderId,
        ownerId: userId,
        isDeleted: true,
      },
    });

    if (!folder) {
      throw new NotFoundException('Folder not found in trash');
    }

    const updatedFolder = await this.prisma.folder.update({
      where: { id: folderId },
      data: {
        isDeleted: false,
        deletedAt: null,
      },
    });

    return updatedFolder as Folder;
  }

  async getStarredFolders(userId: string): Promise<Folder[]> {
    const folders = await this.prisma.folder.findMany({
      where: {
        ownerId: userId,
        isStarred: true,
        isDeleted: false,
      },
      orderBy: { updatedAt: 'desc' },
    });

    return folders as Folder[];
  }

  async getTrashFolders(userId: string): Promise<Folder[]> {
    const folders = await this.prisma.folder.findMany({
      where: {
        ownerId: userId,
        isDeleted: true,
      },
      orderBy: { deletedAt: 'desc' },
    });

    return folders as Folder[];
  }

  async getRecentFolders(
    userId: string,
    limit: number = 10,
  ): Promise<Folder[]> {
    const folders = await this.prisma.folder.findMany({
      where: {
        ownerId: userId,
        isDeleted: false,
        lastAccessedAt: {
          not: null,
        },
      },
      orderBy: { lastAccessedAt: 'desc' },
      take: limit,
    });

    return folders as Folder[];
  }

  async updateLastAccessed(folderId: string, userId: string): Promise<void> {
    await this.prisma.folder.updateMany({
      where: {
        id: folderId,
        ownerId: userId,
      },
      data: {
        lastAccessedAt: new Date(),
      },
    });
  }

  async clearTrash(
    userId: string,
  ): Promise<{ message: string; deletedCount: number }> {
    const deletedFolders = await this.prisma.folder.deleteMany({
      where: {
        ownerId: userId,
        isDeleted: true,
      },
    });

    const count = deletedFolders.count;

    return {
      message: `Deleted ${count} folders from trash`,
      deletedCount: count,
    };
  }
}

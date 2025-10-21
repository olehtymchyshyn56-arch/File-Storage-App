import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SearchDto, SearchType } from './dto/search.dto';

interface SearchResult {
  id: string;
  name: string;
  type: 'file' | 'folder';
  path?: string;
  size?: number;
  mimetype?: string;
  createdAt: Date;
  updatedAt: Date;
  folderId?: string | null;
  folderName?: string | null;
}

interface SearchResponse {
  results: SearchResult[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

@Injectable()
export class SearchService {
  constructor(private prisma: PrismaService) {}

  async search(searchDto: SearchDto, userId: string): Promise<SearchResponse> {
    const { query, type, folderId, limit, page } = searchDto;
    const limitNum = parseInt(limit || '20', 10);
    const pageNum = parseInt(page || '0', 10);
    const skip = pageNum * limitNum;

    console.log('Search request:', {
      query,
      type,
      folderId,
      limit,
      page,
      userId,
    });

    const results: SearchResult[] = [];
    let totalCount = 0;

    if (type === SearchType.ALL || type === SearchType.FILES) {
      const fileWhere = {
        ownerId: userId,
        OR: [
          {
            originalName: {
              contains: query,
              mode: 'insensitive' as const,
            },
          },
          {
            name: {
              contains: query,
              mode: 'insensitive' as const,
            },
          },
        ],
      };

      if (folderId) {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        (fileWhere as any).folderId = folderId;
      }

      const files = await this.prisma.file.findMany({
        where: fileWhere,
        include: {
          folder: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        orderBy: { updatedAt: 'desc' },
        skip: type === SearchType.FILES ? skip : 0,
        take: type === SearchType.FILES ? limitNum : undefined,
      });

      for (const file of files) {
        results.push({
          id: file.id,
          name: file.originalName,
          type: 'file',
          path: file.path,
          size: file.size,
          mimetype: file.mimetype,
          createdAt: file.createdAt,
          updatedAt: file.updatedAt,
          folderId: file.folderId,
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
          folderName: (file as any).folder?.name || null,
        });
      }

      if (type === SearchType.FILES) {
        const fileCount = await this.prisma.file.count({
          where: fileWhere,
        });
        totalCount = fileCount;
      }
    }

    if (type === SearchType.ALL || type === SearchType.FOLDERS) {
      const folderWhere = {
        ownerId: userId,
        name: {
          contains: query,
          mode: 'insensitive' as const,
        },
      };

      if (folderId) {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        (folderWhere as any).parentId = folderId;
      }

      console.log('Searching folders with where clause:', folderWhere);

      const folders = await this.prisma.folder.findMany({
        where: folderWhere,
        include: {
          parent: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        orderBy: { updatedAt: 'desc' },
        skip: type === SearchType.FOLDERS ? skip : 0,
        take: type === SearchType.FOLDERS ? limitNum : undefined,
      });

      console.log('Found folders:', folders.length);
      for (const folder of folders) {
        console.log('Folder:', folder.name, 'owner:', folder.ownerId);
        results.push({
          id: folder.id,
          name: folder.name,
          type: 'folder',
          createdAt: folder.createdAt,
          updatedAt: folder.updatedAt,
          folderId: folder.parentId,
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
          folderName: (folder as any).parent?.name || null,
        });
      }

      if (type === SearchType.FOLDERS) {
        const folderCount = await this.prisma.folder.count({
          where: folderWhere,
        });
        totalCount = folderCount;
      }
    }

    if (type === SearchType.ALL) {
      const fileWhere = {
        ownerId: userId,
        OR: [
          {
            originalName: {
              contains: query,
              mode: 'insensitive' as const,
            },
          },
          {
            name: {
              contains: query,
              mode: 'insensitive' as const,
            },
          },
        ],
      };

      const folderWhere = {
        ownerId: userId,
        name: {
          contains: query,
          mode: 'insensitive' as const,
        },
      };

      if (folderId) {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        (fileWhere as any).folderId = folderId;
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        (folderWhere as any).parentId = folderId;
      }

      const fileCount = await this.prisma.file.count({
        where: fileWhere,
      });
      const folderCount = await this.prisma.folder.count({
        where: folderWhere,
      });
      totalCount = fileCount + folderCount;

      // Сортуємо результати за датою оновлення
      results.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());

      // Застосовуємо пагінацію
      const paginatedResults = results.slice(skip, skip + limitNum);
      results.length = 0;
      results.push(...paginatedResults);
    }

    const totalPages = Math.ceil(totalCount / limitNum);

    console.log('Search results:', {
      resultsCount: results.length,
      total: totalCount,
      page: pageNum,
      limit: limitNum,
      totalPages,
    });

    return {
      results,
      total: totalCount,
      page: pageNum,
      limit: limitNum,
      totalPages,
    };
  }

  async searchInSharedResources(
    searchDto: SearchDto,
    userId: string,
  ): Promise<SearchResponse> {
    const { query, type, limit, page } = searchDto;
    const limitNum = parseInt(limit || '20', 10);
    const pageNum = parseInt(page || '0', 10);
    const skip = pageNum * limitNum;

    const results: SearchResult[] = [];
    let totalCount = 0;

    if (type === SearchType.ALL || type === SearchType.FILES) {
      const sharedFiles = await this.prisma.filePermission.findMany({
        where: {
          userId,
          file: {
            OR: [
              {
                originalName: {
                  contains: query,
                  mode: 'insensitive',
                },
              },
              {
                name: {
                  contains: query,
                  mode: 'insensitive',
                },
              },
            ],
          },
        },
        include: {
          file: {
            include: {
              folder: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: type === SearchType.FILES ? skip : 0,
        take: type === SearchType.FILES ? limitNum : undefined,
      });

      for (const permission of sharedFiles) {
        const file = permission.file;
        results.push({
          id: file.id,
          name: file.originalName,
          type: 'file',
          path: file.path,
          size: file.size,
          mimetype: file.mimetype,
          createdAt: file.createdAt,
          updatedAt: file.updatedAt,
          folderId: file.folderId,
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
          folderName: (file as any).folder?.name || null,
        });
      }

      if (type === SearchType.FILES) {
        const fileCount = await this.prisma.filePermission.count({
          where: {
            userId,
            file: {
              OR: [
                {
                  originalName: {
                    contains: query,
                    mode: 'insensitive',
                  },
                },
                {
                  name: {
                    contains: query,
                    mode: 'insensitive',
                  },
                },
              ],
            },
          },
        });
        totalCount = fileCount;
      }
    }

    if (type === SearchType.ALL || type === SearchType.FOLDERS) {
      const sharedFolders = await this.prisma.folderPermission.findMany({
        where: {
          userId,
          folder: {
            name: {
              contains: query,
              mode: 'insensitive' as const,
            },
          },
        },
        include: {
          folder: {
            include: {
              parent: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: type === SearchType.FOLDERS ? skip : 0,
        take: type === SearchType.FOLDERS ? limitNum : undefined,
      });

      for (const permission of sharedFolders) {
        const folder = permission.folder;
        results.push({
          id: folder.id,
          name: folder.name,
          type: 'folder',
          createdAt: folder.createdAt,
          updatedAt: folder.updatedAt,
          folderId: folder.parentId,
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
          folderName: (folder as any).parent?.name || null,
        });
      }

      if (type === SearchType.FOLDERS) {
        const folderCount = await this.prisma.folderPermission.count({
          where: {
            userId,
            folder: {
              name: {
                contains: query,
                mode: 'insensitive',
              },
            },
          },
        });
        totalCount = folderCount;
      }
    }

    if (type === SearchType.ALL) {
      const fileCount = await this.prisma.filePermission.count({
        where: {
          userId,
          file: {
            OR: [
              {
                originalName: {
                  contains: query,
                  mode: 'insensitive',
                },
              },
              {
                name: {
                  contains: query,
                  mode: 'insensitive',
                },
              },
            ],
          },
        },
      });

      const folderCount = await this.prisma.folderPermission.count({
        where: {
          userId,
          folder: {
            name: {
              contains: query,
              mode: 'insensitive' as const,
            },
          },
        },
      });
      totalCount = fileCount + folderCount;

      results.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

      const paginatedResults = results.slice(skip, skip + limitNum);
      results.length = 0;
      results.push(...paginatedResults);
    }

    const totalPages = Math.ceil(totalCount / limitNum);

    console.log('Search results:', {
      resultsCount: results.length,
      total: totalCount,
      page: pageNum,
      limit: limitNum,
      totalPages,
    });

    return {
      results,
      total: totalCount,
      page: pageNum,
      limit: limitNum,
      totalPages,
    };
  }
}

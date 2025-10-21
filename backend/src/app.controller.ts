import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getApiInfo(): object {
    return {
      message: 'File Storage API',
      version: '1.0.0',
      endpoints: {
        health: '/api/health',
        auth: '/api/auth',
        files: '/api/files',
        folders: '/api/folders',
        users: '/api/users',
        search: '/api/search',
        permissions: '/api/permissions',
        jobs: '/api/jobs',
      },
    };
  }

  @Get('favicon.ico')
  getFavicon(): string {
    return '';
  }
}

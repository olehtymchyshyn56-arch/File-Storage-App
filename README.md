# File Storage App


## Features

### Core Functionality
- **File Management**: Upload, download, rename, and delete files
- **Folder Organization**: Create, manage, and organize files in folders
- **User Authentication**: Google OAuth integration with JWT tokens
- **File Sharing**: Share files and folders with other users with permission levels
- **Search**: Real-time search across files and folders
- **Trash Management**: Soft delete with restore functionality

### User Experience
- **Responsive Design**: Mobile-first design with Tailwind CSS
- **Dark/Light Theme**: System preference detection with manual toggle
- **Internationalization**: Support for English and Ukrainian languages
- **Modern UI**: Clean, intuitive interface with Lucide React icons
- **Real-time Updates**: Live search and file operations

### Technical Features
- **Background Processing**: File processing with Bull queues and Redis
- **Image Optimization**: Automatic image resizing and optimization
- **Video Processing**: Video thumbnail generation
- **File Type Detection**: Automatic file type recognition and icons
- **Permission System**: Granular access control (View/Edit permissions)
- **API Documentation**: Swagger/OpenAPI documentation

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for build tooling
- **React Router** for navigation
- **TanStack Query** for data fetching
- **Tailwind CSS** for styling
- **React i18next** for internationalization
- **Lucide React** for icons
- **Axios** for HTTP requests

### Backend
- **NestJS** with TypeScript
- **Prisma** ORM with PostgreSQL
- **JWT** authentication
- **Passport** with Google OAuth
- **Bull** for job queues
- **Redis** for caching and queues
- **Multer** for file uploads
- **Sharp** for image processing
- **FFmpeg** for video processing
- **Winston** for logging
- **Swagger** for API documentation

### Infrastructure
- **PostgreSQL** database
- **Redis** for caching and job queues
- **Docker Compose** for local development
- **Docker** for containerization

## Prerequisites

- Node.js 18+ 
- npm or yarn
- PostgreSQL 15+
- Redis 6+
- Docker and Docker Compose (optional)

## Quick Start

### Using Docker Compose (Recommended)

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd file-storage-app
   ```

2. **Start the database and Redis**
   ```bash
   docker-compose up -d
   ```

3. **Install dependencies**
   ```bash
   # Backend
   cd backend
   npm install
   
   # Frontend
   cd ../frontend
   npm install
   ```

4. **Set up environment variables**
   ```bash
   # Backend
   cd backend
   cp .env.example .env
   # Edit .env with your configuration
   ```

5. **Set up the database**
   ```bash
   cd backend
   npx prisma generate
   npx prisma migrate dev
   npx prisma db seed
   ```

6. **Start the development servers**
   ```bash
   # Backend (Terminal 1)
   cd backend
   npm run start:dev
   
   # Frontend (Terminal 2)
   cd frontend
   npm run dev
   ```

7. **Access the application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:3000
   - API Documentation: http://localhost:3000/api

### Manual Setup

1. **Install PostgreSQL and Redis**
   - Install PostgreSQL 15+ and create a database
   - Install Redis 6+

2. **Configure environment variables**
   ```bash
   # Backend .env
   DATABASE_URL="postgresql://postgres:password@localhost:5432/filestorage"
   REDIS_URL="redis://localhost:6379"
   JWT_SECRET="your-jwt-secret"
   GOOGLE_CLIENT_ID="your-google-client-id"
   GOOGLE_CLIENT_SECRET="your-google-client-secret"
   ```

3. **Follow steps 3-7 from Docker Compose setup**

## Configuration

### Environment Variables

#### Backend (.env)
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/filestorage"
REDIS_URL="redis://localhost:6379"
JWT_SECRET="your-jwt-secret"
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
PORT=3000
NODE_ENV=development
```

#### Frontend (.env)
```env
VITE_API_URL=http://localhost:3000
VITE_GOOGLE_CLIENT_ID=your-google-client-id
```

### Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URIs:
   - `http://localhost:3000/auth/google/callback` (development)
   - `https://yourdomain.com/auth/google/callback` (production)

## 📁 Project Structure

```
file-storage-app/
├── frontend/                 # React frontend
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── contexts/       # React contexts
│   │   ├── hooks/          # Custom hooks
│   │   ├── api/            # API client functions
│   │   ├── types/          # TypeScript type definitions
│   │   ├── utils/          # Utility functions
│   │   └── locales/        # Translation files
│   └── package.json
├── backend/                 # NestJS backend
│   ├── src/
│   │   ├── auth/           # Authentication module
│   │   ├── files/          # File management
│   │   ├── folders/        # Folder management
│   │   ├── users/          # User management
│   │   ├── permissions/    # Sharing and permissions
│   │   ├── search/         # Search functionality
│   │   ├── jobs/           # Background job processing
│   │   ├── common/         # Shared utilities
│   │   └── prisma/         # Database schema and migrations
│   └── package.json
├── data/                   # Docker volume data
├── docker-compose.yml      # Docker services configuration
└── README.md
```

## 🔌 API Endpoints

### Authentication
- `POST /auth/google` - Google OAuth login
- `GET /auth/google/callback` - OAuth callback
- `POST /auth/refresh` - Refresh JWT token
- `POST /auth/logout` - Logout

### Files
- `GET /files` - Get user files
- `POST /files` - Upload file
- `GET /files/:id` - Get file details
- `PUT /files/:id` - Update file
- `DELETE /files/:id` - Delete file
- `GET /files/:id/download` - Download file

### Folders
- `GET /folders` - Get user folders
- `POST /folders` - Create folder
- `GET /folders/:id` - Get folder details
- `PUT /folders/:id` - Update folder
- `DELETE /folders/:id` - Delete folder

### Search
- `GET /search` - Search files and folders

### Permissions
- `POST /permissions/share` - Share file/folder
- `GET /permissions/shared` - Get shared items
- `DELETE /permissions/:id` - Revoke permission

## 🧪 Testing

### Backend Tests
```bash
cd backend
npm run test          # Unit tests
npm run test:e2e      # End-to-end tests
npm run test:cov      # Coverage report
```

### Frontend Tests
```bash
cd frontend
npm run test          # Unit tests
npm run test:coverage # Coverage report
```

## Deployment

### Production Build

1. **Build the frontend**
   ```bash
   cd frontend
   npm run build
   ```

2. **Build the backend**
   ```bash
   cd backend
   npm run build
   ```

3. **Set up production environment**
   - Configure production database
   - Set up Redis instance
   - Configure environment variables
   - Set up file storage (local or cloud)

### Docker Deployment

1. **Build Docker images**
   ```bash
   docker build -t file-storage-frontend ./frontend
   docker build -t file-storage-backend ./backend
   ```

2. **Deploy with Docker Compose**
   ```bash
   docker-compose -f docker-compose.prod.yml up -d
   ```



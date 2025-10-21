import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Download, 
  Share2, 
  Edit, 
  Trash2, 
  ArrowLeft,
  FileText,
  Image,
  Video,
  Music,
  File
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { filesApi } from '../../api/files.api';
import { bytesToSize } from '../../utils/bytesToSize';
import { formatDateTime } from '../../utils/formatDateTime.js';
import { InlineLoader } from '../../components/Loader';
import type { File as FileType } from '../../types/file';

export const FileViewPage: React.FC = () => {
  const { t: _t } = useLanguage();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [file, setFile] = useState<FileType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    if (id) {
      loadFile();
    }
  }, [id]);

  const loadFile = async () => {
    if (!id) return;
    
    try {
      setIsLoading(true);
      setError(null);
      const fileData = await filesApi.getById(id);
      setFile(fileData);
    } catch (error) {
      console.error('File loading error:', error);
      setError('File not found or unavailable');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!file) return;

    try {
      setIsDownloading(true);
      const blob = await filesApi.download(file.id);
      
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = file.originalName || file.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('File loading error:', error);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleShare = () => {
    console.log('Share file:', file);
  };

  const handleRename = () => {
    console.log('Rename file:', file);
  };

  const handleDelete = () => {
    console.log('Delete file:', file);
  };

  const getFileIcon = (mimetype: string) => {
    if (mimetype.startsWith('image/')) {
      return <Image className="h-16 w-16 text-green-500" />;
    }
    if (mimetype.startsWith('video/')) {
      return <Video className="h-16 w-16 text-blue-500" />;
    }
    if (mimetype.startsWith('audio/')) {
      return <Music className="h-16 w-16 text-purple-500" />;
    }
    if (mimetype.includes('text/') || mimetype.includes('document')) {
      return <FileText className="h-16 w-16 text-blue-600" />;
    }
    return <File className="h-16 w-16 text-gray-500" />;
  };

  const canPreview = (mimetype: string) => {
    return mimetype.startsWith('image/') || 
           mimetype.startsWith('video/') || 
           mimetype.startsWith('audio/') ||
           mimetype.includes('text/') ||
           mimetype.includes('pdf');
  };

  const renderPreview = () => {
    if (!file || !canPreview(file.mimetype)) {
      return (
        <div className="flex flex-col items-center justify-center h-96 bg-gray-50 rounded-lg">
          {getFileIcon(file?.mimetype || '')}
          <p className="text-gray-500 mt-4">Попередній перегляд недоступний</p>
        </div>
      );
    }

    const viewUrl = filesApi.getViewUrl(file.id);

    if (file.mimetype.startsWith('image/')) {
      return (
        <div className="flex items-center justify-center h-96 bg-gray-50 rounded-lg">
          <img
            src={viewUrl}
            alt={file.originalName || file.name}
            className="max-h-full max-w-full object-contain rounded-lg shadow-lg"
          />
        </div>
      );
    }

    if (file.mimetype.startsWith('video/')) {
      return (
        <div className="flex items-center justify-center h-96 bg-gray-50 rounded-lg">
          <video
            src={viewUrl}
            controls
            className="max-h-full max-w-full rounded-lg shadow-lg"
          >
            Ваш браузер не підтримує відео.
          </video>
        </div>
      );
    }

    if (file.mimetype.startsWith('audio/')) {
      return (
        <div className="flex items-center justify-center h-96 bg-gray-50 rounded-lg">
          <audio
            src={viewUrl}
            controls
            className="w-full max-w-md"
          >
            Ваш браузер не підтримує аудіо.
          </audio>
        </div>
      );
    }

    if (file.mimetype.includes('text/') || file.mimetype.includes('pdf')) {
      return (
        <div className="h-96 bg-gray-50 rounded-lg">
          <iframe
            src={viewUrl}
            className="w-full h-full rounded-lg"
            title={file.originalName || file.name}
          />
        </div>
      );
    }

    return null;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <InlineLoader text="Завантаження файлу..." />
      </div>
    );
  }

  if (error || !file) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error || 'Файл не знайдено'}
          </div>
          <button
            onClick={() => navigate('/')}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors"
          >
            Повернутися до файлів
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/')}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">{file.originalName || file.name}</h1>
                <p className="text-sm text-gray-500">
                  {bytesToSize(file.size)} • {formatDateTime(file.createdAt)}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={handleDownload}
                disabled={isDownloading}
                className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              >
                {isDownloading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-gray-500 border-t-transparent mr-2" />
                ) : (
                  <Download className="h-4 w-4 mr-2" />
                )}
                Завантажити
              </button>

              <button
                onClick={handleShare}
                className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <Share2 className="h-4 w-4 mr-2" />
                Поділитися
              </button>

              <button
                onClick={handleRename}
                className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <Edit className="h-4 w-4 mr-2" />
                Перейменувати
              </button>

              <button
                onClick={handleDelete}
                className="inline-flex items-center px-3 py-2 border border-red-300 shadow-sm text-sm leading-4 font-medium rounded-md text-red-700 bg-white hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Видалити
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Попередній перегляд</h2>
              {renderPreview()}
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Інформація про файл</h2>
              
              <dl className="space-y-4">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Назва</dt>
                  <dd className="text-sm text-gray-900">{file.originalName || file.name}</dd>
                </div>
                
                <div>
                  <dt className="text-sm font-medium text-gray-500">Розмір</dt>
                  <dd className="text-sm text-gray-900">{bytesToSize(file.size)}</dd>
                </div>
                
                <div>
                  <dt className="text-sm font-medium text-gray-500">Тип файлу</dt>
                  <dd className="text-sm text-gray-900">{file.mimetype}</dd>
                </div>
                
                <div>
                  <dt className="text-sm font-medium text-gray-500">Створено</dt>
                  <dd className="text-sm text-gray-900">{formatDateTime(file.createdAt)}</dd>
                </div>
                
                <div>
                  <dt className="text-sm font-medium text-gray-500">Останнє оновлення</dt>
                  <dd className="text-sm text-gray-900">{formatDateTime(file.updatedAt)}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
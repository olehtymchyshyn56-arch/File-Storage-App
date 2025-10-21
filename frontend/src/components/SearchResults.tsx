import React from 'react';
import { File, Folder, Calendar, HardDrive, Search } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { SearchResult } from '../types/search';
import { formatFileSize } from '../utils/formatFileSize';
import { formatDate } from '../utils/formatDate';

interface SearchResultsProps {
  results: SearchResult[];
  isLoading: boolean;
  onFileClick: (file: SearchResult) => void;
  onFolderClick: (folder: SearchResult) => void;
  className?: string;
  error?: Error | null;
}

export const SearchResults: React.FC<SearchResultsProps> = ({
  results,
  isLoading,
  onFileClick,
  onFolderClick,
  className = '',
  error,
}) => {
  const { t } = useLanguage();
  
  if (error) {
    return (
      <div className={`text-center py-8 ${className}`}>
        <div className="text-red-400 mb-2">
          <Search className="h-12 w-12 mx-auto" />
        </div>
        <p className="text-red-500">{t('errors.networkError')}</p>
        <p className="text-sm text-gray-400">
          {error instanceof Error ? error.message : t('errors.unknownError')}
        </p>
        <button
          onClick={() => window.location.reload()}
          className="mt-2 px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          {t('common.tryAgain')}
        </button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className={`space-y-3 ${className}`}>
        {[...Array(5)].map((_, index) => (
          <div key={index} className="animate-pulse">
            <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <div className="w-8 h-8 bg-gray-200 rounded"></div>
              <div className="flex-1">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!results || results.length === 0) {
    return (
      <div className={`text-center py-8 ${className}`}>
        <div className="text-gray-400 mb-2">
          <Search className="h-12 w-12 mx-auto" />
        </div>
        <p className="text-gray-500">Нічого не знайдено</p>
        <p className="text-sm text-gray-400">Спробуйте змінити пошуковий запит</p>
      </div>
    );
  }

  return (
    <div className={`space-y-2 ${className}`}>
      {results.map((result) => (
        <div
          key={result.id}
          className="flex items-center space-x-3 p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-gray-300 hover:shadow-sm transition-all cursor-pointer"
          onClick={() => {
            if (result.type === 'file') {
              onFileClick(result);
            } else {
              onFolderClick(result);
            }
          }}
        >
          <div className="flex-shrink-0">
            {result.type === 'file' ? (
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <File className="h-4 w-4 text-blue-600" />
              </div>
            ) : (
              <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
                <Folder className="h-4 w-4 text-yellow-600" />
              </div>
            )}
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2">
              <p className="text-sm font-medium text-gray-900 truncate">
                {result.name}
              </p>
              {result.type === 'file' && result.mimetype && (
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                  {result.mimetype.split('/')[1]?.toUpperCase() || 'FILE'}
                </span>
              )}
            </div>
            
            <div className="flex items-center space-x-4 text-xs text-gray-500 mt-1">
              {result.folderName && (
                <div className="flex items-center space-x-1">
                  <Folder className="h-3 w-3" />
                  <span>{result.folderName}</span>
                </div>
              )}
              
              {result.type === 'file' && result.size && (
                <div className="flex items-center space-x-1">
                  <HardDrive className="h-3 w-3" />
                  <span>{formatFileSize(result.size)}</span>
                </div>
              )}
              
              <div className="flex items-center space-x-1">
                <Calendar className="h-3 w-3" />
                <span>{formatDate(result.updatedAt)}</span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

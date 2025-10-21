import React from 'react';
import { FolderOpen, File, Search, Upload } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface EmptyStateProps {
  type: 'files' | 'folders' | 'search' | 'upload';
  title?: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export const EmptyState: React.FC<EmptyStateProps> = ({ 
  type, 
  title, 
  description, 
  action 
}) => {
  const { t } = useLanguage();
  
  const getIcon = () => {
    switch (type) {
      case 'files':
        return <File className="h-16 w-16 text-gray-400" />;
      case 'folders':
        return <FolderOpen className="h-16 w-16 text-gray-400" />;
      case 'search':
        return <Search className="h-16 w-16 text-gray-400" />;
      case 'upload':
        return <Upload className="h-16 w-16 text-gray-400" />;
      default:
        return <File className="h-16 w-16 text-gray-400" />;
    }
  };

  const getDefaultContent = () => {
    switch (type) {
      case 'files':
        return {
          title: t('files.noFiles'),
          description: t('files.noFiles'),
        };
      case 'folders':
        return {
          title: t('folders.noFolders'),
          description: t('folders.noFolders'),
        };
      case 'search':
        return {
          title: t('search.noResults'),
          description: t('search.noResults'),
        };
      case 'upload':
        return {
          title: t('upload.title'),
          description: t('upload.dragAndDrop'),
        };
      default:
        return {
          title: t('common.empty'),
          description: t('common.empty'),
        };
    }
  };

  const content = {
    title: title || getDefaultContent().title,
    description: description || getDefaultContent().description,
  };

  return (
    <div className="flex flex-col items-center justify-center py-12 px-4">
      <div className="mb-4">
        {getIcon()}
      </div>
      <h3 className="text-lg font-medium text-gray-900 mb-2">
        {content.title}
      </h3>
      <p className="text-gray-500 text-center mb-6 max-w-sm">
        {content.description}
      </p>
      {action && (
        <button
          onClick={action.onClick}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
        >
          {action.label}
        </button>
      )}
    </div>
  );
};

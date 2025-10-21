import React, { useState } from 'react';
import { 
  MoreVertical, 
  Share2, 
  Edit, 
  Eye,
  Image,
  Video
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import type { File as FileType } from '../types/file';
import { getFileIcon } from '../utils/getFileIcon';
import { bytesToSize } from '../utils/bytesToSize';
import { formatDate } from '../utils/formatDate';
import { DeleteFileMenuItem } from './DeleteFileButton';

interface FileCardProps {
  file: FileType;
  onShare: (file: FileType) => void;
  onRename: (file: FileType) => void;
  onDelete: (file: FileType) => void;
  onView: (file: FileType) => void;
}

export const FileCard: React.FC<FileCardProps> = ({
  file,
  onShare,
  onRename,
  onDelete,
  onView,
}) => {
  const { t: _t } = useLanguage();
  const [showMenu, setShowMenu] = useState(false);

  const handleMenuAction = (action: () => void) => {
    action();
    setShowMenu(false);
  };


  const getFileThumbnail = () => {
    if (file.mimetype?.startsWith('image/')) {
      return (
        <div className="w-full h-32 bg-gray-100 rounded-lg overflow-hidden">
          <img
            src={file.url}
            alt={file.name}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              e.currentTarget.nextElementSibling?.classList.remove('hidden');
            }}
          />
          <div className="hidden w-full h-full flex items-center justify-center">
            <Image className="h-8 w-8 text-gray-400" />
          </div>
        </div>
      );
    }
    
    if (file.mimetype?.startsWith('video/')) {
      return (
        <div className="w-full h-32 bg-gray-100 rounded-lg overflow-hidden relative">
          <video
            src={file.url}
            className="w-full h-full object-cover"
            muted
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              e.currentTarget.nextElementSibling?.classList.remove('hidden');
            }}
          />
          <div className="hidden w-full h-full flex items-center justify-center">
            <Video className="h-8 w-8 text-gray-400" />
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-8 h-8 bg-black bg-opacity-50 rounded-full flex items-center justify-center">
              <div className="w-0 h-0 border-l-[6px] border-l-white border-y-[4px] border-y-transparent ml-1"></div>
            </div>
          </div>
        </div>
      );
    }
    
    return (
      <div className="w-full h-32 bg-gray-100 rounded-lg flex items-center justify-center">
        {getFileIcon(file.mimetype || 'application/octet-stream', 32)}
      </div>
    );
  };

  const handleFileClick = () => {
    onView(file);
  };

  return (
    <div 
      className="group relative bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 hover:shadow-md transition-all duration-200 cursor-pointer"
      onClick={handleFileClick}
    >
      <div className="p-4 pb-2">
        {getFileThumbnail()}
      </div>

      <div className="px-4 pb-4">
        <div className="flex items-start space-x-3">
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-medium text-gray-900 truncate" title={file.originalName || file.name}>
              {file.originalName || file.name}
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              {bytesToSize(file.size)}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              {formatDate(file.createdAt)}
            </p>
          </div>

          <div className="flex-shrink-0">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowMenu(!showMenu);
              }}
              className="p-1 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <MoreVertical className="h-4 w-4" />
            </button>

            {showMenu && (
              <div 
                className="absolute right-2 top-12 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-10"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={() => handleMenuAction(() => onView(file))}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
                >
                  <Eye className="h-4 w-4" />
                  <span>Переглянути</span>
                </button>
                

                <div className="border-t border-gray-100 my-1" />

                <button
                  onClick={() => handleMenuAction(() => onShare(file))}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
                >
                  <Share2 className="h-4 w-4" />
                  <span>Поділитися</span>
                </button>

                    <button
                      onClick={() => handleMenuAction(() => onRename(file))}
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
                    >
                      <Edit className="h-4 w-4" />
                      <span>Перейменувати</span>
                    </button>

                    <div className="border-t border-gray-100 my-1" />

                    <DeleteFileMenuItem
                      file={file}
                      onDelete={onDelete}
                      onClose={() => setShowMenu(false)}
                    />
              </div>
            )}
          </div>
        </div>
      </div>

      {file.size === 0 && (
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-200 rounded-b-lg">
          <div className="h-full bg-blue-500 rounded-b-lg animate-pulse" style={{ width: '60%' }}></div>
        </div>
      )}
    </div>
  );
};

export const FileListItem: React.FC<FileCardProps> = ({
  file,
  onShare,
  onRename,
  onDelete,
  onView,
}) => {
  const [showMenu, setShowMenu] = useState(false);

  const handleMenuAction = (action: () => void) => {
    action();
    setShowMenu(false);
  };

  return (
    <div className="group flex items-center space-x-4 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors">
      <div className="flex-shrink-0">
        {getFileIcon(file.mimetype || 'application/octet-stream', 20)}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 truncate">{file.originalName || file.name}</p>
      </div>

      <div className="flex-shrink-0 text-sm text-gray-500">
        {bytesToSize(file.size)}
      </div>

      <div className="flex-shrink-0 text-sm text-gray-500">
        {formatDate(file.createdAt)}
      </div>

      <div className="flex-shrink-0 relative">
        <button
          onClick={() => setShowMenu(!showMenu)}
          className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <MoreVertical className="h-4 w-4" />
        </button>

        {showMenu && (
          <div className="absolute right-0 top-8 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10">
            <button
              onClick={() => handleMenuAction(() => onView(file))}
              className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
            >
              <Eye className="h-4 w-4" />
              <span>Переглянути</span>
            </button>

            <button
              onClick={() => handleMenuAction(() => onShare(file))}
              className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
            >
              <Share2 className="h-4 w-4" />
              <span>Поділитися</span>
            </button>

            <button
              onClick={() => handleMenuAction(() => onRename(file))}
              className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
            >
              <Edit className="h-4 w-4" />
              <span>Перейменувати</span>
            </button>

            <div className="border-t border-gray-100 my-1" />

            <DeleteFileMenuItem
              file={file}
              onDelete={onDelete}
              onClose={() => setShowMenu(false)}
            />
          </div>
        )}
      </div>
    </div>
  );
};

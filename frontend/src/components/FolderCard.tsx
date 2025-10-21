import React, { useState } from 'react';
import { 
  Folder, 
  FolderOpen, 
  MoreVertical, 
  Edit, 
  Trash2, 
  Share2,
  Plus,
  Star
} from 'lucide-react';
import type { Folder as FolderType } from '../types/folder';
import { formatDate } from '../utils/formatDate';
import { useLanguage } from '../contexts/LanguageContext';

interface FolderCardProps {
  folder: FolderType;
  onSelect: (folder: FolderType) => void;
  onRename: (folder: FolderType) => void;
  onDelete: (folder: FolderType) => void;
  onShare: (folder: FolderType) => void;
  onCreateSubfolder: (folder: FolderType) => void;
  onToggleStar?: (folder: FolderType) => void;
}

export const FolderCard: React.FC<FolderCardProps> = ({
  folder,
  onSelect,
  onRename,
  onDelete,
  onShare,
  onCreateSubfolder,
  onToggleStar,
}) => {
  const { t } = useLanguage();
  const [showMenu, setShowMenu] = useState(false);

  const handleMenuAction = (action: () => void) => {
    action();
    setShowMenu(false);
  };

  const handleClick = () => {
    onSelect(folder);
  };

  return (
    <div 
      className="group relative bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 hover:shadow-md transition-all duration-200 cursor-pointer"
      onClick={handleClick}
    >
      <div className="p-4">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0">
            <Folder className="h-8 w-8 text-blue-500" />
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-medium text-gray-900 dark:text-gray-500 truncate" title={folder.name}>
              {folder.name}
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              {folder._count ? `${folder._count.files} ${t('folders.fileCount')}, ${folder._count.children} ${t('folders.folderCount')}` : t('folders.emptyFolder')}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              {formatDate(folder.createdAt)}
            </p>
          </div>

          <div className="flex-shrink-0 flex items-center space-x-1">
            {onToggleStar && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleStar(folder);
                }}
                className={`p-1 rounded transition-colors ${
                  folder.isStarred
                    ? 'text-yellow-500 hover:text-yellow-600'
                    : 'text-gray-400 dark:text-gray-500 hover:text-yellow-500'
                } opacity-0 group-hover:opacity-100 transition-opacity`}
                title={folder.isStarred ? t('folders.unstarFolder') : t('folders.starFolder')}
              >
                <Star className={`h-4 w-4 ${folder.isStarred ? 'fill-current' : ''}`} />
              </button>
            )}
            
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
                  onClick={() => handleMenuAction(() => onSelect(folder))}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
                >
                  <FolderOpen className="h-4 w-4" />
                  <span>{t('common.open')}</span>
                </button>

                <button
                  onClick={() => handleMenuAction(() => onCreateSubfolder(folder))}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
                >
                  <Plus className="h-4 w-4" />
                  <span>{t('folders.createSubfolder')}</span>
                </button>

                <div className="border-t border-gray-100 my-1" />

                <button
                  onClick={() => handleMenuAction(() => onShare(folder))}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
                >
                  <Share2 className="h-4 w-4" />
                  <span>{t('common.share')}</span>
                </button>

                {onToggleStar && (
                  <button
                    onClick={() => handleMenuAction(() => onToggleStar(folder))}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
                  >
                    <Star className={`h-4 w-4 ${folder.isStarred ? 'fill-current text-yellow-500' : ''}`} />
                    <span>{folder.isStarred ? t('folders.unstarFolder') : t('folders.starFolder')}</span>
                  </button>
                )}

                <button
                  onClick={() => handleMenuAction(() => onRename(folder))}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
                >
                  <Edit className="h-4 w-4" />
                  <span>{t('common.edit')}</span>
                </button>

                <div className="border-t border-gray-100 my-1" />

                <button
                  onClick={() => handleMenuAction(() => onDelete(folder))}
                  className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center space-x-2"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>{t('common.delete')}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const FolderListItem: React.FC<FolderCardProps> = ({
  folder,
  onSelect,
  onRename,
  onDelete,
  onShare,
  onCreateSubfolder,
  onToggleStar,
}) => {
  const { t } = useLanguage();
  const [showMenu, setShowMenu] = useState(false);

  const handleMenuAction = (action: () => void) => {
    action();
    setShowMenu(false);
  };

  const handleClick = () => {
    onSelect(folder);
  };

  return (
    <div 
      className="group flex items-center space-x-4 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors cursor-pointer"
      onClick={handleClick}
    >
      <div className="flex-shrink-0">
        <Folder className="h-5 w-5 text-blue-500" />
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 dark:text-gray-500 truncate">{folder.name}</p>
      </div>

      <div className="flex-shrink-0 text-sm text-gray-500 dark:text-gray-400">
        {folder._count ? `${folder._count.files + folder._count.children} ${t('folders.elements')}` : t('folders.emptyFolder')}
      </div>

      <div className="flex-shrink-0 text-sm text-gray-500 dark:text-gray-400">
        {formatDate(folder.createdAt)}
      </div>
    
      <div className="flex-shrink-0 relative">
        <button
          onClick={(e) => {
            e.stopPropagation();
            setShowMenu(!showMenu);
          }}
          className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <MoreVertical className="h-4 w-4" />
        </button>

        {showMenu && (
          <div 
            className="absolute right-0 top-8 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => handleMenuAction(() => onSelect(folder))}
              className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
            >
              <FolderOpen className="h-4 w-4" />
              <span>Відкрити</span>
            </button>

            <button
              onClick={() => handleMenuAction(() => onCreateSubfolder(folder))}
              className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
            >
              <Plus className="h-4 w-4" />
              <span>{t('folders.createSubfolder')}</span>
            </button>

            <button
              onClick={() => handleMenuAction(() => onShare(folder))}
              className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
            >
              <Share2 className="h-4 w-4" />
              <span>{t('common.share')}</span>
            </button>

            {onToggleStar && (
              <button
                onClick={() => handleMenuAction(() => onToggleStar(folder))}
                className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
              >
                <Star className={`h-4 w-4 ${folder.isStarred ? 'fill-current text-yellow-500' : ''}`} />
                <span>{folder.isStarred ? t('folders.unstarFolder') : t('folders.starFolder')}</span>
              </button>
            )}

            <button
              onClick={() => handleMenuAction(() => onRename(folder))}
              className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
            >
              <Edit className="h-4 w-4" />
              <span>{t('common.edit')}</span>
            </button>

            <button
              onClick={() => handleMenuAction(() => onDelete(folder))}
              className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center space-x-2"
            >
              <Trash2 className="h-4 w-4" />
              <span>{t('common.delete')}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

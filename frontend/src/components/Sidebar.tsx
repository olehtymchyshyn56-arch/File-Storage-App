import React, { useState } from 'react';
import { 
  Folder, 
  FolderOpen, 
  ChevronRight, 
  ChevronDown, 
  Plus,
  Home,
  Star,
  Clock,
  Trash2,
  Users
} from 'lucide-react';
import type { Folder as FolderType } from '../types/folder';
import { useLanguage } from '../contexts/LanguageContext';

interface SidebarProps {
  folders: FolderType[];
  selectedFolderId: string | null;
  onFolderSelect: (folderId: string | null) => void;
  onCreateFolder: (parentId?: string) => void;
  onNavigateToHome?: () => void;
  onNavigateToStarred?: () => void;
  onNavigateToRecent?: () => void;
  onNavigateToTrash?: () => void;
  onNavigateToShared?: () => void;
  currentView?: 'home' | 'starred' | 'recent' | 'trash' | 'shared';
  isLoading?: boolean;
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  folders,
  selectedFolderId,
  onFolderSelect,
  onCreateFolder,
  onNavigateToHome,
  onNavigateToStarred,
  onNavigateToRecent,
  onNavigateToTrash,
  onNavigateToShared,
  currentView = 'home',
  isLoading = false,
  isOpen = true,
  onClose,
}) => {
  const { t } = useLanguage();
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());

  const toggleFolder = (folderId: string) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(folderId)) {
      newExpanded.delete(folderId);
    } else {
      newExpanded.add(folderId);
    }
    setExpandedFolders(newExpanded);
  };

  const renderFolder = (folder: FolderType, level: number = 0) => {
    const isExpanded = expandedFolders.has(folder.id);
    const isSelected = selectedFolderId === folder.id;
    const hasChildren = folder.children && folder.children.length > 0;

    return (
      <div key={folder.id}>
        <div
          className={`
            flex items-center space-x-2 px-3 py-2 rounded-lg cursor-pointer transition-colors
            ${isSelected 
              ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400' 
              : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
            }
          `}
          style={{ paddingLeft: `${12 + level * 20}px` }}
          onClick={() => {
            onFolderSelect(folder.id);
            if (onClose) onClose();
          }}
        >
          {hasChildren ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleFolder(folder.id);
              }}
              className="p-0.5 hover:bg-gray-200 dark:hover:bg-gray-600 rounded"
            >
              {isExpanded ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </button>
          ) : (
            <div className="w-5" />
          )}
          
          {isExpanded ? (
            <FolderOpen className="h-4 w-4 text-blue-500 dark:text-blue-400" />
          ) : (
            <Folder className="h-4 w-4 text-gray-500 dark:text-gray-400" />
          )}
          
          <span className="text-sm font-medium truncate">{folder.name}</span>
          
          {folder._count && (
            <span className="text-xs text-gray-500 dark:text-gray-400 ml-auto">
              {folder._count.files + folder._count.children}
            </span>
          )}
        </div>

        {isExpanded && hasChildren && (
          <div>
            {folder.children?.map((child) => renderFolder(child, level + 1))}
          </div>
        )}
      </div>
    );
  };


  return (
    <>
      {isOpen && onClose && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      
      <div className={`
        w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col h-full
        ${onClose ? 'fixed lg:relative inset-y-0 left-0 z-50 lg:z-auto' : 'relative'}
        ${onClose ? (isOpen ? 'translate-x-0' : '-translate-x-full') : ''}
        ${onClose ? 'transition-transform duration-300 ease-in-out' : ''}
      `}>
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{t('folders.title')}</h2>
            <button
              onClick={() => onCreateFolder()}
              className="p-1.5 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              title={t('folders.createFolder')}
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="p-2 border-b border-gray-200 dark:border-gray-700">
          <nav className="space-y-1">
            <button
              onClick={onNavigateToHome || (() => onFolderSelect(null))}
              className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                currentView === 'home' && selectedFolderId === null
                  ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <Home className="h-4 w-4 mr-3" />
              {t('navigation.home')}
            </button>
            
            {onNavigateToStarred && (
              <button
                onClick={onNavigateToStarred}
                className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                  currentView === 'starred'
                    ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                <Star className="h-4 w-4 mr-3" />
                {t('navigation.starred')}
              </button>
            )}
            
            {onNavigateToRecent && (
              <button
                onClick={onNavigateToRecent}
                className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                  currentView === 'recent'
                    ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                <Clock className="h-4 w-4 mr-3" />
                {t('navigation.recent')}
              </button>
            )}
            
            {onNavigateToTrash && (
              <button
                onClick={onNavigateToTrash}
                className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                  currentView === 'trash'
                    ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                <Trash2 className="h-4 w-4 mr-3" />
                {t('navigation.trash')}
              </button>
            )}
            
            {onNavigateToShared && (
              <button
                onClick={onNavigateToShared}
                className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                  currentView === 'shared'
                    ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                <Users className="h-4 w-4 mr-3" />
                {t('navigation.shared')}
              </button>
            )}
          </nav>
        </div>


        <div className="border-t border-gray-200 dark:border-gray-700 my-2" />

        <div className="flex-1 overflow-y-auto p-2">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-2 border-gray-300 dark:border-gray-600 border-t-blue-600"></div>
            </div>
          ) : folders.length === 0 ? (
            <div className="text-center py-8">
              <Folder className="h-8 w-8 text-gray-400 dark:text-gray-500 mx-auto mb-2" />
              <p className="text-sm text-gray-500 dark:text-gray-400">{t('folders.noFolders')}</p>
            </div>
          ) : (
            <div className="space-y-1">
              {folders.map((folder) => renderFolder(folder))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

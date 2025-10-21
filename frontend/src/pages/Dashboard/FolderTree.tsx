import React, { useState } from 'react';
import { 
  Folder, 
  FolderOpen, 
  ChevronRight, 
  ChevronDown, 
  Plus,
  MoreVertical,
  Edit,
  Share2
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { DeleteFolderMenuItem } from '../../components/DeleteFolderButton';
import type { Folder as FolderType } from '../../types/folder';

interface FolderTreeProps {
  folders: FolderType[];
  selectedFolderId: string | null;
  onFolderSelect: (folderId: string | null) => void;
  onCreateFolder: (parentId?: string) => void;
  onRenameFolder: (folder: FolderType) => void;
  onDeleteFolder: (folder: FolderType) => Promise<void>;
  onShareFolder: (folder: FolderType) => void;
  isLoading?: boolean;
}

export const FolderTree: React.FC<FolderTreeProps> = ({
  folders,
  selectedFolderId,
  onFolderSelect,
  onCreateFolder,
  onRenameFolder,
  onDeleteFolder,
  onShareFolder,
  isLoading = false,
}) => {
  const { t: _t } = useLanguage();
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  const toggleFolder = (folderId: string) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(folderId)) {
      newExpanded.delete(folderId);
    } else {
      newExpanded.add(folderId);
    }
    setExpandedFolders(newExpanded);
  };

  const buildFolderTree = (parentId: string | null = null, level: number = 0): FolderType[] => {
    return folders
      .filter(folder => folder.parentId === parentId)
      .map(folder => ({
        ...folder,
        level,
        children: buildFolderTree(folder.id, level + 1),
      }));
  };

  const renderFolder = (folder: FolderType & { level: number; children: FolderType[] }) => {
    const isExpanded = expandedFolders.has(folder.id);
    const isSelected = selectedFolderId === folder.id;
    const hasChildren = folder.children && folder.children.length > 0;

    return (
      <div key={folder.id}>
        <div
          className={`
            flex items-center space-x-2 px-3 py-2 rounded-lg cursor-pointer transition-colors group
            ${isSelected 
              ? 'bg-blue-100 text-blue-700' 
              : 'hover:bg-gray-100 text-gray-700'
            }
          `}
          style={{ paddingLeft: `${12 + folder.level * 20}px` }}
          onClick={() => onFolderSelect(folder.id)}
        >
          {hasChildren ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleFolder(folder.id);
              }}
              className="p-0.5 hover:bg-gray-200 rounded"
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
            <FolderOpen className="h-4 w-4 text-blue-500" />
          ) : (
            <Folder className="h-4 w-4 text-gray-500" />
          )}
          
          <span className="text-sm font-medium truncate flex-1">{folder.name}</span>
          
          {folder._count && (
            <span className="text-xs text-gray-500">
              {folder._count.files + folder._count.children}
            </span>
          )}

          <div className="opacity-0 group-hover:opacity-100 transition-opacity relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setActiveMenuId(activeMenuId === folder.id ? null : folder.id);
              }}
              className="p-1 hover:bg-gray-200 rounded"
            >
              <MoreVertical className="h-3 w-3" />
            </button>

            {activeMenuId === folder.id && (
              <div className="absolute right-0 top-8 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onCreateFolder(folder.id);
                    setActiveMenuId(null);
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center space-x-2"
                >
                  <Plus className="h-4 w-4" />
                  <span>Створити підпапку</span>
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onRenameFolder(folder);
                    setActiveMenuId(null);
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center space-x-2"
                >
                  <Edit className="h-4 w-4" />
                  <span>Перейменувати</span>
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onShareFolder(folder);
                    setActiveMenuId(null);
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center space-x-2"
                >
                  <Share2 className="h-4 w-4" />
                  <span>Поділитися</span>
                </button>

                <div className="border-t border-gray-100 my-1" />

                <DeleteFolderMenuItem
                  folder={folder}
                  onDelete={onDeleteFolder}
                  onClose={() => setActiveMenuId(null)}
                />
              </div>
            )}
          </div>
        </div>

        {isExpanded && hasChildren && (
          <div>
            {folder.children.map((child) => renderFolder(child as FolderType & { level: number; children: FolderType[] }))}
          </div>
        )}
      </div>
    );
  };

  const folderTree = buildFolderTree();

  React.useEffect(() => {
    const handleClickOutside = () => {
      setActiveMenuId(null);
    };

    if (activeMenuId) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [activeMenuId]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-6 w-6 border-2 border-gray-300 border-t-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {folderTree.length === 0 ? (
        <div className="text-center py-8">
          <Folder className="h-8 w-8 text-gray-400 mx-auto mb-2" />
          <p className="text-sm text-gray-500">Немає папок</p>
          <button
            onClick={() => onCreateFolder()}
            className="mt-2 text-xs text-blue-600 hover:text-blue-700"
          >
            Створити першу папку
          </button>
        </div>
      ) : (
        folderTree.map((folder) => renderFolder(folder as FolderType & { level: number; children: FolderType[] }))
      )}
    </div>
  );
};

import React, { useState } from 'react';
import { Trash2, AlertTriangle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import type { Folder } from '../types/folder';

interface DeleteFolderButtonProps {
  folder: Folder;
  onDelete: (folder: Folder) => Promise<void>;
  isDeleting?: boolean;
  className?: string;
}

export const DeleteFolderButton: React.FC<DeleteFolderButtonProps> = ({
  folder,
  onDelete,
  isDeleting = false,
  className = '',
}) => {
  const { t } = useLanguage();
  const [showConfirm, setShowConfirm] = useState(false);

  const handleDelete = async () => {
    try {
      await onDelete(folder);
      setShowConfirm(false);
    } catch (error) {
    }
  };

  const handleCancel = () => {
    setShowConfirm(false);
  };

  if (showConfirm) {
    return (
      <div className={`bg-red-50 border border-red-200 rounded-lg p-3 ${className}`}>
        <div className="flex items-start space-x-3">
          <AlertTriangle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="text-sm font-medium text-red-800">
              Delete folder "{folder.name}"?
            </h3>
            <p className="text-sm text-red-600 mt-1">
              This action is irreversible. All files and subfolders will be deleted.
            </p>
            <div className="flex items-center space-x-2 mt-3">
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="px-3 py-1.5 text-xs font-medium text-white bg-red-600 border border-transparent rounded hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-1"
              >
                {isDeleting ? (
                  <div className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent" />
                ) : (
                  <Trash2 className="h-3 w-3" />
                )}
                <span>{isDeleting ? t('common.loading') : t('common.delete')}</span>
              </button>
              <button
                onClick={handleCancel}
                disabled={isDeleting}
                className="px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              >
{t('common.cancel')}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={() => setShowConfirm(true)}
      disabled={isDeleting}
      className={`
        inline-flex items-center space-x-1 px-2 py-1 text-xs font-medium text-red-600 
        hover:text-red-700 hover:bg-red-50 rounded transition-colors
        disabled:opacity-50 disabled:cursor-not-allowed
        ${className}
      `}
      title="Delete folder"
    >
      <Trash2 className="h-3 w-3" />
      <span>Delete</span>
    </button>
  );
};

export const DeleteFolderMenuItem: React.FC<{
  folder: Folder;
  onDelete: (folder: Folder) => Promise<void>;
  isDeleting?: boolean;
  onClose?: () => void;
}> = ({ folder, onDelete, isDeleting = false, onClose }) => {
  const [showConfirm, setShowConfirm] = useState(false);

  const handleDelete = async () => {
    try {
      await onDelete(folder);
      setShowConfirm(false);
      onClose?.();
    } catch (error) {
    }
  };

  if (showConfirm) {
    return (
      <div className="px-4 py-3 bg-red-50 border-l-4 border-red-400">
        <div className="flex items-start space-x-2">
          <AlertTriangle className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-xs font-medium text-red-800">
              Delete folder "{folder.name}"?
            </p>
            <p className="text-xs text-red-600 mt-1">
              All files and subfolders will be deleted.
            </p>
            <div className="flex items-center space-x-2 mt-2">
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="px-2 py-1 text-xs font-medium text-white bg-red-600 rounded hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isDeleting ? 'Видалення...' : 'Так'}
              </button>
              <button
                onClick={() => setShowConfirm(false)}
                disabled={isDeleting}
                className="px-2 py-1 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50"
              >
                Ні
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={() => setShowConfirm(true)}
      disabled={isDeleting}
      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <Trash2 className="h-4 w-4" />
      <span>Видалити</span>
    </button>
  );
};

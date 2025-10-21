import React, { useState } from 'react';
import { Trash2, AlertTriangle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import type { File as FileType } from '../types/file';

interface DeleteFileButtonProps {
  file: FileType;
  onDelete: (file: FileType) => void;
  onClose?: () => void;
}

export const DeleteFileButton: React.FC<DeleteFileButtonProps> = ({
  file,
  onDelete,
  onClose,
}) => {
  const { t } = useLanguage();
  const [showConfirm, setShowConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await onDelete(file);
      setShowConfirm(false);
      onClose?.();
    } catch (error) {
      console.error('File deletion error:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  if (showConfirm) {
    return (
      <div className="absolute right-0 top-8 w-64 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
        <div className="p-4">
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0">
              <AlertTriangle className="h-5 w-5 text-red-500" />
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-medium text-gray-900">
                {t('files.delete')}?
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                {t('files.deleteConfirm')}
              </p>
            </div>
          </div>
          
          <div className="flex items-center justify-end space-x-2 mt-4">
            <button
              onClick={() => setShowConfirm(false)}
              disabled={isDeleting}
              className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
{t('common.cancel')}
            </button>
            <button
              onClick={handleDelete}
              disabled={isDeleting}
              className="px-3 py-1.5 text-sm font-medium text-white bg-red-600 border border-transparent rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-1"
            >
              {isDeleting ? (
                <div className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent" />
              ) : (
                <Trash2 className="h-3 w-3" />
              )}
              <span>{isDeleting ? t('common.loading') : t('common.delete')}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={() => setShowConfirm(true)}
      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center space-x-2"
    >
      <Trash2 className="h-4 w-4" />
      <span>Delete</span>
    </button>
  );
};

export const DeleteFileMenuItem: React.FC<DeleteFileButtonProps> = (props) => {
  return <DeleteFileButton {...props} />;
};

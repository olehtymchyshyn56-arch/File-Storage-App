import React, { useState, useEffect } from 'react';
import { X, Edit } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import type { File as FileType } from '../types/file';

interface RenameFileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRename: (id: string, name: string) => Promise<void>;
  file: FileType | null;
}

export const RenameFileModal: React.FC<RenameFileModalProps> = ({
  isOpen,
  onClose,
  onRename,
  file,
}) => {
  const { t } = useLanguage();
  const [fileName, setFileName] = useState('');
  const [isRenaming, setIsRenaming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (file && isOpen) {
      const nameWithoutExtension = (file.originalName || file.name).replace(/\.[^/.]+$/, '');
      setFileName(nameWithoutExtension);
      setError(null);
    }
  }, [file, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!file) return;
    
    if (!fileName.trim()) {
      setError('Назва файлу не може бути порожньою');
      return;
    }

    const originalExtension = (file.originalName || file.name).match(/\.[^/.]+$/)?.[0] || '';
    const newFileName = fileName.trim() + originalExtension;

    if (newFileName === (file.originalName || file.name)) {
      onClose();
      return;
    }

    setIsRenaming(true);
    setError(null);

    try {
      await onRename(file.id, newFileName);
      onClose();
    } catch (error) {
      setError(t('errors.unknownError'));
    } finally {
      setIsRenaming(false);
    }
  };

  const handleClose = () => {
    setFileName('');
    setError(null);
    onClose();
  };

  if (!isOpen || !file) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <Edit className="h-5 w-5 text-blue-500" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{t('files.rename')}</h2>
          </div>
          <button
            onClick={handleClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Назва файлу
            </label>
            <input
              type="text"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              placeholder="Введіть нову назву файлу"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              autoFocus
              disabled={isRenaming}
            />
            {error && (
              <p className="mt-1 text-sm text-red-600">{error}</p>
            )}
            <p className="mt-1 text-xs text-gray-500">
              Розширення файлу буде збережено автоматично
            </p>
          </div>

          <div className="flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={handleClose}
              disabled={isRenaming}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white dark:bg-gray-800 border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
              Скасувати
            </button>
            <button
              type="submit"
              disabled={isRenaming || !fileName.trim()}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              {isRenaming ? (
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
              ) : (
                <Edit className="h-4 w-4" />
              )}
              <span>{isRenaming ? 'Збереження...' : 'Зберегти'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

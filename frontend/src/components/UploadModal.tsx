import React, { useState, useRef, useCallback } from 'react';
import { 
  X, 
  Upload, 
  File, 
  AlertCircle, 
  CheckCircle, 
  XCircle,
  FolderPlus
} from 'lucide-react';
import { bytesToSize } from '../utils/bytesToSize';
import { ALLOWED_FILE_TYPES, MAX_FILE_SIZE } from '../utils/constants';
import { useLanguage } from '../contexts/LanguageContext';

interface UploadFile {
  id: string;
  file: File;
  progress: number;
  status: 'pending' | 'uploading' | 'completed' | 'error';
  error?: string;
}

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (files: File[], folderId?: string) => Promise<void>;
  currentFolderId?: string;
  folderName?: string;
}

export const UploadModal: React.FC<UploadModalProps> = ({
  isOpen,
  onClose,
  onUpload,
  currentFolderId,
  folderName,
}) => {
  const { t } = useLanguage();
  const [uploadFiles, setUploadFiles] = useState<UploadFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = (file: File): string | null => {
    if (file.size > MAX_FILE_SIZE) {
      return `${t('upload.fileTooBig')} "${file.name}". ${t('upload.maxFileSize')}: ${bytesToSize(MAX_FILE_SIZE)}`;
    }

    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      return `${t('upload.unsupportedType')} "${file.name}"`;
    }

    return null;
  };

  const addFiles = useCallback((files: FileList | File[]) => {
    const newFiles: UploadFile[] = [];
    
    Array.from(files).forEach((file) => {
      const error = validateFile(file);
      newFiles.push({
        id: Math.random().toString(36).substr(2, 9),
        file,
        progress: 0,
        status: error ? 'error' : 'pending',
        error: error || undefined,
      });
    });

    setUploadFiles(prev => [...prev, ...newFiles]);
  }, []);

  const removeFile = (fileId: string) => {
    setUploadFiles(prev => prev.filter(f => f.id !== fileId));
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      addFiles(e.target.files);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    if (e.dataTransfer.files) {
      addFiles(e.dataTransfer.files);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleUpload = async () => {
    const validFiles = uploadFiles
      .filter(f => f.status === 'pending')
      .map(f => f.file);

    if (validFiles.length === 0) return;

    setIsUploading(true);

    setUploadFiles(prev => 
      prev.map(f => 
        f.status === 'pending' 
          ? { ...f, status: 'uploading' as const, progress: 0 }
          : f
      )
    );

    try {
      console.log('Starting file upload:', validFiles.length);
      await onUpload(validFiles, currentFolderId);
      console.log('Files uploaded successfully');
      
      setUploadFiles(prev => 
        prev.map(f => 
          f.status === 'uploading' 
            ? { ...f, status: 'completed' as const, progress: 100 }
            : f
        )
      );

      setTimeout(() => {
        onClose();
        setUploadFiles([]);
      }, 1000);

    } catch (error) {
      console.error('File upload error:', error);
        setUploadFiles(prev => 
          prev.map(f => 
            f.status === 'uploading' 
              ? { 
                  ...f, 
                  status: 'error' as const, 
                  error: t('upload.error')
                }
              : f
          )
        );
    } finally {
      setIsUploading(false);
    }
  };

  const getStatusIcon = (status: UploadFile['status']) => {
    switch (status) {
      case 'pending':
        return <File className="h-4 w-4 text-gray-500" />;
      case 'uploading':
        return <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-500 border-t-transparent" />;
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'error':
        return <XCircle className="h-4 w-4 text-red-500" />;
    }
  };

  const getStatusText = (status: UploadFile['status']) => {
    switch (status) {
      case 'pending':
        return t('upload.pending');
      case 'uploading':
        return t('upload.uploading');
      case 'completed':
        return t('upload.completed');
      case 'error':
        return t('upload.error');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{t('upload.title')}</h2>
            {folderName && (
              <p className="text-sm text-gray-500 mt-1">
                {t('upload.folderName')}: <span className="font-medium">{folderName}</span>
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          <div
            className={`
              border-2 border-dashed rounded-lg p-8 text-center transition-colors
              ${isDragOver 
                ? 'border-blue-500 bg-blue-50' 
                : 'border-gray-300 hover:border-gray-400'
              }
            `}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
          >
            <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              {t('upload.dragAndDrop')}
            </h3>
            <p className="text-gray-500 mb-4">
              {t('upload.orClickButton')}
            </p>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <FolderPlus className="h-4 w-4 mr-2" />
              {t('upload.selectFiles')}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              onChange={handleFileSelect}
              className="hidden"
              accept={ALLOWED_FILE_TYPES.join(',')}
            />
          </div>

          {uploadFiles.length > 0 && (
            <div className="mt-6">
              <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
                {t('upload.title')} ({uploadFiles.length})
              </h4>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {uploadFiles.map((uploadFile) => (
                  <div
                    key={uploadFile.id}
                    className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg"
                  >
                    {getStatusIcon(uploadFile.status)}
                    
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-500 truncate">
                        {uploadFile.file.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {bytesToSize(uploadFile.file.size)}
                      </p>
                      {uploadFile.error && (
                        <p className="text-xs text-red-500 mt-1 flex items-center">
                          <AlertCircle className="h-3 w-3 mr-1" />
                          {uploadFile.error}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center space-x-2">
                      <span className="text-xs text-gray-500">
                        {getStatusText(uploadFile.status)}
                      </span>
                      {uploadFile.status === 'uploading' && (
                        <span className="text-xs text-blue-600">
                          {uploadFile.progress}%
                        </span>
                      )}
                      <button
                        onClick={() => removeFile(uploadFile.id)}
                        className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end space-x-3 p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white dark:bg-gray-800 border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            {t('common.cancel')}
          </button>
          <button
            onClick={handleUpload}
            disabled={isUploading || uploadFiles.filter(f => f.status === 'pending').length === 0}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isUploading ? t('upload.uploading') : t('common.upload')}
          </button>
        </div>
      </div>
    </div>
  );
};

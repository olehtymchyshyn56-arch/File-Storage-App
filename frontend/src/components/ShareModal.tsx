import React, { useState, useEffect } from 'react';
import { 
  X, 
  Share2, 
  Mail, 
  Copy, 
  Check,
  User,
  Eye,
  Edit,
  // MoreVertical,
  Trash2
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { PermissionLevel } from '../types/permission';
import { permissionsApi } from '../api/permissions.api';
import type { Permission } from '../types/permission';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  onShare: (email: string, level: PermissionLevel, recursive?: boolean) => Promise<void>;
  resourceName: string;
  resourceType: 'FILE' | 'FOLDER';
  resourceId: string;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  onClose,
  onShare,
  resourceName,
  resourceType,
  resourceId,
}) => {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [permissionLevel, setPermissionLevel] = useState<PermissionLevel>(PermissionLevel.VIEW);
  const [recursive, setRecursive] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [isRevoking, setIsRevoking] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [existingPermissions, setExistingPermissions] = useState<Permission[]>([]);
  const [isLoadingPermissions, setIsLoadingPermissions] = useState(false);

  useEffect(() => {
    if (isOpen && resourceId) {
      loadExistingPermissions();
    }
  }, [isOpen, resourceId]);

  const loadExistingPermissions = async () => {
    setIsLoadingPermissions(true);
    try {
      const permissions = await permissionsApi.getResourcePermissions(resourceType, resourceId);
      setExistingPermissions(permissions);
    } catch (error) {
      console.error('Error loading permissions:', error);
    } finally {
      setIsLoadingPermissions(false);
    }
  };

  const handleShare = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setIsSharing(true);
    setError(null);
    try {
      await onShare(email.trim(), permissionLevel, recursive);
      setEmail('');
      setPermissionLevel(PermissionLevel.VIEW);
      setRecursive(false);
      await loadExistingPermissions();
    } catch (error: any) {
      console.error('Sharing error:', error);
      setError(error.message || 'Error granting access');
    } finally {
      setIsSharing(false);
    }
  };

  const handleRevoke = async (permissionId: string) => {
    setIsRevoking(permissionId);
    try {
      await permissionsApi.revoke(resourceType, resourceId);
      await loadExistingPermissions();
    } catch (error) {
      console.error('Error revoking access:', error);
    } finally {
      setIsRevoking(null);
    }
  };

  const handleUpdatePermission = async (permissionId: string, newLevel: PermissionLevel) => {
    setIsUpdating(permissionId);
    try {
      await permissionsApi.updatePermission(permissionId, newLevel);
      await loadExistingPermissions();
    } catch (error) {
      console.error('Error updating permission:', error);
    } finally {
      setIsUpdating(null);
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch (error) {
      console.error('Error copying link:', error);
    }
  };

  // const getPermissionIcon = (level: PermissionLevel) => {
  //   return level === PermissionLevel.EDIT ? (
  //     <Edit className="h-4 w-4 text-blue-500" />
  //   ) : (
  //     <Eye className="h-4 w-4 text-gray-500" />
  //   );
  // };

  // const getPermissionText = (level: PermissionLevel) => {
  //   return level === PermissionLevel.EDIT ? 'edit' : 'view';
  // };

  const handleClose = () => {
    setEmail('');
    setPermissionLevel(PermissionLevel.VIEW);
    setRecursive(false);
    setError(null);
    setExistingPermissions([]);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <Share2 className="h-5 w-5 text-blue-500" />
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Поділитися</h2>
              <p className="text-sm text-gray-500">
                {resourceType === 'FILE' ? 'Файл' : 'Папка'}: {resourceName}
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">Посилання</h3>
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={window.location.href}
                readOnly
                className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm bg-gray-50"
              />
              <button
                onClick={copyLink}
                className="flex items-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                {copiedLink ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                <span className="text-sm">
                  {copiedLink ? 'Скопійовано' : 'Копіювати'}
                </span>
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-3">Додати доступ</h3>
            <form onSubmit={handleShare} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
{t('permissions.emailPlaceholder')}
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="user@example.com"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
{t('permissions.permissionLevel')}
                </label>
                <div className="space-y-2">
                  <label className="flex items-center space-x-3 p-3 border border-gray-200 dark:border-gray-700 rounded-lg cursor-pointer hover:bg-gray-50">
                    <input
                      type="radio"
                      name="permission"
                      value={PermissionLevel.VIEW}
                      checked={permissionLevel === PermissionLevel.VIEW}
                      onChange={(e) => setPermissionLevel(e.target.value as PermissionLevel)}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <Eye className="h-4 w-4 text-gray-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{t('permissions.view')}</p>
                      <p className="text-xs text-gray-500">{t('permissions.view')}</p>
                    </div>
                  </label>

                  <label className="flex items-center space-x-3 p-3 border border-gray-200 dark:border-gray-700 rounded-lg cursor-pointer hover:bg-gray-50">
                    <input
                      type="radio"
                      name="permission"
                      value={PermissionLevel.EDIT}
                      checked={permissionLevel === PermissionLevel.EDIT}
                      onChange={(e) => setPermissionLevel(e.target.value as PermissionLevel)}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <Edit className="h-4 w-4 text-blue-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{t('permissions.edit')}</p>
                      <p className="text-xs text-gray-500">{t('permissions.edit')}</p>
                    </div>
                  </label>
                </div>
              </div>

              {resourceType === 'FOLDER' && (
                <div>
                  <label className="flex items-center space-x-3 p-3 border border-gray-200 dark:border-gray-700 rounded-lg cursor-pointer hover:bg-gray-50">
                    <input
                      type="checkbox"
                      checked={recursive}
                      onChange={(e) => setRecursive(e.target.checked)}
                      className="text-blue-600 focus:ring-blue-500 rounded"
                    />
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">Рекурсивний доступ</p>
                      <p className="text-xs text-gray-500">Надати доступ до всіх файлів та підпапок всередині</p>
                    </div>
                  </label>
                </div>
              )}

              <button
                type="submit"
                disabled={isSharing || !email.trim()}
                className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSharing ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                ) : (
                  <Share2 className="h-4 w-4" />
                )}
                <span>{isSharing ? 'Надання доступу...' : 'Надати доступ'}</span>
              </button>
              
              {error && (
                <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-md">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}
            </form>
          </div>

          <div>
            <h3 className="text-sm font-medium te   xt-gray-900 dark:text-white mb-3">
              Доступ надано ({existingPermissions.length})
            </h3>
            
            {isLoadingPermissions ? (
              <div className="flex items-center justify-center py-4">
                <div className="animate-spin rounded-full h-6 w-6 border-2 border-blue-500 border-t-transparent" />
              </div>
            ) : existingPermissions.length === 0 ? (
              <div className="text-center py-4 text-gray-500 text-sm">
                Ніхто не має доступу до цього ресурсу
              </div>
            ) : (
              <div className="space-y-2">
                {existingPermissions.map((permission) => (
                  <div
                    key={permission.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center space-x-3">
                      <User className="h-4 w-4 text-gray-500" />
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {permission.sharedWith.name || permission.sharedWith.email}
                        </p>
                        <p className="text-xs text-gray-500">{permission.sharedWith.email}</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={() => handleUpdatePermission(permission.id, PermissionLevel.VIEW)}
                          disabled={isUpdating === permission.id || permission.permissionLevel === PermissionLevel.VIEW}
                          className={`p-1 rounded transition-colors ${
                            permission.permissionLevel === PermissionLevel.VIEW
                              ? 'bg-blue-100 text-blue-600'
                              : 'text-gray-400 hover:text-blue-500 hover:bg-blue-50'
                          }`}
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleUpdatePermission(permission.id, PermissionLevel.EDIT)}
                          disabled={isUpdating === permission.id || permission.permissionLevel === PermissionLevel.EDIT}
                          className={`p-1 rounded transition-colors ${
                            permission.permissionLevel === PermissionLevel.EDIT
                              ? 'bg-green-100 text-green-600'
                              : 'text-gray-400 hover:text-green-500 hover:bg-green-50'
                          }`}
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                      </div>

                      <button
                        onClick={() => handleRevoke(permission.id)}
                        disabled={isRevoking === permission.id}
                        className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                      >
                        {isRevoking === permission.id ? (
                          <div className="animate-spin rounded-full h-4 w-4 border-2 border-red-500 border-t-transparent" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end space-x-3 p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50">
          <button
            onClick={handleClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Закрити
          </button>
        </div>
      </div>
    </div>
  );
};

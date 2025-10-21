import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Grid, 
  List, 
  FolderPlus,
  ChevronRight,
  Home,
  ArrowLeft,
  Upload,
  Users,
  File as FileIcon,
  Folder as FolderIcon,
  Trash2
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { Navbar } from '../../components/Navbar';
import { Sidebar } from '../../components/Sidebar';
import { FileCard, FileListItem } from '../../components/FileCard';
import { FolderCard, FolderListItem } from '../../components/FolderCard';
import { ShareModal } from '../../components/ShareModal';
import { SearchModal } from '../../components/SearchModal';
import { CreateFolderModal } from '../../components/CreateFolderModal';
import { RenameFolderModal } from '../../components/RenameFolderModal';
import { EmptyState } from '../../components/EmptyState';
import { InlineLoader } from '../../components/Loader';
import { useFolders, useStarredFolders, useRecentFolders, useTrashFolders, useClearTrash } from '../../hooks/useFolders';
import { useFiles } from '../../hooks/useFiles';
import { usePermissions } from '../../hooks/usePermissions';
import { UploadFileModal } from '../../components/UploadFileModal';
import { RenameFileModal } from '../../components/RenameFileModal';
import type { File as CustomFile } from '../../types/file';
import type { Folder } from '../../types/folder';
import { PermissionLevel, Permission } from '../../types/permission';
import { SearchResult } from '../../types/search';

export const DashboardPage: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<'home' | 'starred' | 'recent' | 'trash' | 'shared'>('home');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isCreateFolderModalOpen, setIsCreateFolderModalOpen] = useState(false);
  const [isRenameFolderModalOpen, setIsRenameFolderModalOpen] = useState(false);
  const [isRenameFileModalOpen, setIsRenameFileModalOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [shareResource, setShareResource] = useState<{
    id: string;
    name: string;
    type: 'FILE' | 'FOLDER';
  } | null>(null);
  const [folderToRename, setFolderToRename] = useState<Folder | null>(null);
  const [fileToRename, setFileToRename] = useState<CustomFile | null>(null);
  const [createFolderParentId, setCreateFolderParentId] = useState<string | undefined>();

  const {
    folders,
    folderTree,
    isLoading: isFoldersLoading,
    createFolder,
    updateFolder,
  } = useFolders(selectedFolderId || undefined);

  const {
    files,
    isLoading: isLoadingFiles,
    uploadFile,
    updateFile,
    deleteFile,
  } = useFiles(selectedFolderId || undefined);

  const {
    starredFolders,
    isLoading: isStarredLoading,
    toggleStar,
  } = useStarredFolders();

  const {
    recentFolders,
    isLoading: isRecentLoading,
  } = useRecentFolders(10);

  const {
    trashFolders,
    isLoading: isTrashLoading,
    moveToTrash,
    restoreFromTrash,
  } = useTrashFolders();

  const clearTrashMutation = useClearTrash();

  const {
    sharedWithMe,
    isLoading: isLoadingShared,
    sharePermission,
  } = usePermissions();

  const handleCreateFolder = async (name: string, parentId?: string) => {
    try {
      await createFolder({ name, parentId });
    } catch (error) {
      console.error('Error creating folder:', error);
      throw error;
    }
  };

  const handleRenameFolder = async (id: string, name: string) => {
    try {
      await updateFolder({ id, data: { name } });
    } catch (error) {
      console.error('Error renaming folder:', error);
      throw error;
    }
  };


  const handleNavigateToHome = () => {
    setCurrentView('home');
    setSelectedFolderId(null);
  };

  const handleNavigateToStarred = () => {
    setCurrentView('starred');
    setSelectedFolderId(null);
  };

  const handleNavigateToRecent = () => {
    setCurrentView('recent');
    setSelectedFolderId(null);
  };

  const handleNavigateToTrash = () => {
    setCurrentView('trash');
    setSelectedFolderId(null);
  };

  const handleNavigateToShared = () => {
    setCurrentView('shared');
    setSelectedFolderId(null);
  };

  const handleToggleStar = async (folder: Folder) => {
    try {
      await toggleStar(folder.id);
    } catch (error) {
      console.error('Error starring folder:', error);
    }
  };

  const handleMoveToTrash = async (folder: Folder) => {
    try {
      await moveToTrash(folder.id);
      if (selectedFolderId === folder.id) {
        setSelectedFolderId(folder.parentId);
      }
    } catch (error) {
      console.error('Error moving to trash:', error);
    }
  };

  const handleRestoreFromTrash = async (folder: Folder) => {
    try {
      await restoreFromTrash(folder.id);
    } catch (error) {
      console.error('Error restoring from trash:', error);
    }
  };

  const handleClearTrash = async () => {
    if (window.confirm(t('trash.clearConfirm'))) {
      try {
        const result = await clearTrashMutation.mutateAsync();
        alert(result.message);
      } catch (error) {
        console.error('Error clearing trash:', error);
        alert(t('trash.clearError'));
      }
    }
  };

  const handleOpenCreateFolderModal = (parentId?: string) => {
    setCreateFolderParentId(parentId);
    setIsCreateFolderModalOpen(true);
  };

  const handleOpenRenameFolderModal = (folder: Folder) => {
    setFolderToRename(folder);
    setIsRenameFolderModalOpen(true);
  };

  const handleFolderClick = (folder: Folder) => {
    setSelectedFolderId(folder.id);
  };

  const handleBackToParent = () => {
    const currentFolder = folders.find(f => f.id === selectedFolderId);
    if (currentFolder) {
      setSelectedFolderId(currentFolder.parentId);
    } else {
      setSelectedFolderId(null);
    }
  };


  const getBreadcrumbPath = () => {
    if (!selectedFolderId) return [];
    
    const path = [];
    let currentId: string | null = selectedFolderId;
    
    const currentFolder = folders.find(f => f.id === currentId);
    if (currentFolder) {
      path.unshift(currentFolder);
      currentId = currentFolder.parentId;
    }
    
    while (currentId) {
      const parentFolder = folderTree.find(f => f.id === currentId);
      if (parentFolder) {
        path.unshift(parentFolder);
        currentId = parentFolder.parentId;
      } else {
        break;
      }
    }
    
    return path;
  };


  const handleSearchClick = () => {
    setIsSearchModalOpen(true);
  };

  const handleSearchFileClick = (file: SearchResult) => {
    navigate(`/file/${file.id}`);
  };

  const handleSearchFolderClick = (folder: SearchResult) => {
    setSelectedFolderId(folder.id);
  };

  const handleUpload = () => {
    setIsUploadModalOpen(true);
  };

  const handleMobileMenuToggle = () => {
    setIsMobileSidebarOpen(!isMobileSidebarOpen);
  };


  const handleNativeFileUpload = async (files: globalThis.File[], folderId?: string) => {
    try {
      for (const file of files) {
        console.log('Uploading file:', file.name, 'to folder:', folderId);
        await uploadFile({ file, folderId });
        console.log('File uploaded successfully:', file.name);
      }
    } catch (error) {
      console.error('Error uploading files:', error);
      throw error;
    }
  };


  const handleFileDelete = async (file: CustomFile) => {
    try {
      await deleteFile(file.id);
    } catch (error) {
      console.error('Error deleting file:', error);
      throw error;
    }
  };

  const handleFileView = (file: CustomFile) => {
    navigate(`/file/${file.id}`);
  };

  const handleFileShare = (file: CustomFile) => {
    setShareResource({
      id: file.id,
      name: file.name,
      type: 'FILE'
    });
    setIsShareModalOpen(true);
  };


  const handleOpenRenameFileModal = (file: CustomFile) => {
    setFileToRename(file);
    setIsRenameFileModalOpen(true);
  };

  const handleFolderShare = (folder: Folder) => {
    setShareResource({
      id: folder.id,
      name: folder.name,
      type: 'FOLDER'
    });
    setIsShareModalOpen(true);
  };

  const handleShare = async (email: string, level: PermissionLevel, recursive?: boolean) => {
    if (!shareResource) return;
    
    try {
      const requestData: any = {
        email,
        permission: level,
      };
      
      if (shareResource.type === 'FILE') {
        requestData.fileId = shareResource.id;
      } else {
        requestData.folderId = shareResource.id;
        if (recursive !== undefined) {
          requestData.recursive = recursive;
        }
      }
      
      await sharePermission(requestData);
    } catch (error: any) {
      console.error('Error sharing access:', error);
    
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      } else if (error.response?.status === 400) {
        throw new Error(t('permissions.invalidData'));
      } else if (error.response?.status === 404) {
        throw new Error(t('permissions.userNotFound'));
      } else {
        throw new Error(t('permissions.shareError'));
      }
    }
  };






  const handleFolderSelect = (folder: Folder) => {
    handleFolderClick(folder);
  };

  const handleFolderRename = (folder: Folder) => {
    handleOpenRenameFolderModal(folder);
  };


  const handleCreateSubfolder = (folder: Folder) => {
    handleOpenCreateFolderModal(folder.id);
  };

  const handleSharedResourceClick = (permission: Permission) => {
    if (permission.resourceType === 'FOLDER') {
      setSelectedFolderId(permission.resourceId);
    } else if (permission.resourceType === 'FILE') {
      navigate(`/file/${permission.resourceId}`);
    }
  };

  const getDisplayData = () => {
    switch (currentView) {
      case 'starred':
        return {
          folders: starredFolders,
          files: [],
          isLoading: isStarredLoading,
          title: t('navigation.starred'),
          showCreateButton: false,
        };
      case 'recent':
        return {
          folders: recentFolders,
          files: [],
          isLoading: isRecentLoading,
          title: t('navigation.recent'),
          showCreateButton: false,
        };
        case 'trash':
          return {
            folders: trashFolders,
            files: [],
            isLoading: isTrashLoading,
            title: t('navigation.trash'),
            showCreateButton: false,
          };
        case 'shared':
          return {
            folders: [],
            files: [],
            isLoading: isLoadingShared,
            title: t('navigation.shared'),
            showCreateButton: false,
          };
        default:
        return {
          folders: folders,
          files: files,
          isLoading: isFoldersLoading || isLoadingFiles,
          title: selectedFolderId ? t('folders.folder') : t('navigation.home'),
          showCreateButton: true,
        };
    }
  };

  const displayData = getDisplayData();
  const filteredFiles = displayData.files;
  const filteredFolders = displayData.folders;

  return (
    <div className="h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
      <Navbar
        onSearchClick={handleSearchClick}
        onMobileMenuToggle={handleMobileMenuToggle}
      />

      <div className="flex-1 flex overflow-hidden">
      <Sidebar
        folders={folderTree}
        selectedFolderId={selectedFolderId}
        onFolderSelect={setSelectedFolderId}
        onCreateFolder={handleOpenCreateFolderModal}
        onNavigateToHome={handleNavigateToHome}
        onNavigateToStarred={handleNavigateToStarred}
        onNavigateToRecent={handleNavigateToRecent}
        onNavigateToTrash={handleNavigateToTrash}
        onNavigateToShared={handleNavigateToShared}
        currentView={currentView}
        isLoading={isFoldersLoading}
        isOpen={true}
        onClose={() => setIsMobileSidebarOpen(false)}
      />

        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 md:px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleNavigateToHome}
                    className="flex items-center space-x-1 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
                  >
                    <Home className="h-4 w-4" />
                    <span className="hidden sm:block">{displayData.title}</span>
                  </button>
                  
                  {getBreadcrumbPath().map((folder) => (
                    <React.Fragment key={folder.id}>
                      <ChevronRight className="h-4 w-4 text-gray-400" />
                      <button
                        onClick={() => setSelectedFolderId(folder.id)}
                        className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
                      >
                        {folder.name}
                      </button>
                    </React.Fragment>
                  ))}
                  
                  {selectedFolderId && (
                    <>
                      <ChevronRight className="h-4 w-4 text-gray-400" />
                      <button
                        onClick={handleBackToParent}
                        className="flex items-center space-x-1 text-sm text-gray-500 hover:text-gray-700 transition-colors"
                      >
                        <ArrowLeft className="h-4 w-4" />
                        <span>{t('common.back')}</span>
                      </button>
                    </>
                  )}
                </div>
                
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {filteredFiles.length + filteredFolders.length} {t('common.items')}
                </span>
              </div>

              <div className="flex items-center space-x-2">
               
            

               

                {currentView === 'trash' && trashFolders.length > 0 && (
                  <button
                    onClick={handleClearTrash}
                    disabled={clearTrashMutation.isPending}
                    className="flex items-center space-x-2 px-3 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span className="hidden sm:block">
                      {clearTrashMutation.isPending ? t('trash.clearing') : t('trash.clear')}
                    </span>
                  </button>
                )}


                <div className="flex items-center border border-gray-300 dark:border-gray-600 rounded-md">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-2 ${viewMode === 'grid' ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}`}
                  >
                    <Grid className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-2 ${viewMode === 'list' ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}`}
                  >
                    <List className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

        
          <div className="flex-1 overflow-auto p-4 md:p-6">
            {displayData.showCreateButton && (
              <div className="mb-6 flex flex-wrap gap-3">
                <button
                  onClick={() => handleOpenCreateFolderModal(selectedFolderId || undefined)}
                  className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
                >
                  <FolderPlus className="h-4 w-4 mr-2" />
                  {t('folders.createFolder')}
                </button>
                <button
                  onClick={handleUpload}
                  className="inline-flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  {t('files.uploadFiles')}
                </button>
              </div>
            )}
            {currentView === 'shared' ? (
              <div className="space-y-6">
                {isLoadingShared ? (
                  <InlineLoader text={t('common.loading')} />
                ) : sharedWithMe && sharedWithMe.length > 0 ? (
                  <div className="space-y-4">
                    {sharedWithMe.map((permission) => (
                      <div
                        key={permission.id}
                        className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 hover:shadow-md transition-shadow cursor-pointer"
                        onClick={() => handleSharedResourceClick(permission)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="p-2 bg-blue-100 rounded-lg">
                              {permission.resourceType === 'FILE' ? (
                                <FileIcon className="h-5 w-5 text-blue-600" />
                              ) : (
                                <FolderIcon className="h-5 w-5 text-blue-600" />
                              )}
                            </div>
                            <div>
                              <h3 className="text-sm font-medium text-gray-900">
                                {permission.resourceName}
                              </h3>
                              <p className="text-xs text-gray-500">
                                {t('permissions.sharedBy')}: {permission.sharedBy.name}
                              </p>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                              permission.permissionLevel === PermissionLevel.EDIT
                                ? 'bg-green-100 text-green-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}>
                              {permission.permissionLevel === PermissionLevel.EDIT ? t('permissions.edit') : t('permissions.view')}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    type="files"
                    title={t('permissions.noSharedFiles')}
                    description={t('permissions.noSharedFiles')}
                  />
                )}
              </div>
            ) : displayData.isLoading ? (
              <InlineLoader text={t('common.loading')} />
            ) : filteredFiles.length === 0 && filteredFolders.length === 0 ? (
              <EmptyState
                type="files"
                action={currentView === 'home' ? {
                  label: t('files.uploadFiles'),
                  onClick: handleUpload
                } : undefined}
                title={
                  currentView === 'starred' ? t('folders.noStarredFolders') :
                  currentView === 'recent' ? t('folders.noRecentFolders') :
                  currentView === 'trash' ? t('trash.empty') :
                  t('folders.emptyFolder')
                }
              />
            ) : (
              <div className="space-y-6">
                {filteredFolders.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-4">{t('folders.title')}</h3>
                    {viewMode === 'grid' ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {filteredFolders.map((folder) => (
                          <FolderCard
                            key={folder.id}
                            folder={folder}
                            onSelect={handleFolderSelect}
                            onRename={handleFolderRename}
                            onDelete={currentView === 'trash' ? handleRestoreFromTrash : handleMoveToTrash}
                            onShare={handleFolderShare}
                            onCreateSubfolder={handleCreateSubfolder}
                            onToggleStar={currentView !== 'trash' ? handleToggleStar : undefined}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                        {filteredFolders.map((folder) => (
                          <FolderListItem
                            key={folder.id}
                            folder={folder}
                            onSelect={handleFolderSelect}
                            onRename={handleFolderRename}
                            onDelete={currentView === 'trash' ? handleRestoreFromTrash : handleMoveToTrash}
                            onShare={handleFolderShare}
                            onCreateSubfolder={handleCreateSubfolder}
                            onToggleStar={currentView !== 'trash' ? handleToggleStar : undefined}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {filteredFiles.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-4">{t('files.title')}</h3>
                    {viewMode === 'grid' ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {filteredFiles.map((file) => (
                          <FileCard
                            key={file.id}
                            file={file}
                            onShare={handleFileShare}
                            onRename={handleOpenRenameFileModal}
                            onDelete={handleFileDelete}
                            onView={handleFileView}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                        {filteredFiles.map((file) => (
                          <FileListItem
                            key={file.id}
                            file={file}
                            onShare={handleFileShare}
                            onRename={handleOpenRenameFileModal}
                            onDelete={handleFileDelete}
                            onView={handleFileView}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {currentView === 'home' && sharedWithMe && sharedWithMe.length > 0 && (
              <div className="mt-8 space-y-6">
                <div className="flex items-center space-x-3">
                  <Users className="h-5 w-5 text-blue-500 dark:text-blue-400" />
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{t('navigation.shared')}</h2>
                </div>
                
                {isLoadingShared ? (
                  <InlineLoader text={t('common.loading')} />
                ) : (
                  <div className="space-y-4">
                    {sharedWithMe.map((permission) => (
                      <div
                        key={permission.id}
                        className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 hover:shadow-md transition-shadow cursor-pointer"
                        onClick={() => handleSharedResourceClick(permission)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="p-2 bg-blue-100 rounded-lg">
                              {permission.resourceType === 'FILE' ? (
                                <FileIcon className="h-5 w-5 text-blue-600" />
                              ) : (
                                <FolderIcon className="h-5 w-5 text-blue-600" />
                              )}
                            </div>
                            <div>
                              <h3 className="text-sm font-medium text-gray-900">
                                {permission.resourceName}
                              </h3>
                              <p className="text-xs text-gray-500">
                                {t('permissions.sharedBy')}: {permission.sharedBy.name}
                              </p>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                              permission.permissionLevel === PermissionLevel.EDIT
                                ? 'bg-green-100 text-green-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}>
                              {permission.permissionLevel === PermissionLevel.EDIT ? t('permissions.edit') : t('permissions.view')}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <UploadFileModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onUpload={handleNativeFileUpload}
        currentFolderId={selectedFolderId || undefined}
        folderName={selectedFolderId ? t('folders.currentFolder') : undefined}
      />

      <ShareModal
        isOpen={isShareModalOpen}
        onClose={() => {
          setIsShareModalOpen(false);
          setShareResource(null);
        }}
        onShare={handleShare}
        resourceName={shareResource?.name || ''}
        resourceType={shareResource?.type || 'FILE'}
        resourceId={shareResource?.id || ''}
      />

      <CreateFolderModal
        isOpen={isCreateFolderModalOpen}
        onClose={() => {
          setIsCreateFolderModalOpen(false);
          setCreateFolderParentId(undefined);
        }}
        onCreate={handleCreateFolder}
        parentId={createFolderParentId}
        parentFolderName={createFolderParentId ? 
          folders.find(f => f.id === createFolderParentId)?.name : 
          undefined
        }
      />

      <RenameFolderModal
        isOpen={isRenameFolderModalOpen}
        onClose={() => {
          setIsRenameFolderModalOpen(false);
          setFolderToRename(null);
        }}
        onRename={handleRenameFolder}
        folder={folderToRename}
      />

      <RenameFileModal
        isOpen={isRenameFileModalOpen}
        onClose={() => {
          setIsRenameFileModalOpen(false);
          setFileToRename(null);
        }}
        file={fileToRename}
        onRename={async (id: string, name: string) => {
          try {
            await updateFile({ id, data: { name } });
            setIsRenameFileModalOpen(false);
            setFileToRename(null);
          } catch (error) {
            console.error('Error renaming file:', error);
            throw error;
          }
        }}
      />

      <SearchModal
        isOpen={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
        onFileClick={handleSearchFileClick}
        onFolderClick={handleSearchFolderClick}
      />
    </div>
  );
};
    
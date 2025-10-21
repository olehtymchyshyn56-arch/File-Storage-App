import React, { useState } from 'react';
import { X, Search as SearchIcon } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { SearchBar } from './SearchBar';
import { SearchResults } from './SearchResults';
import { useSearch } from '../hooks/useSearch';
import { SearchType, SearchResult } from '../types/search';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onFileClick: (file: SearchResult) => void;
  onFolderClick: (folder: SearchResult) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  onFileClick,
  onFolderClick,
}) => {
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState<SearchType>(SearchType.ALL);

  const { data: searchData, isLoading, error } = useSearch(
    {
      query: searchQuery,
      type: searchType,
      limit: 20,
    },
    isOpen && searchQuery.trim().length > 0
  );

  const handleSearch = (query: string, type?: SearchType) => {
    setSearchQuery(query);
    if (type) {
      setSearchType(type);
    }
  };

  const handleFileClick = (file: SearchResult) => {
    onFileClick(file);
    onClose();
  };

  const handleFolderClick = (folder: SearchResult) => {
    onFolderClick(folder);
    onClose();
  };

  const handleClose = () => {
    setSearchQuery('');
    setSearchType(SearchType.ALL);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl mx-4 max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <SearchIcon className="h-6 w-6 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{t('search.title')}</h2>
          </div>
          <button
            onClick={handleClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <SearchBar
            onSearch={handleSearch}
            placeholder={t('search.placeholder')}
            showFilters={true}
          />
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {searchQuery.trim() ? (
            <SearchResults
              results={searchData?.results || []}
              isLoading={isLoading}
              onFileClick={handleFileClick}
              onFolderClick={handleFolderClick}
              error={error as Error | null}
            />
          ) : (
            <div className="text-center py-12">
              <SearchIcon className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg mb-2">{t('search.enterQuery')}</p>
              <p className="text-gray-400 text-sm">
                {t('search.searchDescription')}
              </p>
            </div>
          )}
        </div>

        {searchData && searchData.results && searchData.results.length > 0 && (
          <div className="px-6 py-3 border-t border-gray-200 dark:border-gray-700 bg-gray-50">
            <p className="text-sm text-gray-600">
              {t('search.found')} {searchData.total} {t('search.results')}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

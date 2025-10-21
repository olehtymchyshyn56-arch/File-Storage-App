import React, { useState, useEffect } from 'react';
import { Search, X, Filter } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { SearchType } from '../types/search';

interface SearchBarProps {
  onSearch: (query: string, type?: SearchType) => void;
  placeholder?: string;
  showFilters?: boolean;
  className?: string;
  error?: string | null;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  onSearch,
  placeholder,
  showFilters = true,
  className = '',
  error,
}) => {
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const [selectedType, setSelectedType] = useState<SearchType>(SearchType.ALL);
  const [showTypeFilter, setShowTypeFilter] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (query.trim()) {
        onSearch(query.trim(), selectedType);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query, selectedType, onSearch]);

  const handleClear = () => {
    setQuery('');
    onSearch('');
  };

  const handleTypeChange = (type: SearchType) => {
    setSelectedType(type);
    setShowTypeFilter(false);
  };

  const getTypeLabel = (type: SearchType) => {
    switch (type) {
      case SearchType.ALL:
        return t('search.all');
      case SearchType.FILES:
        return t('search.files');
      case SearchType.FOLDERS:
        return t('search.folders');
      default:
        return t('search.all');
    }
  };

  return (
    <div className={`relative ${className}`}>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search className="h-4 w-4 text-gray-400" />
        </div>
        
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder || t('search.placeholder')}
          className="block w-full pl-10 pr-20 py-2 border border-gray-300 rounded-md leading-5 bg-white dark:bg-gray-800 placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
        />
        
        <div className="absolute inset-y-0 right-0 flex items-center">
          {query && (
            <button
              onClick={handleClear}
              className="p-1 text-gray-400 hover:text-gray-600 mr-1"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          
          {showFilters && (
            <div className="relative">
              <button
                onClick={() => setShowTypeFilter(!showTypeFilter)}
                className="flex items-center px-2 py-1 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded"
              >
                <Filter className="h-4 w-4 mr-1" />
                {getTypeLabel(selectedType)}
              </button>
              
              {showTypeFilter && (
                <div className="absolute right-0 mt-1 w-32 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-gray-200 dark:border-gray-700 z-10">
                  <div className="py-1">
                    <button
                      onClick={() => handleTypeChange(SearchType.ALL)}
                      className={`block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 ${
                        selectedType === SearchType.ALL ? 'bg-blue-50 text-blue-600' : 'text-gray-700'
                      }`}
                    >
                      Всі
                    </button>
                    <button
                      onClick={() => handleTypeChange(SearchType.FILES)}
                      className={`block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 ${
                        selectedType === SearchType.FILES ? 'bg-blue-50 text-blue-600' : 'text-gray-700'
                      }`}
                    >
                      Файли
                    </button>
                    <button
                      onClick={() => handleTypeChange(SearchType.FOLDERS)}
                      className={`block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 ${
                        selectedType === SearchType.FOLDERS ? 'bg-blue-50 text-blue-600' : 'text-gray-700'
                      }`}
                    >
                      Папки
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      
      {error && (
        <div className="mt-2 text-sm text-red-500 bg-red-50 p-2 rounded">
          {error}
        </div>
      )}
    </div>
  );
};

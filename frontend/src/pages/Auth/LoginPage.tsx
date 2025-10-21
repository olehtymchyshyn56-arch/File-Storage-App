import React from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { GoogleLoginButton } from '../../auth/GoogleLoginButton';

export const LoginPage: React.FC = () => {
  const { t } = useLanguage();
  
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900 dark:text-white">
{t('auth.welcome')}
          </h2>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
{t('auth.description')}
          </p>
        </div>
        
        <div className="mt-8 space-y-6">
          <div className="flex justify-center">
            <GoogleLoginButton className="w-full max-w-sm" />
          </div>
          
          
          <div className="text-center">
            <p className="text-xs text-gray-500 dark:text-gray-400">
{t('auth.terms')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

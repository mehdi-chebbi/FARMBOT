import LanguageSelector from '@/components/common/LanguageSelector';
import AuthLayout from '@/layouts/AuthLayout';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

function PrivacyPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();

  return (
    <AuthLayout>
      {/* Header */}
      <div className="flex justify-between items-center m-10">
        <button
          onClick={() => navigate(-1)}
          className="bg-gray-200 text-gray-800 px-6 py-2 rounded-lg hover:bg-gray-300 transition"
        >
          ← {t('privacy.back')}
        </button>
        <LanguageSelector />
      </div>

      {/* Back Button */}
      <div className="m-10">
        <h1 className="text-3xl font-extrabold text-green-700">{t('privacy.title')}</h1>
      </div>

      {/* Content */}
      <div
        dir={i18n.language === 'ar' ? 'rtl' : 'ltr'}
        className="text-justify leading-relaxed text-gray-700 text-sm sm:text-base whitespace-pre-line m-10"
      >
        {t('privacy.content')}
      </div>
    </AuthLayout>
  );
}

export default PrivacyPage;

import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import AuthLayout from '@/layouts/AuthLayout';
import ossLogo from '../../assets/farmbot.jpeg';
import LanguageSelector from '@/components/common/LanguageSelector';
import axios from 'axios';
import PhoneInput from 'react-phone-number-input';
import 'react-phone-number-input/style.css';
import api from '@/constants/api';

export default function ResetPasswordPage() {
  const { t, i18n } = useTranslation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Detect reset method
  const defaultMethod = searchParams.get('method'); // 'email' or 'phone'
  const phoneFromUrl = searchParams.get('phone'); // phone number if phone reset
  const tokenFromUrl = searchParams.get('token'); // token if email reset

  const [isEmailReset, setIsEmailReset] = useState(defaultMethod !== 'phone');
  const [token, setToken] = useState(tokenFromUrl || '');
  const [phone, setPhone] = useState(phoneFromUrl || '');
  const [codeInput, setCodeInput] = useState(''); // SMS code for phone reset
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);


  useEffect(() => {
    // Clean URL params after mount
    const url = new URL(window.location);
    url.searchParams.delete('token');
    url.searchParams.delete('phone');
    url.searchParams.delete('method');
    window.history.replaceState({}, document.title, url.pathname);
  }, []);

  const togglePasswordVisibility = () => setShowPassword(!showPassword);

  const handleReset = async (e) => {
    e.preventDefault();

    // Check password length
    if (newPassword.length < 6) {
      toast.error(t('resetPassword.min6Chars'));
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error(t('resetPassword.passwordsDoNotMatch'));
      return;
    }

    if (isEmailReset && !token) {
      toast.error(t('resetPassword.invalidToken'));
      return;
    }

    if (!isEmailReset && !codeInput) {
      toast.error(t('resetPassword.invalidCode'));
      return;
    }

    setLoading(true);
    try {
      await api.post(`/auth/reset-password`, {
        newPass: newPassword,
        confirmPass: confirmPassword,
        ...(isEmailReset
          ? { token: token.trim() } // email reset
          : { code: codeInput.trim() }), // phone reset with code only
      });

      toast.success(
        isEmailReset ? t('resetPassword.successMessage') : t('resetPassword.smsSuccessMessage')
      );

      setNewPassword('');
      setConfirmPassword('');
      setCodeInput('');

      setTimeout(() => navigate('/'), 2000);
    } catch (err) {
      console.error(err);
      toast.error(
        err.response?.data?.message ||
          (isEmailReset ? t('resetPassword.errorMessage') : t('resetPassword.smsErrorMessage'))
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="flex flex-col min-h-screen" dir={i18n.language === 'ar' ? 'rtl' : 'ltr'}>
        {/* Header */}
        <div className="mb-2 md:mb-20">
          <div className="flex items-center justify-between md:justify-start">
            <img src={ossLogo} alt="oss-logo" className="w-24 h-16 object-contain md:hidden" />
            <LanguageSelector />
          </div>
          <div className="border-b-2 md:hidden bg-black"></div>
        </div>

        <h6 className="text-xl font-bold mt-6 mb-2">{t('resetPassword.title')}</h6>
        <p className="text-gray-600 mb-6 text-xs">{t('resetPassword.subtitle')}</p>

        <form id="reset-form" onSubmit={handleReset} className="flex-1 w-full">
          {/* Conditional fields */}
          {isEmailReset ? (
            // Only show token input if the user didn't come via email link
            !tokenFromUrl && (
              <div className="mb-4">
                <label className="block text-xs font-medium mb-1">{t('resetPassword.token')}</label>
                <input
                  type="text"
                  value={token}
                  placeholder="Enter token from email"
                  onChange={(e) => setToken(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-green-500 outline-none"
                  required
                />
              </div>
            )
          ) : (
            <div className="mb-4">
            
              <label className="block text-xs font-medium mb-1 mt-2">
                {t('resetPassword.code')}
              </label>
              <input
                type="text"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                placeholder="Enter code received via SMS"
                className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-green-500 outline-none"
                required
              />
            </div>
          )}

          {/* Password Fields */}
          <div className="mb-4">
            <label className="block text-xs font-medium mb-1">
              {t('resetPassword.newPassword')}
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="********"
                className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-green-500 outline-none"
                required
              />
              <button
                type="button"
                onClick={togglePasswordVisibility}
                className="absolute right-3 top-2.5 text-gray-500"
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-xs font-medium mb-1">
              {t('resetPassword.confirmPassword')}
            </label>
            <input
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="********"
              className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-green-500 outline-none"
              required
            />
          </div>

          <div className="mb-4 text-muted text-xs">
            {t('resetPassword.securityTips')}:
            <ul className="mb-0 ml-4 list-disc">
              <li>{t('resetPassword.atLeast8Chars')}</li>
              <li>{t('resetPassword.upperLowerCase')}</li>
              <li>{t('resetPassword.oneDigit')}</li>
              <li>{t('resetPassword.specialChar')}</li>
            </ul>
          </div>
        </form>

        {/* Sticky Footer */}
        <div className="sticky bottom-5 bg-white py-4">
          <button
            type="submit"
            form="reset-form"
            disabled={loading}
            className="w-full flex text-xs items-center justify-center gap-5 text-white rounded-lg py-2.5"
            style={{ backgroundColor: 'rgb(0,176,80)' }}
          >
            {loading ? '...' : t('resetPassword.resetButton')}
          </button>
        </div>
      </div>
    </AuthLayout>
  );
}

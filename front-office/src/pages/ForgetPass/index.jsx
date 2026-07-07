import { useState, useEffect } from 'react';
import { MoveRight } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import ossLogo from '../../assets/farmbot.jpeg';
import AuthLayout from '@/layouts/AuthLayout';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import LanguageSelector from '@/components/common/LanguageSelector';
import axios from 'axios';
import PhoneInput from 'react-phone-number-input';
import 'react-phone-number-input/style.css';
import api from '@/constants/api';

export default function ForgotPasswordPage() {
  const { t, i18n } = useTranslation();
  const [searchParams] = useSearchParams();
  const defaultMethod = searchParams.get('method'); // 'email' or 'phone'

  const [mail, setMail] = useState(defaultMethod !== 'phone'); // default to phone if query param says 'phone'
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();


  // Clean URL query param after reading it
  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.delete('method');
    window.history.replaceState({}, '', url.toString());
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (mail && !email) {
      toast.error(t('forgotPassword.emailRequired'));
      return;
    }
    if (!mail && !phoneNumber) {
      toast.error(t('forgotPassword.phoneRequired'));
      return;
    }

    setLoading(true);
    try {
      // Call API
      await api.post(`/auth/forgot-password`, {
        email: mail ? email : null,
        phone: !mail ? phoneNumber : null,
      });

      if (mail) {
        // Email flow: show success message
        toast.success(t('forgotPassword.sent'));
        setSubmitted(true);
      } else {
        // Phone flow: navigate to ResetPasswordPage for code + new password
        toast.success(t('forgotPassword.smsSent')); // "SMS sent to your phone"
        navigate(`/reset-password?method=phone&phone=${phoneNumber}`);
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || t('forgotPassword.error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="flex flex-col min-h-screen" dir={i18n.language === 'ar' ? 'rtl' : 'ltr'}>
        <div className="flex justify-center gap-4 my-4 px-4">
          <button
            onClick={() => setMail(true)}
            disabled={mail}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-white rounded-lg ${
              mail ? 'bg-green-700' : 'bg-green-200'
            }`}
          >
            {t('forgotPassword.withEmail')}
          </button>
          <button
            onClick={() => setMail(false)}
            disabled={!mail}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-white rounded-lg ${
              !mail ? 'bg-green-700' : 'bg-green-200'
            }`}
          >
            {t('forgotPassword.withPhone')}
          </button>
        </div>
        {/* Header */}
        <div className="mb-2 md:mb-20">
          <div className="flex items-center justify-between md:justify-start">
            <img src={ossLogo} alt="oss-logo" className="w-24 h-16 object-contain md:hidden" />
            <LanguageSelector />
          </div>
          <div className="border-b-2 md:hidden bg-black"></div>
        </div>

        {!submitted && (
          <form id="forgot-form" onSubmit={handleSubmit} className="pb-6 flex-1">
            {/* Title */}
            <h6 className="text-xl font-bold mb-2">{t('forgotPassword.title')}</h6>
            <p className="text-gray-600 mb-12 text-xs">
              {mail ? t('forgotPassword.subtitleEmail') : t('forgotPassword.subtitlePhone')}
            </p>

            {/* Email or Phone input */}
            {mail ? (
              <div className="mb-12">
                <label className="block text-xs font-medium mb-1">
                  {t('email_label')} <span className="text-red-600 text-sm">*</span>
                </label>
                <input
                  type="email"
                  value={email}
                  placeholder={t('email_placeholder')}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full border rounded-lg px-3 py-2 text-sm ${
                    errors.email
                      ? 'border-red-600 focus:ring-red-500'
                      : 'focus:ring-2 focus:ring-green-500 outline-none'
                  }`}
                />
              </div>
            ) : (
              <div className="mb-12">
                <label className="block text-xs font-medium mb-1">
                  {t('forgotPassword.phone_label')}
                </label>
                <PhoneInput
                  placeholder="Enter phone number"
                  value={phoneNumber}
                  onChange={setPhoneNumber}
                  className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-green-500 outline-none"
                  defaultCountry="TN"
                  international
                />
              </div>
            )}

            {errors.email && (
              <p
                className="text-red-600 text-xs mt-1"
                style={{ textAlign: i18n.language === 'ar' ? 'right' : 'left' }}
              >
                {t(errors.email)}
              </p>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              style={{ backgroundColor: 'rgb(0, 176, 80)' }}
              className="w-full flex mt-8 text-xs items-center justify-center gap-5 text-white rounded-lg py-2.5 hover:bg-green-700 transition"
            >
              {mail ? t('forgotPassword.send_link') : t('forgotPassword.send_code')}
              <MoveRight
                className="w-5 h-5"
                style={{ transform: i18n.language === 'ar' ? 'scaleX(-1)' : 'none' }}
              />
            </button>

            {/* Footer Links */}
            <div className="flex justify-between text-sm mt-2">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="text-green-700 hover:underline"
              >
                {t('back_to_login')}
              </button>

              <button
                type="button"
                onClick={() => navigate('/privacy')}
                className="text-gray-600 hover:underline"
              >
                {t('privacy_policy')}
              </button>
            </div>
          </form>
        )}

        {/* Submitted view */}
        {submitted && (
          <div className="flex flex-col items-start w-full gap-6">
            <h1 className="text-2xl font-bold text-green-800">
              {mail ? t('forgotPassword.emailSent') : t('forgotPassword.smsSent')}
            </h1>
            <p className="text-gray-700">
              {mail ? t('forgotPassword.resetEmailSent') : t('forgotPassword.resetSmsSent', { phone: phoneNumber })}
            </p>

            <div className="flex justify-between text-sm mt-2 w-full">
              <button onClick={() => navigate('/')} className="text-green-700 hover:underline">
                {t('back_to_login')}
              </button>

              <button
                onClick={() => navigate('/privacy')}
                className="text-gray-600 hover:underline"
              >
                {t('privacy_policy')}
              </button>
            </div>
          </div>
        )}
      </div>
    </AuthLayout>
  );
}

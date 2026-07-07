import { useContext, useState } from 'react';
import { Eye, EyeOff, MoveRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import ossLogo from '../../assets/farmbot.jpeg';
import AuthLayout from '@/layouts/AuthLayout';
import { login } from '../../api/auth';
import { userContext } from '@/Routes';
import { useTranslation } from 'react-i18next';
import LanguageSelector from '@/components/common/LanguageSelector';
import PhoneInput from 'react-phone-number-input';
import 'react-phone-number-input/style.css';

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState(null);
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});

  const [message, setMessage] = useState('');
  const [mail, setMail] = useState(true);
  const [backendError, setBackendError] = useState('');
  const { setUser } = useContext(userContext);
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const handleBackendError = (err) => {
    setBackendError(err?.message || 'Something went wrong. Please try again.');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    // --- FRONTEND VALIDATION ---
    if (mail) {
      // Email login
      if (!email.trim()) {
        newErrors.email = 'email_required';
      }
    } else {
      // Phone login
      if (!phoneNumber) {
        newErrors.phone = 'phone_required';
      }
    }

    if (!password.trim()) {
      newErrors.password = 'password_required';
    } else if (password.length < 6) {
      newErrors.password = 'password_min';
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    // --- BACKEND CALL ---
    try {
      if (mail) {
        // login with email
        await login(email, null, password, setUser);
      } else {
        // login with phone
        await login(null, phoneNumber, password, setUser);
      }

      setErrors({});
      setBackendError('');
      setMessage(t('login_success'));
    } catch (err) {
      const msg = err.response?.data?.message || err.message;

      if (msg.toLowerCase().includes('email')) {
        setErrors({ email: 'invalid_email' });
      } else if (msg.toLowerCase().includes('phone')) {
        setErrors({ phone: 'invalid_phone' });
      } else if (msg.toLowerCase().includes('password')) {
        setErrors({ password: 'invalid_password' });
      } else {
        setErrors({ general: 'login_failed' });
      }
    }
  };

  const handleLanguageChange = (e) => {
    i18n.changeLanguage(e.target.value);
  };

  return (
    <AuthLayout>
      <div className="flex justify-center gap-4 m-10">
        <button
          onClick={() => setMail(true)}
          disabled={mail}
          style={mail ? { backgroundColor: 'rgb(0,176,80)' } : {}}
          className={`w-full flex bg-green-200 text-xs items-center justify-center gap-5 text-white rounded-lg py-2.5 hover:bg-green-700 transition`}
        >
          {'Login with Email'}
        </button>
        <button
          disabled={!mail}
          onClick={() => setMail(false)}
          style={!mail ? { backgroundColor: 'rgb(0,176,80)' } : {}}
          className={`w-full flex bg-green-200 text-xs items-center justify-center gap-5 text-white rounded-lg py-2.5 hover:bg-green-700 transition`}
        >
          {'Login with Phone'}
        </button>
      </div>

      <div className="flex flex-col h-screen" dir={i18n.language === 'ar' ? 'rtl' : 'ltr'}>
        <form id="login-form" onSubmit={handleSubmit} className="flex-1 pb-24">
          <div className="mb-2 md:mb-20 ">
            <div className="flex items-center justify-between md:justify-start">
              {/* Logo only on small screens */}
              <img src={ossLogo} alt="oss-logo" className="w-24 h-16 object-contain md:hidden" />
              <LanguageSelector />
            </div>
            <div className="border-b-2 md:hidden bg-black"></div>
          </div>

          <h6 className="text-xl font-bold mb-2">{t('welcome_back')}</h6>
          <p className="text-gray-600 mb-6 text-xs">{t('login_subtitle')}</p>
          {/* {error && <p className="text-red-600 text-xs mb-3">{error}</p>} */}
          {/* Email */}
          {mail ? (
            <div className="mb-4">
              <label className="block text-xs font-medium mb-1 ">
                {t('email_label')} <span className="text-red-600 text-sm">*</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('email_placeholder')}
                className={`w-full border rounded-lg px-3 py-2   text-sm
                   ${errors.email ? 'border-red-600 focus:ring-red-500' : 'focus:ring-2 focus:ring-green-500 outline-none'}`}
              />
              {errors.email && (
                <p
                  className="text-red-600 text-xs mt-1"
                  style={{ textAlign: i18n.language === 'ar' ? 'right' : 'left' }}
                >
                  {t(errors.email)}
                </p>
              )}
            </div>
          ) : (
            <div className="border rounded-lg mb-6 p-3">
              <PhoneInput
                placeholder="Enter phone number"
                value={phoneNumber}
                onChange={(value) => {
                  setPhoneNumber(value);
                }}
                defaultCountry="TN" // كود الدولة الإفتراضي (تونس)
                international // يضيف + و country code
              />
            </div>
          )}

          {/* Password */}
          <label className="block text-xs font-medium mb-1">
            {t('password_label')} <span className="text-red-600 text-sm">*</span>
          </label>
          <div className="relative mb-6">
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`w-full border rounded-lg px-3 py-2 pr-10  text-sm 
               ${errors.password ? 'border-red-600 focus:ring-red-500' : 'focus:ring-2 focus:ring-green-500 outline-none'}`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-2.5 text-gray-500"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
            {errors.password && (
              <p
                className="text-red-600 text-xs mt-1"
                style={{ textAlign: i18n.language === 'ar' ? 'right' : 'left' }}
              >
                {t(errors.password)}
              </p>
            )}
          </div>
        </form>

        {/* Sticky footer inside the scroll area */}
        <div className="sticky bottom-10 bg-white py-4">
          <button
            type="submit"
            form="login-form"
            style={{ backgroundColor: 'rgb(0, 176, 80)' }}
            className="w-full flex text-xs items-center justify-center gap-5 text-white rounded-lg py-2.5 hover:bg-green-700 transition"
          >
            {t('continue')}{' '}
            <MoveRight
              className="w-5 h-5"
              style={{ transform: i18n.language === 'ar' ? 'scaleX(-1)' : 'none' }}
            />
          </button>

          {errors.general && <p className="text-red-600 text-xs mt-2">{t(errors.general)}</p>}

          <div
            className={`flex justify-between items-center mt-4 text-xs ${
              i18n.language === 'ar' ? 'flex-row-reverse' : ''
            }`}
          >
            <p className="text-xs mt-4 ">
              {t('no_account')}{' '}
              <Link to="/signup" className="text-green-600 font-medium">
                {t('create_account')}
              </Link>
            </p>
            <button
              type="button"
               onClick={() => navigate('/forgot-password?method=' + (mail ? 'email' : 'phone'))}
              className="text-green-600 hover:underline"
            >
              {t('forgot_password')}
            </button>
          </div>
          <p className="text-xs mt-2">
            {t('signup.privacy1')}{' '}
            <span
              onClick={() => navigate('/confidentialite')}
              className="underline font-bold cursor-pointer"
            >
              {t('signup.privacy2')}
            </span>
            .
          </p>
        </div>
      </div>
    </AuthLayout>
  );
}

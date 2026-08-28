import { useContext, useState } from 'react';
import { Eye, EyeOff, MoveRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import AuthLayout from '@/layouts/AuthLayout';
import ossLogo from '../../../assets/farmbot.jpeg';
import { register } from '../../../api/auth';
import { userContext } from '@/Routes';
import { toast } from 'react-toastify';
import LanguageSelector from '@/components/common/LanguageSelector';

export default function SignUpPageEmail() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({});

  const navigate = useNavigate();
  const { user, setUser } = useContext(userContext);

  const { t, i18n } = useTranslation();

  const handleLanguageChange = (e) => {
    i18n.changeLanguage(e.target.value);
  };
  const mapBackendMessage = (msg, t) => {
    switch (msg) {
      case 'Invalid code':
        return t('errors.invalidCode');
      case 'User already exists':
        return t('errors.userExists');
      default:
        return t('errors.somethingWrong');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!email.trim()) newErrors.email = t('errors.emailRequired');
    if (!password.trim()) newErrors.password = t('errors.passwordRequired');
    else if (password.length < 6) newErrors.password = t('errors.passwordShort');
    if (password !== confirmPassword) newErrors.confirmPassword = t('errors.passwordMismatch');

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      localStorage.setItem('email', email);
      const res = await register(email, password);
      if (res.status === 'SUCCESS') {
        toast.success(t('signup.success'));
        navigate('/code-confirmation');
      } else {
        toast.error(mapBackendMessage(res.message, t));
      }
    } catch (err) {
      const rawMsg = err.response?.data?.message;
      const translatedMsg = mapBackendMessage(rawMsg, t);
      toast.error(translatedMsg);
    }
  };

  return (
    <div className="flex flex-col h-screen" dir={i18n.language === 'ar' ? 'rtl' : 'ltr'}>
      <form id="signup-form" onSubmit={handleSubmit} className="flex-1 pb-24">
        <div className="mb-2 md:mb-20 ">
          <div className="flex items-center justify-between md:justify-start">
            <img src={ossLogo} alt="oss-logo" className="w-24 h-16 object-contain md:hidden" />

            {/* Language Selector with Flags */}
            <LanguageSelector />
          </div>
          <div className="border-b-2 md:hidden bg-black"></div>
        </div>

        <h6 className="text-xl font-bold mb-2">{t('signup.title')}</h6>
        <p className="text-gray-600 mb-6 text-xs">{t('signup.subtitle')}</p>

        {error && <p className="text-red-600 text-xs mb-3">{error}</p>}

        {/* Email */}
        <label className="block text-xs font-medium mb-1">
          {t('signup.email')} <span className="text-red-600 text-sm">*</span>
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t('signup.emailPlaceholder')}
          className="w-full border rounded-lg px-3 py-2 mb-4 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
        />
        {errors.email && <p className="text-red-600 text-xs mb-3">{errors.email}</p>}
        {/* Password */}
        <label className="block text-xs font-medium mb-1">
          {t('signup.password')} <span className="text-red-600 text-sm">*</span>
        </label>
        <div className="relative mb-6">
          <input
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full border rounded-lg px-3 py-2 pr-10 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-2.5 text-gray-500"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {errors.password && <p className="text-red-600 text-xs mb-3">{errors.password}</p>}
        {/* Confirm Password */}
        <label className="block text-xs font-medium mb-1">
          {t('signup.confirmPassword')} <span className="text-red-600 text-sm">*</span>
        </label>
        <div className="relative mb-6">
          <input
            type={showPassword ? 'text' : 'password'}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full border rounded-lg px-3 py-2 pr-10 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-2.5 text-gray-500"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {errors.confirmPassword && (
          <p className="text-red-600 text-xs mb-3">{errors.confirmPassword}</p>
        )}
      </form>

      {/* Sticky footer */}
      <div className="sticky bottom-10 bg-white py-4">
        <button
          type="submit"
          form="signup-form"
          className="w-full flex bg-ossGreen text-xs items-center justify-center gap-5 text-white rounded-lg py-2.5 hover:bg-green-700 transition"
        >
          {t('signup.continue')}
          <MoveRight
            className="w-5 h-5"
            style={{ transform: i18n.language === 'ar' ? 'scaleX(-1)' : 'none' }}
          />
        </button>

        <p className="text-xs mt-4">
          {t('signup.haveAccount')}{' '}
          <Link to="/" className="text-blue-600 font-medium">
            {t('signup.login')}
          </Link>
        </p>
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
  );
}

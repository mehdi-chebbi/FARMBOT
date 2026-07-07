import { useContext, useState } from 'react';
import { Eye, EyeOff, MoveRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import AuthLayout from '@/layouts/AuthLayout';
import ossLogo from '../../assets/farmbot.jpeg';
import { confirmCode, register } from '../../api/auth';
import { userContext } from '@/Routes';
import { toast } from 'react-toastify';
export default function CodeConfirmationPage() {
  const [code, setCode] = useState('');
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

    if (!code.trim()) newErrors.code = 'Code is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    try {
      const email = localStorage.getItem('email');
      const res = await confirmCode(email, code, setUser);
      toast.success(res.message || t('signup.success'));

      navigate('/account-setup');
    } catch (err) {
      const rawMsg = err.response?.data?.message;
      const translatedMsg = mapBackendMessage(rawMsg, t);
      toast.error(translatedMsg);
    }
  };

  return (
    <AuthLayout>
      <div className="flex flex-col h-screen" dir={i18n.language === 'ar' ? 'rtl' : 'ltr'}>
        <form id="signup-form" onSubmit={handleSubmit} className="flex-1 pb-24">
          <div className="mb-2 md:mb-20 ">
            <div className="flex items-center justify-between md:justify-start">
              <img src={ossLogo} alt="oss-logo" className="w-24 h-16 object-contain md:hidden" />

              {/* Language Selector with Flags */}
              <select
                onChange={handleLanguageChange}
                value={i18n.language}
                className="border rounded-lg px-3 py-2 text-sm ml-auto md:ml-0"
              >
                <option value="en">🇺🇸 English</option>
                <option value="fr">🇫🇷 Français</option>
                <option value="ar">🇹🇳 العربية</option>
              </select>
            </div>
            <div className="border-b-2 md:hidden bg-black"></div>
          </div>

          <h6 className="text-xl font-bold mb-2">{t('signup.title')}</h6>
          <p className="text-gray-600 mb-6 text-xs">{t('signup.subtitle')}</p>

          {/* {error && <p className="text-red-600 text-xs mb-3">{error}</p>} */}

          {/* Email */}
          <label className="block text-xs font-medium mb-1">
            {t('code')} <span className="text-red-600 text-sm">*</span>
          </label>
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder={t('signup.codePlaceholder')}
            className="w-full border rounded-lg px-3 py-2 mb-4 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
          />

          {/* Password */}

          {errors.code && <p className="text-red-600 text-xs mb-3">{errors.code}</p>}
        </form>

        {/* Sticky footer */}
        <div className="sticky bottom-10 bg-white py-4">
          <button
            type="submit"
            form="signup-form"
            className="w-full flex bg-ossGreen text-xs items-center justify-center gap-5 text-white rounded-lg py-2.5 hover:bg-green-700 transition"
          >
            {t('continue')}
            <MoveRight
              className="w-5 h-5"
              style={{ transform: i18n.language === 'ar' ? 'scaleX(-1)' : 'none' }}
            />
          </button>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-full mt-2 flex bg-gray-300 text-xs items-center justify-center gap-5 text-black rounded-lg py-2.5 hover:bg-gray-400 transition"
          >
            {t('back')}
          </button>
        </div>
      </div>
    </AuthLayout>
  );
}

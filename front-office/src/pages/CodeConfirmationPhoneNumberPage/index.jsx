import { useContext, useState } from 'react';
import { Eye, EyeOff, MoveRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import AuthLayout from '@/layouts/AuthLayout';
import ossLogo from '../../assets/farmbot.jpeg';
import { confirmCode, confirmCodeSmS, register } from '../../api/auth';
import { userContext } from '@/Routes';
import { toast } from 'react-toastify';

export default function CodeConfirmationPhoneNumberPage() {
  const [code, setCode] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const navigate = useNavigate();
  const { user, setUser } = useContext(userContext);

  const { t, i18n } = useTranslation();

  const handleLanguageChange = (e) => {
    i18n.changeLanguage(e.target.value);
  };

  const translateApiMessage = (msg, t) => {
    switch (msg) {
      case 'Invalid code':
        return t('errors.invalidCode');
      case 'User registered successfully':
        return t('signup.success');
      default:
        return t('errors.somethingWrong');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!code.trim()) return setError('Code is required');

    try {
      const phoneNumber = localStorage.getItem('phoneNumber');
      console.log(phoneNumber, '<<<<<<<<<<');

      const res = await confirmCodeSmS(phoneNumber, code, setUser);
      console.log(res,"status");
      
      if (res.access_token) {
        toast.success(t('signup.success'));
        navigate('/account-setup');
      } else {
        const msg = translateApiMessage(res.message, t);
        toast.error(msg);
      }

    } catch (err) {
      const msg = translateApiMessage(err.response?.data?.message || err.message, t);
      toast.error(msg);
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

          {error && <p className="text-red-600 text-xs mb-3">{error}</p>}

          {/* Email */}
          <label className="block text-xs font-medium mb-1">
            {t('code')} <span className="text-red-600 text-sm">*</span>
          </label>
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder={t('signup.smsCodePlaceholder')}
            className="w-full border rounded-lg px-3 py-2 mb-4 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
          />

          {/* Password */}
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

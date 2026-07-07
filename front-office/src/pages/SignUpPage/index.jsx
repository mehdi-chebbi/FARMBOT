import { useContext, useState } from 'react';

import AuthLayout from '@/layouts/AuthLayout';

import SignUpPagePhone from './views/SignUpPhone';
import SignUpPageEmail from './views/SignUpEmail';

export default function SignUpPage() {
  const [mail, setMail] = useState(true);

  return (
    <AuthLayout>
      <div className='flex justify-center gap-4 m-10'>
        <button
          onClick={() => setMail(true)}
          disabled={mail}
          className={`w-full flex ${mail?"bg-green-600":"bg-green-400"} text-xs items-center justify-center gap-5 text-white rounded-lg py-2.5 hover:bg-green-700 transition`}
        >
          {'Sign up with Email'}
        </button>
        <button
        disabled={!mail}
          onClick={() => setMail(false)}
       className={`w-full flex ${!mail?"bg-green-600":"bg-green-400"} text-xs items-center justify-center gap-5 text-white rounded-lg py-2.5 hover:bg-green-700 transition`}
        >
          {'Sign up with Phone'}
        </button>
      </div>
      {!mail ?
       <SignUpPagePhone />
       :
        <SignUpPageEmail />
        }
    </AuthLayout>
  );
}

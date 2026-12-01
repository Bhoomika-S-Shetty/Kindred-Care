import React, { useState } from 'react';
import { LogIn, ShieldCheck } from 'lucide-react';

interface AuthSignInViewProps {
  onSignIn: () => Promise<void>;
  isSigningIn: boolean;
  authError: string | null;
}

export const AuthSignInView: React.FC<AuthSignInViewProps> = ({
  onSignIn,
  isSigningIn,
  authError,
}) => {
  const [clicked, setClicked] = useState(false);

  const handleClick = async () => {
    setClicked(true);
    try {
      await onSignIn();
    } finally {
      setClicked(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-950 dark:text-white flex items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600 rounded-2xl p-8 md:p-10 space-y-6">
        <div className="flex items-center gap-3 text-sky-800 dark:text-amber-300">
          <ShieldCheck className="w-9 h-9 shrink-0" aria-hidden="true" />
          <span className="text-xl font-extrabold tracking-tight">
            Kindred Care
          </span>
        </div>

        <div className="space-y-3">
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-balance">
            Sign in to save your care dashboard
          </h1>
          <p className="text-lg text-slate-700 dark:text-slate-200 leading-relaxed">
            Your medications, emergency contacts, medical ID, and local hospitals
            are stored privately in your personal care account so they stay
            synced across your devices.
          </p>
        </div>

        {authError && (
          <div
            role="alert"
            className="p-4 rounded-xl bg-red-50 dark:bg-red-950 border-2 border-red-700 dark:border-red-500 text-red-900 dark:text-red-100 font-bold text-base"
          >
            {authError}
          </div>
        )}

        <button
          type="button"
          disabled={isSigningIn || clicked}
          onClick={handleClick}
          className="w-full min-h-[60px] px-6 py-4 rounded-xl bg-sky-700 hover:bg-sky-800 disabled:opacity-60 dark:bg-amber-400 dark:hover:bg-amber-300 dark:text-slate-950 text-white font-extrabold text-xl flex items-center justify-center gap-3 cursor-pointer transition-colors"
        >
          <LogIn className="w-6 h-6 shrink-0" aria-hidden="true" />
          <span>
            {isSigningIn || clicked
              ? 'Signing in with Google...'
              : 'Sign In with Google'}
          </span>
        </button>

        <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
          Only you can view or update your personal health reminders and medical ID.
        </p>
      </div>
    </div>
  );
};


import React from 'react';
import {
  ShieldCheck,
  LoaderCircle,
  AlertCircle,
  HeartHandshake,
  Pill,
  PhoneCall,
  Activity,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';

type UserRole = 'senior' | 'caregiver';

interface AuthSignInViewProps {
  onSignIn: (role: UserRole) => Promise<void>;
  isSigningIn: boolean;
  authError: string | null;
}

const GoogleIcon = () => (
  <svg viewBox="0 0 48 48" className="w-6 h-6" aria-hidden="true">
    <path
      fill="#EA4335"
      d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.9-6.9C35.9 2.4 30.5 0 24 0 14.6 0 6.5 5.4 2.6 13.2l8 6.2C12.4 13.7 17.7 9.5 24 9.5z"
      transform="translate(0 4)"
    />
    <path
      fill="#4285F4"
      d="M47 24.5c0-1.6-.2-3.1-.4-4.5H24v9h12.9c-.6 3-2.3 5.5-4.7 7.2l7.2 5.6c4.2-3.9 6.6-9.6 6.6-17.3z"
    />
    <path
      fill="#FBBC05"
      d="M10.5 28.6a14.4 14.4 0 0 1 0-9.2l-8-6.2a23.9 23.9 0 0 0 0 21.6z"
      transform="translate(0 4)"
    />
    <path
      fill="#34A853"
      d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.2-5.6c-2 1.4-4.6 2.2-8.7 2.2-6.3 0-11.6-4.2-13.5-9.9l-8 6.2C6.5 42.6 14.6 48 24 48z"
      transform="translate(0 -4)"
    />
  </svg>
);

export const AuthSignInView: React.FC<AuthSignInViewProps> = ({
  onSignIn,
  isSigningIn,
  authError,
}) => {
  const [selectedRole, setSelectedRole] = React.useState<UserRole>('senior');

  const handleClick = async () => {
    if (isSigningIn) return;
    await onSignIn(selectedRole);
  };

  return (
    <main className="h-[100dvh] w-full overflow-hidden bg-[#edf4fa] dark:bg-slate-950 flex items-center justify-center p-3 sm:p-3 lg:p-4">
      <div className="w-full max-w-6xl h-full max-h-[760px] grid lg:grid-cols-2 bg-white dark:bg-slate-900 rounded-[24px] overflow-hidden shadow-2xl shadow-slate-300/50 dark:shadow-black/30 border border-slate-200 dark:border-slate-700">

        {/* LEFT: WELCOME PANEL */}
        <section className="relative overflow-hidden p-5 sm:p-6 lg:p-7 flex flex-col min-h-0 bg-gradient-to-br from-[#102b50] via-[#123d68] to-[#164e78] text-white">

          {/* Background decorations */}
          <div className="absolute -top-24 -right-20 w-80 h-80 rounded-full bg-sky-400/10 blur-2xl pointer-events-none" />
          <div className="absolute bottom-0 -left-20 w-72 h-72 rounded-full bg-indigo-400/20 blur-2xl pointer-events-none" />

          {/* Brand and introduction */}
          <div className="relative z-10 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
                <HeartHandshake className="w-7 h-7 text-sky-200" />
              </div>
              <span className="text-2xl font-extrabold tracking-tight">
                Kindred Care
              </span>
            </div>

            <div className="mt-4 space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-sky-100 text-sm font-semibold">
                <Sparkles className="w-4 h-4" />
                Care made simpler
              </div>

              <h1 className="text-4xl sm:text-4xl lg:text-[3.25rem] font-extrabold leading-[1.02] tracking-tight">
                Your health.
                <br />
                Your comfort.
                <br />
                <span className="text-sky-300">Our care.</span>
              </h1>

              <p className="text-base leading-relaxed text-sky-100">
                A little help with everyday health, so you can focus more on living well.
              </p>
            </div>
          </div>

          {/* Feature cards */}
          <div className="relative z-10 mt-4 space-y-2 shrink-0">

            <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-sm">
              <div className="w-10 h-10 rounded-xl bg-emerald-400/20 flex items-center justify-center shrink-0">
                <Pill className="w-5 h-5 text-emerald-200" />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-sm sm:text-base">Medication reminders</p>
                <p className="text-xs sm:text-sm text-sky-100/80">
                  Stay on track with your medicines
                </p>
              </div>
              <CheckCircle2 className="w-5 h-5 text-emerald-300 ml-auto shrink-0" />
            </div>

            <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-sm">
              <div className="w-10 h-10 rounded-xl bg-rose-400/20 flex items-center justify-center shrink-0">
                <PhoneCall className="w-5 h-5 text-rose-200" />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-sm sm:text-base">Emergency assistance</p>
                <p className="text-xs sm:text-sm text-sky-100/80">
                  Keep important contacts close
                </p>
              </div>
              <CheckCircle2 className="w-5 h-5 text-emerald-300 ml-auto shrink-0" />
            </div>

            <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-sm">
              <div className="w-10 h-10 rounded-xl bg-violet-400/20 flex items-center justify-center shrink-0">
                <Activity className="w-5 h-5 text-violet-200" />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-sm sm:text-base">Wellness and activity</p>
                <p className="text-xs sm:text-sm text-sky-100/80">
                  Make every day a healthier one
                </p>
              </div>
              <CheckCircle2 className="w-5 h-5 text-emerald-300 ml-auto shrink-0" />
            </div>

          </div>

          {/* Bottom tagline: pushed down with safe bottom spacing */}
          <p className="relative z-10 mt-auto pt-4 pb-1 shrink-0 text-xs sm:text-sm text-sky-200/80">
            Thoughtfully designed for easier everyday care.
          </p>
        </section>

        {/* RIGHT: SIGN IN PANEL */}
        <section className="flex flex-col justify-center p-5 sm:p-7 lg:p-8 min-h-0 overflow-y-auto">
          <div className="max-w-md w-full mx-auto space-y-5">

            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-sky-700 dark:text-sky-300 font-bold text-sm">
                <ShieldCheck className="w-5 h-5" />
                SECURE ACCOUNT ACCESS
              </div>

              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-950 dark:text-white tracking-tight leading-tight">
                Welcome back!
              </h2>

              <p className="text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
                Sign in with your Google account to access your personal care dashboard.
              </p>
            </div>
<div className="space-y-3">
  <p className="font-bold text-slate-800 dark:text-white">
    How will you use Kindred Care?
  </p>

  <div className="grid grid-cols-2 gap-3">
    <button
      type="button"
      onClick={() => setSelectedRole('senior')}
      className={`rounded-2xl border-2 p-4 text-left transition-all ${
        selectedRole === 'senior'
          ? 'border-sky-500 bg-sky-50 dark:bg-sky-950'
          : 'border-slate-200 dark:border-slate-700'
      }`}
    >
      <HeartHandshake className="w-7 h-7 text-sky-600 mb-2" />
      <p className="font-bold text-slate-900 dark:text-white">
        I'm a Senior
      </p>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
        Manage my personal care
      </p>
    </button>

    <button
      type="button"
      onClick={() => setSelectedRole('caregiver')}
      className={`rounded-2xl border-2 p-4 text-left transition-all ${
        selectedRole === 'caregiver'
          ? 'border-sky-500 bg-sky-50 dark:bg-sky-950'
          : 'border-slate-200 dark:border-slate-700'
      }`}
    >
      <ShieldCheck className="w-7 h-7 text-sky-600 mb-2" />
      <p className="font-bold text-slate-900 dark:text-white">
        I'm a Caregiver
      </p>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
        Support senior profiles
      </p>
    </button>
  </div>
</div>
            {authError && (
              <div
                id="auth-error"
                role="alert"
                aria-live="assertive"
                className="flex gap-3 p-3 rounded-xl bg-red-50 dark:bg-red-950 border border-red-300 dark:border-red-700 text-red-800 dark:text-red-200"
              >
                <AlertCircle className="w-6 h-6 shrink-0" />
                <p className="font-semibold leading-relaxed">{authError}</p>
              </div>
            )}

            <div className="space-y-5">
              <button
                type="button"
                onClick={handleClick}
                disabled={isSigningIn}
                aria-busy={isSigningIn}
                aria-describedby={authError ? 'auth-error' : undefined}
                className="w-full min-h-[68px] rounded-2xl border-2 border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 hover:border-sky-400 dark:hover:border-sky-400 disabled:opacity-60 disabled:cursor-not-allowed text-slate-900 dark:text-white font-bold text-lg flex items-center justify-center gap-4 transition-all duration-200 shadow-sm hover:shadow-md focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-sky-500"
              >
                {isSigningIn ? (
                  <>
                    <LoaderCircle className="w-6 h-6 animate-spin" />
                    Signing you in...
                  </>
                ) : (
                  <>
                    <GoogleIcon />
                    Sign in with Google
                  </>
                )}
              </button>

              <div className="flex items-center gap-3">
                <div className="h-px bg-slate-200 dark:bg-slate-700 flex-1" />
                <span className="text-sm text-slate-400 font-medium">
                  YOUR CARE SPACE
                </span>
                <div className="h-px bg-slate-200 dark:bg-slate-700 flex-1" />
              </div>

              <div className="rounded-2xl bg-sky-50 dark:bg-slate-800 border border-sky-100 dark:border-slate-700 p-5 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-sky-100 dark:bg-slate-700 flex items-center justify-center">
                    <ShieldCheck className="w-6 h-6 text-sky-700 dark:text-sky-300" />
                  </div>
                  <p className="font-bold text-slate-900 dark:text-white">
                    Your information stays personal
                  </p>
                </div>

                <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  Your care information is saved in your individual account and can be accessed when you sign in.
                </p>
              </div>
            </div>

            <p className="text-center text-sm text-slate-500 dark:text-slate-400">
              Simple care. Greater peace of mind.
            </p>

          </div>
        </section>
      </div>
    </main>
  );
};




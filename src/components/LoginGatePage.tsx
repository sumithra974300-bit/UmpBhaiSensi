import {AlertCircle, Loader2, ShieldCheck} from 'lucide-react';
import {signInWithPopup} from 'firebase/auth';
import {useState} from 'react';
import {auth, googleProvider} from '../firebase';

function formatGoogleAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as {code?: unknown}).code)
      : '';

  if (code === 'auth/popup-closed-by-user') {
    return 'Google sign-in popup was closed before completing login. Please try again.';
  }
  if (code === 'auth/cancelled-popup-request') {
    return 'Sign-in request was cancelled. Please click Continue with Google once.';
  }
  if (code === 'auth/popup-blocked') {
    return 'Your browser blocked the Google sign-in popup. Please allow popups for this site and try again.';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'This domain is not authorized in Firebase Authentication settings yet.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Network error while connecting to Google. Please check your internet connection.';
  }
  return err instanceof Error ? err.message : 'Unable to sign in with Google right now.';
}

export function LoginGatePage() {
  const [signingIn, setSigningIn] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleGoogleLogin = async () => {
    setErrorMsg(null);
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setErrorMsg(formatGoogleAuthError(err));
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div className="ump-backdrop min-h-screen flex flex-col justify-center items-center px-4 py-8 relative overflow-x-hidden">
      {/* Diagonal Ambient Light Beams matching main app */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden -z-10">
        <div className="absolute -top-24 -left-20 w-[420px] h-[560px] rotate-[28deg] bg-gradient-to-b from-purple-600/22 via-indigo-500/10 to-transparent blur-3xl" />
        <div className="absolute -top-28 -right-24 w-[420px] h-[560px] -rotate-[32deg] bg-gradient-to-b from-blue-500/24 via-purple-600/12 to-transparent blur-3xl" />
        <div className="absolute -bottom-32 -right-20 w-[460px] h-[520px] rotate-[30deg] bg-gradient-to-t from-purple-600/25 via-indigo-600/10 to-transparent blur-3xl" />
        <div className="absolute -bottom-28 -left-24 w-[420px] h-[480px] -rotate-[28deg] bg-gradient-to-t from-blue-600/22 via-purple-600/10 to-transparent blur-3xl" />
      </div>

      <div className="w-full max-w-[440px] space-y-6">
        {/* UMP BHAI Primary Brand Header */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="flex items-center gap-3">
            <svg
              viewBox="0 0 40 40"
              className="w-11 h-11 shrink-0 text-[#8b5cf6]"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="20" cy="20" r="12" stroke="currentColor" strokeWidth="3.2" />
              <circle cx="20" cy="20" r="3.2" fill="currentColor" />
              <path
                d="M20 3V10M20 30V37M3 20H10M30 20H37"
                stroke="currentColor"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            </svg>

            <div className="flex flex-col text-left">
              <div className="font-display font-extrabold italic tracking-tight text-3xl leading-none">
                <span className="text-white">UMP </span>
                <span className="text-[#9333ea]">BHAI</span>
              </div>
              <span className="text-xs italic text-slate-300/90 tracking-wide mt-0.5">
                FF India Sensei
              </span>
            </div>
          </div>
        </div>

        {/* Glass Login Card */}
        <div className="ump-glass-card rounded-[28px] p-6 sm:p-8 space-y-6">
          <div className="space-y-2 text-center">
            <h1 className="font-display text-2xl font-extrabold text-white tracking-tight">
              Sign in with Google
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Sign in with your Google account to unlock UMP BHAI sensitivity generator and sync
              your device presets.
            </p>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="px-3.5 py-2.5 rounded-xl border border-rose-400/45 bg-rose-500/12 text-rose-200 text-xs sm:text-[13px] flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="button"
            disabled={signingIn}
            onClick={handleGoogleLogin}
            className="w-full h-14 px-5 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-display font-bold text-sm sm:text-base flex items-center justify-center gap-3 shadow-[0_10px_28px_rgba(124,58,237,0.35)] transition-all cursor-pointer active:scale-[0.99] disabled:opacity-65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-300"
          >
            {signingIn ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin text-purple-700 shrink-0" />
                <span>Signing in with Google...</span>
              </>
            ) : (
              <>
                <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                  />
                </svg>
                <span>Continue with Google</span>
              </>
            )}
          </button>

          <footer className="pt-1 flex items-center justify-center gap-2 text-xs sm:text-[13px] text-slate-200/90">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="whitespace-nowrap">100% Safe &amp; Trusted</span>
            <span className="text-slate-500" aria-hidden="true">
              |
            </span>
            <span className="whitespace-nowrap">Optimized for Free Fire</span>
          </footer>
        </div>
      </div>
    </div>
  );
}

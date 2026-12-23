import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FcGoogle } from 'react-icons/fc';
import toast from 'react-hot-toast';

const GOOGLE_ERRORS = {
  cancelled:  'Google sign-in was cancelled.',
  unverified: 'Your Google email address is not verified.',
  inactive:   'Your account has been deactivated. Contact support.',
  failed:     'Google sign-in failed. Please try again.',
};

export default function RegisterPage() {
  const googleLoginUrl = `${import.meta.env.VITE_API_URL || '/api'}/auth/google`;
  const [searchParams] = useSearchParams();
  const googleError = searchParams.get('googleError');

  useEffect(() => {
    if (googleError) toast.error(GOOGLE_ERRORS[googleError] || GOOGLE_ERRORS.failed, { id: 'google-error' });
  }, [googleError]);

  return (
    <div>
      <h2 className="text-3xl font-display font-bold text-white mb-2">Create account</h2>
      <p className="text-slate-400 mb-8">Start practicing with AI-powered interviews</p>

      <a href={googleLoginUrl} className="btn-primary w-full mt-2">
        <FcGoogle className="w-5 h-5" />
        Continue with Google
      </a>

      <p className="mt-6 text-center text-sm text-slate-400">
        Already have an account?{' '}
        <Link to="/login" className="text-brand-400 hover:text-brand-300 font-medium">
          Sign in
        </Link>
      </p>
    </div>
  );
}

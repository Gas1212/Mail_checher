'use client';

import { GoogleLogin, CredentialResponse } from '@react-oauth/google';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

interface GoogleAuthButtonProps {
  mode: 'signin' | 'signup';
}

export default function GoogleAuthButton({ mode }: GoogleAuthButtonProps) {
  const router = useRouter();
  const [error, setError] = useState('');
  // Google draws its button at a fixed pixel width: match the card so it never overflows on phones.
  const boxRef = useRef<HTMLDivElement>(null);
  const [btnWidth, setBtnWidth] = useState(0);
  useEffect(() => {
    const measure = () => {
      const w = boxRef.current?.offsetWidth || 0;
      if (w) setBtnWidth(Math.min(400, Math.floor(w)));
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  const handleGoogleSuccess = async (credentialResponse: CredentialResponse) => {
    try {
      setError('');

      // ID token signed by Google: the API verifies it
      const token = credentialResponse.credential;
      if (!token) {
        throw new Error('No credential received');
      }

      // Send to backend
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/google/`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            credential: token,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Google authentication failed');
      }

      // Store tokens and user data
      localStorage.setItem('access_token', data.tokens.access);
      localStorage.setItem('refresh_token', data.tokens.refresh);
      localStorage.setItem('user', JSON.stringify(data.user));

      // Redirect to dashboard
      router.push('/dashboard');
    } catch (err: any) {
      console.error('Google auth error:', err);
      setError(err.message || 'Failed to authenticate with Google');
    }
  };

  const handleGoogleError = () => {
    setError('Google authentication failed. Please try again.');
  };

  return (
    <div ref={boxRef} className="flex w-full flex-col items-center">
      {btnWidth > 0 && (
      <GoogleLogin
        onSuccess={handleGoogleSuccess}
        onError={handleGoogleError}
        useOneTap
        theme="outline"
        size="large"
        text={mode === 'signin' ? 'signin_with' : 'signup_with'}
        width={btnWidth}
      />
      )}
      {error && (
        <p className="mt-2 text-sm text-red-600 text-center">{error}</p>
      )}
    </div>
  );
}

'use client';

import { useState } from 'react';
import Link from 'next/link';
import Logo from '@/components/ui/Logo';
import { Mail } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

export const dynamic = 'force-dynamic';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/forgot-password/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.detail || 'Failed to send reset email');
      }

      setSuccess(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-sg-bg px-4">
      <div className="max-w-md w-full">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <h1 className="inline-flex"><Logo size="lg" showText /></h1>
          </Link>
          <p className="text-sg-muted mt-2">Reset your password</p>
        </div>

        {/* Forgot Password Card */}
        <div className="rounded-mod border border-sg-line bg-white p-6 shadow-mod sm:p-8">
          {success ? (
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Mail className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-sg-ink mb-2">Check your email</h2>
              <p className="text-sg-muted mb-6">
                If an account exists for <strong>{email}</strong>, we sent a password reset link.
              </p>
              <p className="text-sm text-sg-muted mb-6">
                Didn&apos;t receive the email? Check your spam folder or try again.
              </p>
              <Button onClick={() => setSuccess(false)} variant="outline" className="w-full">
                Try another email
              </Button>
            </div>
          ) : (
            <>
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-sg-ink mb-2">Forgot password?</h2>
                <p className="text-sg-muted text-sm">
                  No worries, we&apos;ll send you reset instructions.
                </p>
              </div>

              {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                <Input
                  label="Email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                />

                <Button type="submit" isLoading={loading} className="w-full">
                  Send reset link
                </Button>
              </form>

              {/* Back to Sign In */}
              <div className="mt-6 text-center">
                <Link href="/auth/signin" className="text-sm text-sg-teal hover:text-sg-teal-dark font-medium">
                  ← Back to sign in
                </Link>
              </div>
            </>
          )}
        </div>

        {/* Back to Home */}
        <p className="mt-6 text-center text-sm text-sg-muted">
          <Link href="/" className="hover:text-sg-body">
            ← Back to home
          </Link>
        </p>
      </div>
    </div>
  );
}

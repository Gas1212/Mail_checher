'use client';

import { useEffect, useState } from 'react';
import { Star, Check, Loader2 } from 'lucide-react';

export interface PlanProfile {
  plan_type?: string;
  subscription_status?: string | null;
  pro_until?: string | null;
  can_manage_subscription?: boolean;
}

interface PlanCardProps {
  profile: PlanProfile | null;
  onRefresh: () => void;
}

const API = process.env.NEXT_PUBLIC_API_URL;

async function billingCall(path: string): Promise<string> {
  const token = localStorage.getItem('access_token');
  const response = await fetch(`${API}/billing/${path}/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
  });
  const data = await response.json().catch(() => ({}));
  const url = data.checkout_url || data.url;
  if (!response.ok || !url) {
    throw new Error(data.error || 'Payment service unavailable. Please try again later.');
  }
  return url;
}

export default function PlanCard({ profile, onRefresh }: PlanCardProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [justPaid, setJustPaid] = useState(false);

  const isPro = profile?.plan_type === 'pro';
  const isCancelled = profile?.subscription_status === 'cancelled';

  // Back from the payment page: the confirmation arrives a few seconds later
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('checkout') !== 'done') return;
    setJustPaid(true);
    window.history.replaceState(null, '', window.location.pathname);
    let tries = 0;
    const timer = setInterval(() => {
      tries += 1;
      onRefresh();
      if (tries >= 10) clearInterval(timer);
    }, 3000);
    return () => clearInterval(timer);
  }, [onRefresh]);

  const go = async (path: 'checkout' | 'portal') => {
    setBusy(true);
    setError('');
    try {
      window.location.href = await billingCall(path);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
      setBusy(false);
    }
  };

  const endDate = profile?.pro_until ? new Date(profile.pro_until).toLocaleDateString() : null;

  return (
    <div className="mb-4 sm:mb-6 md:mb-8 rounded-xl border border-sg-line border border-sg-line bg-white p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Star className="w-5 h-5 text-sg-teal" />
            <h2 className="text-lg font-semibold text-sg-ink">{isPro ? 'Pro plan' : 'Free plan'}</h2>
          </div>
          {isPro ? (
            <p className="text-sm text-sg-muted mt-1">
              10,000 credits per month.{' '}
              {isCancelled && endDate
                ? `Your subscription is cancelled: Pro stays active until ${endDate}.`
                : endDate
                  ? `Next payment on ${endDate}.`
                  : ''}
            </p>
          ) : (
            <>
              <p className="text-sm text-sg-muted mt-1">100 credits per month. Upgrade to Pro for $12/month:</p>
              <ul className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-1 text-sm text-sg-body">
                {['10,000 credits per month', 'Bulk validation & SMTP checks', 'All email and SEO tools', 'Priority email support'].map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-600" />
                    {f}
                  </li>
                ))}
              </ul>
            </>
          )}
          {justPaid && !isPro && (
            <p className="text-sm text-sg-teal mt-2">Thank you! We are confirming your payment, this takes a few seconds…</p>
          )}
          {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
        </div>

        <div className="flex-shrink-0">
          {isPro || profile?.can_manage_subscription ? (
            profile?.can_manage_subscription && (
              <button
                onClick={() => go('portal')}
                disabled={busy}
                className="inline-flex items-center px-4 py-2 text-sm font-semibold text-sg-teal bg-white border border-sg-line rounded-lg hover:bg-sg-teal-soft disabled:opacity-60"
              >
                {busy && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Manage subscription
              </button>
            )
          ) : null}
          {!isPro && (
            <button
              onClick={() => go('checkout')}
              disabled={busy}
              className="ml-0 sm:ml-2 mt-2 sm:mt-0 inline-flex items-center px-5 py-2.5 text-sm font-semibold text-white bg-sg-teal rounded-lg hover:bg-sg-teal-dark disabled:opacity-60"
            >
              {busy && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Upgrade to Pro – $12/month
            </button>
          )}
          <p className="text-xs text-sg-muted mt-2 sm:text-right">
            Secure payment by Dodo Payments.{' '}
            <a href="https://sugesto.xyz/refund" className="underline">30-day money-back guarantee</a>
          </p>
        </div>
      </div>
    </div>
  );
}

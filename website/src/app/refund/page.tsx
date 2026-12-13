import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

export const metadata = {
  title: 'Refund Policy',
  alternates: { canonical: 'https://sugesto.xyz/refund' },
  description: 'Sugesto Pro refund policy: 30-day money-back guarantee on your first payment, how to ask for a refund, and how cancellation works.',
};

export default function RefundPage() {
  return (
    <div className="min-h-screen bg-sg-bg">
      <Navbar />

      {/* Content */}
      <main className="mx-auto max-w-4xl px-5 pb-16 pt-28 sm:px-8">
        <div className="rounded-mod border border-sg-line bg-white p-6 sm:p-8 md:p-12">
          <h1 className="mb-4 text-[34px] font-semibold leading-tight tracking-[-0.025em] text-sg-ink sm:text-[44px]">Refund Policy</h1>
          <p className="text-sg-muted mb-8">Last updated: December 4, 2026</p>

          <div className="prose prose-gray max-w-none">
            <section className="mb-8">
              <h2 className="mb-4 text-2xl font-semibold tracking-[-0.015em] text-sg-ink">1. 30-day money-back guarantee</h2>
              <p className="text-sg-body leading-relaxed mb-4">
                If you are not satisfied with the Sugesto Pro plan, you can ask for a full refund within 30 days of
                your first payment. No reason is required.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="mb-4 text-2xl font-semibold tracking-[-0.015em] text-sg-ink">2. Renewals</h2>
              <p className="text-sg-body leading-relaxed mb-4">
                The guarantee applies to your first payment. For a later monthly renewal, you can ask for a refund
                within 14 days of the renewal date if you did not use the paid features during that period.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="mb-4 text-2xl font-semibold tracking-[-0.015em] text-sg-ink">3. How to ask for a refund</h2>
              <p className="text-sg-body leading-relaxed mb-4">
                Email us at{' '}
                <a href="mailto:contact@sugesto.xyz" className="text-sg-teal hover:text-sg-teal-dark">contact@sugesto.xyz</a>{' '}
                from the address of your account, or reply to your payment receipt. We answer within 2 business days.
              </p>
              <p className="text-sg-body leading-relaxed mb-4">
                Our payments are processed by Dodo Payments, our reseller and Merchant of Record. You can also
                contact Dodo Payments support using the details on your payment receipt.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="mb-4 text-2xl font-semibold tracking-[-0.015em] text-sg-ink">4. How refunds are paid</h2>
              <p className="text-sg-body leading-relaxed mb-4">
                Refunds are paid to the payment method used for the purchase. They usually appear within 5 to 10
                business days, depending on your bank. Your Pro access ends when the refund is issued.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="mb-4 text-2xl font-semibold tracking-[-0.015em] text-sg-ink">5. Cancelling your subscription</h2>
              <p className="text-sg-body leading-relaxed mb-4">
                You can cancel at any time. Cancelling stops future payments; you keep Pro access until the end of the
                period you already paid for. The free plan stays available after that.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="mb-4 text-2xl font-semibold tracking-[-0.015em] text-sg-ink">6. Your legal rights</h2>
              <p className="text-sg-body leading-relaxed mb-4">
                This policy does not limit any right you have under the consumer protection laws of your country.
              </p>
            </section>
          </div>
        </div>

        {/* Back Button */}
        <div className="mt-8 text-center">
          <Link href="/pricing" className="text-sg-teal hover:text-sg-teal-dark font-medium">
            ← Back to pricing
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}

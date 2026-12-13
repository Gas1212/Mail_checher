import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

export const metadata = {
  title: 'Terms of Service',
  alternates: { canonical: 'https://sugesto.xyz/terms' },
  description: 'The terms for using Sugesto tools and the Pro plan: accounts, credits, payments through Dodo Payments, acceptable use and liability.',
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-sg-bg">
      <Navbar />

      {/* Content */}
      <main className="mx-auto max-w-4xl px-5 pb-16 pt-28 sm:px-8">
        <div className="rounded-mod border border-sg-line bg-white p-6 sm:p-8 md:p-12">
          <h1 className="mb-4 text-[34px] font-semibold leading-tight tracking-[-0.025em] text-sg-ink sm:text-[44px]">Terms of Service</h1>
          <p className="text-sg-muted mb-8">Last updated: December 4, 2026</p>

          <div className="prose prose-gray max-w-none">
            <section className="mb-8">
              <h2 className="mb-4 text-2xl font-semibold tracking-[-0.015em] text-sg-ink">1. Acceptance of Terms</h2>
              <p className="text-sg-body leading-relaxed mb-4">
                By accessing and using Sugesto (&quot;the Service&quot;), you accept and agree to be bound by the terms
                and provision of this agreement. If you do not agree to abide by the above, please do not use this
                service.
              </p>
              <p className="text-sg-body leading-relaxed mb-4">
                Sugesto is operated by Ghassen Gharbi, an individual entrepreneur based in Ariana, Tunisia
                (&quot;we&quot;, &quot;us&quot;). These Terms are an agreement between you and Ghassen Gharbi.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="mb-4 text-2xl font-semibold tracking-[-0.015em] text-sg-ink">2. Use License</h2>
              <p className="text-sg-body leading-relaxed mb-4">
                Permission is granted to temporarily use Sugesto for personal and commercial purposes. This is the
                grant of a license, not a transfer of title, and under this license you may not:
              </p>
              <ul className="list-disc list-inside text-sg-body space-y-2 mb-4">
                <li>Modify or copy the materials</li>
                <li>Use the materials for any commercial purpose without authorization</li>
                <li>Attempt to decompile or reverse engineer any software contained on Sugesto</li>
                <li>Remove any copyright or other proprietary notations from the materials</li>
                <li>Transfer the materials to another person or mirror the materials on any other server</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="mb-4 text-2xl font-semibold tracking-[-0.015em] text-sg-ink">3. Service Description</h2>
              <p className="text-sg-body leading-relaxed mb-4">
                Sugesto provides email validation tools, SEO tools, and related services including but not limited to:
              </p>
              <ul className="list-disc list-inside text-sg-body space-y-2 mb-4">
                <li>Email syntax validation</li>
                <li>DNS and MX record lookup</li>
                <li>SMTP verification</li>
                <li>Bulk email validation</li>
                <li>Sitemap validation and discovery</li>
                <li>SPF record generation</li>
                <li>Email blacklist checking</li>
                <li>AI writing, translation and text-to-speech tools</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="mb-4 text-2xl font-semibold tracking-[-0.015em] text-sg-ink">4. User Accounts</h2>
              <p className="text-sg-body leading-relaxed mb-4">
                When you create an account with us, you must provide accurate, complete, and current information.
                Failure to do so constitutes a breach of the Terms, which may result in immediate termination of your
                account.
              </p>
              <p className="text-sg-body leading-relaxed mb-4">
                You are responsible for safeguarding the password that you use to access the Service and for any
                activities or actions under your password.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="mb-4 text-2xl font-semibold tracking-[-0.015em] text-sg-ink">5. Plans, Payments and Refunds</h2>
              <p className="text-sg-body leading-relaxed mb-4">
                Sugesto offers a free plan and a paid Pro plan. The current price and limits of each plan are shown on
                our <Link href="/pricing" className="text-sg-teal hover:text-sg-teal-dark">pricing page</Link>.
              </p>
              <p className="text-sg-body leading-relaxed mb-4">
                Our order process is conducted by our online reseller Dodo Payments, which is the Merchant of Record
                for all our orders. Dodo Payments handles payment processing, billing, taxes and payment-related
                customer inquiries.
              </p>
              <p className="text-sg-body leading-relaxed mb-4">
                The Pro plan is a monthly subscription. It renews automatically at the end of each period until you
                cancel it. You can cancel at any time; you keep Pro access until the end of the period already paid.
                Prices may include taxes depending on your country.
              </p>
              <p className="text-sg-body leading-relaxed mb-4">
                Refunds are described in our{' '}
                <Link href="/refund" className="text-sg-teal hover:text-sg-teal-dark">Refund Policy</Link>.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="mb-4 text-2xl font-semibold tracking-[-0.015em] text-sg-ink">6. Acceptable Use</h2>
              <p className="text-sg-body leading-relaxed mb-4">You agree not to use the Service to:</p>
              <ul className="list-disc list-inside text-sg-body space-y-2 mb-4">
                <li>Violate any laws or regulations</li>
                <li>Infringe upon or violate our intellectual property rights or the rights of others</li>
                <li>Harass, abuse, insult, harm, defame, slander, disparage, intimidate, or discriminate</li>
                <li>Submit false or misleading information</li>
                <li>Upload or transmit viruses or any other type of malicious code</li>
                <li>Spam or send unsolicited messages</li>
                <li>Attempt to gain unauthorized access to the Service</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="mb-4 text-2xl font-semibold tracking-[-0.015em] text-sg-ink">7. Disclaimer</h2>
              <p className="text-sg-body leading-relaxed mb-4">
                The materials on Sugesto are provided on an &quot;as is&quot; basis. Sugesto makes no warranties, expressed or
                implied, and hereby disclaims and negates all other warranties including, without limitation, implied
                warranties or conditions of merchantability, fitness for a particular purpose, or non-infringement of
                intellectual property or other violation of rights.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="mb-4 text-2xl font-semibold tracking-[-0.015em] text-sg-ink">8. Limitations</h2>
              <p className="text-sg-body leading-relaxed mb-4">
                In no event shall Sugesto or its suppliers be liable for any damages (including, without limitation,
                damages for loss of data or profit, or due to business interruption) arising out of the use or
                inability to use the materials on Sugesto.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="mb-4 text-2xl font-semibold tracking-[-0.015em] text-sg-ink">9. Revisions and Errata</h2>
              <p className="text-sg-body leading-relaxed mb-4">
                The materials appearing on Sugesto could include technical, typographical, or photographic errors.
                Sugesto does not warrant that any of the materials on its website are accurate, complete, or current.
                Sugesto may make changes to the materials contained on its website at any time without notice.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="mb-4 text-2xl font-semibold tracking-[-0.015em] text-sg-ink">10. Termination</h2>
              <p className="text-sg-body leading-relaxed mb-4">
                We may terminate or suspend your account immediately, without prior notice or liability, for any reason
                whatsoever, including without limitation if you breach the Terms. Upon termination, your right to use
                the Service will immediately cease.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="mb-4 text-2xl font-semibold tracking-[-0.015em] text-sg-ink">11. Governing Law</h2>
              <p className="text-sg-body leading-relaxed mb-4">
                These Terms are governed by the laws of Tunisia. Any dispute will be brought before the competent
                courts of Ariana, Tunisia. This does not remove any protection you have under the mandatory consumer
                laws of the country where you live.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="mb-4 text-2xl font-semibold tracking-[-0.015em] text-sg-ink">12. Changes to Terms</h2>
              <p className="text-sg-body leading-relaxed mb-4">
                We reserve the right, at our sole discretion, to modify or replace these Terms at any time. If a
                revision is material, we will try to provide at least 30 days notice prior to any new terms taking
                effect. What constitutes a material change will be determined at our sole discretion.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="mb-4 text-2xl font-semibold tracking-[-0.015em] text-sg-ink">13. Contact Us</h2>
              <p className="text-sg-body leading-relaxed mb-4">
                If you have any questions about these Terms, please contact us at:
              </p>
              <p className="text-sg-body leading-relaxed">
                Ghassen Gharbi (Sugesto)<br />
                Ariana, Tunisia<br />
                Email: <a href="mailto:contact@sugesto.xyz" className="text-sg-teal hover:text-sg-teal-dark">contact@sugesto.xyz</a>
              </p>
            </section>
          </div>
        </div>

        {/* Back Button */}
        <div className="mt-8 text-center">
          <Link href="/" className="text-sg-teal hover:text-sg-teal-dark font-medium">
            ← Back to home
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}

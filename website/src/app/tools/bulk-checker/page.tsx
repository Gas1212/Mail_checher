'use client';

import { useState } from 'react';
import { Mail, Check, AlertCircle, Upload, Download, Sparkles, Shield } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ToolContent from '@/components/tools/ToolContent';
import { Card, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import UpgradeModal from '@/components/ui/UpgradeModal';
import ToolHero from '@/components/tools/ToolHero'

export default function BulkCheckerPage() {
  const [emails, setEmails] = useState('');
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  const validateEmails = async () => {
    // Bulk validation requires authentication
    // Show upgrade modal to encourage sign up
    setShowUpgradeModal(true);
  };

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-sg-bg pt-16">
        <div className="max-w-4xl mx-auto px-4 py-12">
          {/* Header */}
          <ToolHero bare icon={<Mail />} title="Bulk Email Checker" subtitle={<>Validate a whole list of email addresses at once and export the results. Included in the Pro plan.</>} />

          {/* Input Section */}
          <Card className="mb-8">
            <CardContent>
              <div className="space-y-4">
                <div>
                  <label htmlFor="emails" className="block text-sm font-medium text-sg-body mb-2">
                    Email Addresses (one per line)
                  </label>
                  <textarea
                    id="emails"
                    value={emails}
                    onChange={(e) => setEmails(e.target.value)}
                    placeholder="example1@domain.com&#10;example2@domain.com&#10;example3@domain.com"
                    rows={10}
                    className="w-full px-3 py-2.5 sm:px-4 sm:py-3 border border-sg-line rounded-lg focus:ring-2 focus:ring-sg-teal focus:border-transparent font-mono text-sm text-sg-ink placeholder:text-gray-400 bg-white"
                  />
                  <p className="text-sm text-sg-muted mt-2">
                    {emails.split('\n').filter(e => e.trim().length > 0).length} emails entered
                  </p>
                </div>

                <Button
                  onClick={validateEmails}
                  disabled={!emails.trim()}
                  className="w-full"
                  size="lg"
                >
                  <Check className="w-5 h-5 mr-2" />
                  Validate Emails
                </Button>

                <div className="text-center">
                  <p className="text-sm text-sg-muted">
                    Bulk validation is included in the Pro plan ($12 / month)
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Info Section */}
          <Card>
            <CardContent>
              <h3 className="text-lg font-semibold text-sg-ink mb-4">
                How It Works
              </h3>
              <div className="space-y-3 text-sm text-sg-muted">
                <div className="flex items-start space-x-3">
                  <Upload className="w-5 h-5 text-sg-teal mt-0.5 flex-shrink-0" />
                  <p><strong>Upload or Paste:</strong> Enter email addresses one per line or paste from Excel/CSV</p>
                </div>
                <div className="flex items-start space-x-3">
                  <Check className="w-5 h-5 text-sg-teal mt-0.5 flex-shrink-0" />
                  <p><strong>Instant Validation:</strong> Each email is checked for syntax, domain, MX records, and disposable detection</p>
                </div>
                <div className="flex items-start space-x-3">
                  <Download className="w-5 h-5 text-sg-teal mt-0.5 flex-shrink-0" />
                  <p><strong>Export Results:</strong> Download results as CSV for easy integration with your tools</p>
                </div>
                <div className="flex items-start space-x-3">
                  <AlertCircle className="w-5 h-5 text-sg-teal mt-0.5 flex-shrink-0" />
                  <p><strong>Pro plan:</strong> Bulk validation is included in the Pro plan ($12 / month, 10,000 credits per month). To check a single address for free, use the Email Validator</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>


      <ToolContent
        schemaId="bulk-checker-faq"
        sections={[
          {
            h2: "Validating Thousands of Email Addresses at Scale",
            content: "Bulk email validation solves the persistent challenge of cleaning accumulated contact databases. When you have collected thousands of email addresses through years of marketing, sign-ups, and lead generation, manual review is impossible. The Sugesto bulk checker validates up to 330 addresses in one run: each one goes through syntax, domain, MX record and disposable-provider checks, and an SMTP check when the mail server allows it.\n\nYou can upload a CSV or TXT file, or paste addresses separated by new lines, commas or semicolons. Each run costs 10 credits from your Pro plan, which includes 10,000 credits per month.\n\nWhen the run is finished, you see a summary of valid, invalid and risky addresses and can export the results as a CSV file to import into your email platform or CRM.",
          },
          {
            h2: "Interpreting Bulk Validation Results and Status Codes",
            content: "Bulk validation returns nuanced status codes beyond simple valid/invalid classifications. Valid addresses have passed all checks and show high deliverability probability. Invalid addresses have definitively failed — the mailbox does not exist, the domain has no MX records, or the syntax is malformed. These should be permanently removed from all sending lists.\n\nCatch-all addresses require strategic handling. These come from domains configured to accept all incoming email, making per-mailbox confirmation impossible. For recognized company domains, catch-all addresses are generally worth retaining. For unknown domains, suppression is safer. The domain quality score in our results helps make this judgment.\n\nDisposable and role-based flags add further segmentation capability. Disposable addresses indicate users who used temporary emails to avoid contact. Role-based addresses like info@, admin@, and support@ represent generic inboxes monitored by multiple people, appropriate for some communications but not for personalized outreach.",
          },
          {
            h2: "Compliance and Data Privacy in Bulk Validation",
            content: "Processing large email lists requires careful attention to data protection regulations. Under GDPR and CCPA, email addresses are classified as personal data, and bulk processing requires appropriate legal basis and data handling practices. Understanding how your validation service handles data is essential for compliance.\n\nOnly validate addresses you collected lawfully, and keep a record of why you hold them. Connections to Sugesto are encrypted with HTTPS, and your list is only used to run the checks you ask for. Our privacy policy explains what is stored with your account and how to delete it.\n\nFrom a marketing compliance perspective, bulk validation helps maintain accurate suppression lists. Removing invalid addresses before sending demonstrates responsible list management to ISPs, positively impacting your sender reputation score. Documented validation practices also support compliance demonstrations if your email practices are ever audited by regulatory bodies or email service providers.",
          },
        ]}
        faqs={[
          {
            q: "What file formats does the bulk validator accept?",
            a: "CSV and TXT files, or addresses pasted directly. Addresses can be separated by new lines, commas or semicolons, so a column copied from Excel or Google Sheets works as it is. Up to 330 addresses per run; split bigger lists into several runs.",
          },
          {
            q: "How long does bulk validation take?",
            a: "It depends on the number of addresses and on the mail servers behind them: each domain has to be looked up, and some servers answer slowly or limit connections. A run of a few hundred addresses usually takes a few minutes. Keep the page open until the summary appears.",
          },
          {
            q: "Should I delete or suppress invalid email addresses?",
            a: "Hard invalid addresses should be permanently removed — they will never result in successful delivery. Catch-all addresses can be suppressed from cold outreach but retained for transactional notifications. Unknown addresses can be kept but monitored — suppress them if they show no engagement over 3-6 months. Create a suppression list from removed addresses to prevent re-importing them in future campaigns.",
          },
          {
            q: "How often should I run bulk validation?",
            a: "Active marketing lists should be validated at minimum quarterly. High-frequency senders benefit from monthly validation. Validation is especially important before importing contacts from new sources, after extended periods of inactivity, or before critical campaign launches. Setting up real-time validation at the point of email capture reduces how often bulk validation is needed, since new additions always enter the list clean.",
          },
          {
            q: "Can bulk validation improve my email deliverability?",
            a: "Yes — list hygiene is one of the most impactful deliverability improvements available. If you experience bounce rates above 2%, bulk validation should be your first action. After cleaning, gradually re-warm your sending reputation by starting with your most engaged subscribers. ISPs track historical sending behavior, so improvements in bounce rates and engagement metrics typically take 2-4 weeks to fully reflect in inbox placement rates.",
          },
        ]}
      />
      <Footer />

      {/* Upgrade Modal */}
      <UpgradeModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        toolName="Bulk Email Checker"
        variant="pro"
      />
    </>
  );
}

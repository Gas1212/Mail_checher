import Link from 'next/link';
import Logo from '@/components/ui/Logo';
import { getAppUrl } from '@/lib/config';

const columns = [
  {
    title: 'Product',
    links: [
      { href: '/tools', label: 'All tools' },
      { href: '/pricing', label: 'Pricing' },
      { href: getAppUrl('/auth/signin'), label: 'Sign in', external: true },
    ],
  },
  {
    title: 'Company',
    links: [
      { href: '/blog', label: 'Blog' },
      { href: '/directory', label: 'Directory' },
      { href: '/about', label: 'About' },
      { href: '/contact', label: 'Contact us' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { href: '/privacy', label: 'Privacy Policy' },
      { href: '/terms', label: 'Terms of Service' },
      { href: '/refund', label: 'Refund Policy' },
    ],
  },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const linkClass = 'text-sg-teal transition-colors duration-150 hover:text-sg-teal-dark';

  return (
    <footer className="border-t border-sg-line bg-sg-bg text-sm text-sg-ink">
      <div className="mx-auto grid max-w-[1200px] grid-cols-2 gap-x-6 gap-y-8 px-5 py-10 sm:px-8 md:grid-cols-[minmax(0,1fr)_auto_auto_auto] md:gap-14">
        <div className="col-span-2 md:col-span-1">
          <Link href="/" aria-label="Sugesto home" className="inline-flex rounded-lg">
            <Logo size="md" showText />
          </Link>
          <p className="mt-3 max-w-xs leading-relaxed text-sg-muted">Tools for email marketing, SEO and everyday files.</p>
          <p className="mt-3 font-mono text-xs font-medium text-sg-muted">© {currentYear} Sugesto</p>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <h3 className="mb-3 font-semibold">{col.title}</h3>
            <ul className="flex flex-col gap-2.5">
              {col.links.map((l) => (
                <li key={l.label}>
                  {'external' in l && l.external ? (
                    <a href={l.href} className={linkClass}>
                      {l.label}
                    </a>
                  ) : (
                    <Link href={l.href} className={linkClass}>
                      {l.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </footer>
  );
}

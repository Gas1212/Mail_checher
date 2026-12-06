const SITE = 'https://sugesto.xyz';

const links = [
  { href: `${SITE}/pricing`, label: 'Pricing' },
  { href: `${SITE}/terms`, label: 'Terms of Service' },
  { href: `${SITE}/privacy`, label: 'Privacy Policy' },
  { href: `${SITE}/refund`, label: 'Refund Policy' },
  { href: 'mailto:contact@sugesto.xyz', label: 'contact@sugesto.xyz' },
];

// Shown on every app page: payment providers require these links on the domain that hosts the checkout
export default function LegalFooter() {
  return (
    <footer className="border-t border-sg-line bg-white py-4 px-4 text-center text-xs text-sg-muted">
      <nav className="flex flex-wrap justify-center gap-x-4 gap-y-1">
        {links.map((l) => (
          <a key={l.href} href={l.href} className="hover:text-sg-teal-dark">
            {l.label}
          </a>
        ))}
      </nav>
      <p className="mt-2">© {new Date().getFullYear()} Sugesto, operated by Ghassen Gharbi, Ariana, Tunisia</p>
    </footer>
  );
}

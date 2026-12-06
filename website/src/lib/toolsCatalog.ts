// One list of all tools, used by the Tools menu (and later by /tools and the home page).
// Product rules (2026-12-06): only AI Content Generator uses credits (3 free tries, then 25 credits
// per use, charged by the backend). The other AI tools are free: show what is true today.
// Bulk Email Checker is on the Pro plan.

export type ToolCategoryId = 'email-validation' | 'email-marketing' | 'seo' | 'pdf' | 'image' | 'audio' | 'utilities';

export interface CatalogTool {
  name: string;
  description: string;
  href: string;
  ai?: boolean;       // uses AI
  browser?: boolean;  // runs in the browser, nothing uploaded
  pro?: boolean;      // Pro plan only
  free?: boolean;     // free even though it uses AI
  trial?: boolean;    // a few free tries, then credits
}

export interface ToolCategory {
  id: ToolCategoryId;
  code: string;
  name: string;
  led: string; // colour of the category dot
  tools: CatalogTool[];
}

export const AI_CREDITS_PER_USE = 25;

export const TOOL_CATEGORIES: ToolCategory[] = [
  {
    id: 'email-validation', code: 'EV', name: 'Email Validation', led: '#A3A8AF',
    tools: [
      { name: 'Email Validator', description: 'Syntax, DNS, MX and disposable checks', href: '/tools/email-checker' },
      { name: 'Bulk Email Checker', description: 'Validate many addresses at once', href: '/tools/bulk-checker', pro: true },
      { name: 'List Cleaner', description: 'Remove duplicates and invalid emails', href: '/tools/list-cleaner' },
      { name: 'Role Account Detector', description: 'info@, support@ or a real person?', href: '/tools/role-detector' },
      { name: 'MX Lookup', description: 'Mail server records of a domain', href: '/tools/mx-lookup' },
      { name: 'SPF Generator', description: 'Create the SPF record of a domain', href: '/tools/spf-generator' },
      { name: 'Blacklist Checker', description: 'Is a domain or IP on spam blacklists?', href: '/tools/blacklist-checker' },
    ],
  },
  {
    id: 'email-marketing', code: 'EM', name: 'Email Marketing', led: '#7C3AED',
    tools: [
      { name: 'Email Subject Line Tester', description: 'Score, spam words and AI ideas', href: '/tools/email-subject-tester', ai: true, free: true },
      { name: 'Email Spam Checker', description: 'Will this email land in spam?', href: '/tools/spam-checker' },
      { name: 'AI Content Generator', description: 'Product, social media and email texts', href: '/tools/content-generator', ai: true, trial: true },
    ],
  },
  {
    id: 'seo', code: 'SE', name: 'SEO & AI Search', led: '#0F766E',
    tools: [
      { name: 'Schema Markup Generator', description: 'JSON-LD for Google rich results', href: '/tools/schema-generator' },
      { name: 'Sitemap Validator', description: 'Check an XML sitemap for errors', href: '/tools/sitemap-validator' },
      { name: 'Sitemap Finder', description: 'Find the sitemaps of a website', href: '/tools/sitemap-finder' },
      { name: 'Chrome Extensions', description: 'Our extensions for Chrome', href: '/tools/chrome-extensions' },
    ],
  },
  {
    id: 'pdf', code: 'PD', name: 'PDF Tools', led: '#16A34A',
    tools: [
      { name: 'Merge PDF', description: 'Combine several PDFs into one', href: '/tools/merge-pdf', browser: true },
      { name: 'Split PDF', description: 'Extract pages from a PDF', href: '/tools/split-pdf', browser: true },
      { name: 'Compress PDF', description: 'Reduce file size to send by email', href: '/tools/compress-pdf', browser: true },
      { name: 'PDF to JPG', description: 'One image per page', href: '/tools/pdf-to-jpg', browser: true },
      { name: 'JPG to PDF', description: 'Turn images into one PDF', href: '/tools/jpg-to-pdf', browser: true },
    ],
  },
  {
    id: 'image', code: 'IM', name: 'Image Tools', led: '#7C3AED',
    tools: [
      { name: 'Background Remover', description: 'Transparent PNG in one click', href: '/tools/background-remover', ai: true, browser: true, free: true },
      { name: 'Object Remover', description: 'Erase people, text and objects', href: '/tools/object-remover', ai: true, browser: true, free: true },
      { name: 'Image Upscaler', description: 'Enlarge images 4×', href: '/tools/image-upscaler', ai: true, free: true },
    ],
  },
  {
    id: 'audio', code: 'AU', name: 'Audio & Language', led: '#7C3AED',
    tools: [
      { name: 'Text to Speech', description: 'Arabic, English, French, German', href: '/tools/text-to-speech', ai: true, free: true },
      { name: 'Voice to Text', description: 'Transcribe an audio file', href: '/tools/voice-to-text', ai: true, free: true },
      { name: 'Translator', description: 'Translate text between languages', href: '/tools/translator', ai: true, free: true },
    ],
  },
  {
    id: 'utilities', code: 'UT', name: 'Utilities', led: '#A3A8AF',
    tools: [
      { name: 'QR Code Generator', description: 'QR codes for links, text and more', href: '/tools/qr-generator' },
      { name: 'URL Shortener', description: 'Shorten long links', href: '/tools/url-shortener' },
    ],
  },
];

export const ALL_TOOLS: CatalogTool[] = TOOL_CATEGORIES.flatMap((c) => c.tools);
export const TOOL_COUNT = ALL_TOOLS.length;

/** Free = no credits needed (AI tools cost credits unless marked free; Pro tools are paid). */
export const isFreeTool = (t: CatalogTool) => !!t.free || (!t.ai && !t.pro);

export const POPULAR_TOOLS = ['/tools/email-checker', '/tools/compress-pdf', '/tools/background-remover']
  .map((href) => ALL_TOOLS.find((t) => t.href === href)!)
  .filter(Boolean);

import type { LucideIcon } from 'lucide-react';
import {
  Mail, Mails, Sparkles, Shield, Server, ShieldCheck, AlertTriangle, Type, ShieldAlert, PenLine,
  Code2, CheckCircle, Search, Puzzle, Combine, Scissors, Minimize2, FileImage, ImagePlus,
  Eraser, ZoomIn, Volume2, Mic, Languages, QrCode, Link as LinkIcon, Wrench,
} from 'lucide-react';

/** Icon of each tool, by page address. */
const ICONS: Record<string, LucideIcon> = {
  '/tools/email-checker': Mail,
  '/tools/bulk-checker': Mails,
  '/tools/list-cleaner': Sparkles,
  '/tools/role-detector': Shield,
  '/tools/mx-lookup': Server,
  '/tools/spf-generator': ShieldCheck,
  '/tools/blacklist-checker': AlertTriangle,
  '/tools/email-subject-tester': Type,
  '/tools/spam-checker': ShieldAlert,
  '/tools/content-generator': PenLine,
  '/tools/schema-generator': Code2,
  '/tools/sitemap-validator': CheckCircle,
  '/tools/sitemap-finder': Search,
  '/tools/chrome-extensions': Puzzle,
  '/tools/merge-pdf': Combine,
  '/tools/split-pdf': Scissors,
  '/tools/compress-pdf': Minimize2,
  '/tools/pdf-to-jpg': FileImage,
  '/tools/jpg-to-pdf': ImagePlus,
  '/tools/background-remover': Scissors,
  '/tools/object-remover': Eraser,
  '/tools/image-upscaler': ZoomIn,
  '/tools/text-to-speech': Volume2,
  '/tools/voice-to-text': Mic,
  '/tools/translator': Languages,
  '/tools/qr-generator': QrCode,
  '/tools/url-shortener': LinkIcon,
};

export const toolIcon = (href: string): LucideIcon => ICONS[href] || Wrench;

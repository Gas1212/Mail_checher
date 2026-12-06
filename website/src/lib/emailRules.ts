// Rules shared by the Email Subject Tester and the Spam Checker.
// Heuristics based on common spam-filter triggers; they estimate risk, they do not guarantee delivery.

export const SPAM_PHRASES: string[] = [
  // money & offers
  'free', 'free gift', 'free access', 'free money', '100% free', 'cash', 'cash bonus', 'earn money', 'earn $',
  'make money', 'extra income', 'double your', 'million dollars', 'billion', 'profit', 'cheap', 'lowest price',
  'best price', 'bargain', 'discount!', 'save big', 'big savings', 'credit card', 'no credit check', 'loan',
  'mortgage', 'debt', 'investment', 'bitcoin', 'crypto', 'prize', 'winner', 'you have won', 'you won',
  'congratulations', 'claim your', 'jackpot', 'casino', 'lottery', 'bonus', 'refund', 'rich', 'income',
  // urgency & pressure
  'act now', 'act immediately', 'urgent', 'immediately', 'limited time', 'expires today', 'last chance',
  'only today', 'hurry', "don't miss", "don't delete", 'now or never', 'once in a lifetime', 'while supplies last',
  'apply now', 'buy now', 'order now', 'call now', 'click here', 'click below', 'sign up free', 'get it now',
  // trust & tricks
  'guarantee', 'guaranteed', 'no risk', 'risk-free', 'risk free', 'no obligation', 'no strings attached',
  'no catch', 'not spam', 'this is not spam', 'dear friend', 'dear sir', 'verify your account',
  'confirm your account', 'account suspended', 'password', 'miracle', 'amazing', 'incredible deal',
  'unbelievable', 'secret', 'weight loss', 'lose weight', 'viagra', 'pharmacy', 'medicine', 'cure',
  'work from home', 'be your own boss', 'satisfaction guaranteed', '100%', 'all natural', 'special promotion',
  'exclusive deal', 'offer expires', 'unsubscribe', 'opt in', 'meet singles', 'xxx',
  // French
  'gratuit', 'argent facile', 'gagnez', 'gagner de l\'argent', 'félicitations', 'vous avez gagné', 'urgent',
  'offre limitée', 'dernière chance', 'cliquez ici', 'sans risque', 'garanti', 'promo exceptionnelle',
  'crédit', 'prêt', 'remboursement', 'cadeau',
]

// "unsubscribe" is only a spam signal in a subject line, not in an email body
const BODY_EXCLUDED = new Set(['unsubscribe', 'opt in'])

export function findSpamPhrases(text: string, context: 'subject' | 'body' = 'subject'): string[] {
  const lower = ` ${text.toLowerCase()} `
  const found = new Set<string>()
  for (const phrase of SPAM_PHRASES) {
    if (context === 'body' && BODY_EXCLUDED.has(phrase)) continue
    const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const re = new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}(?=$|[^\\p{L}\\p{N}])`, 'iu')
    if (re.test(lower)) found.add(phrase)
  }
  return Array.from(found)
}

export function capsWords(text: string): string[] {
  const word = new RegExp('^\\p{Lu}{3,}$', 'u')
  return text
    .split(new RegExp('[^\\p{L}]+', 'u'))
    .filter((w) => word.test(w) && !['USA', 'FAQ', 'PDF', 'SEO', 'API', 'CEO', 'VIP'].includes(w))
}

export function emojiCount(text: string): number {
  return (text.match(new RegExp('\\p{Extended_Pictographic}', 'gu')) || []).length
}

export interface Check {
  ok: boolean | 'warn'
  label: string
  detail: string
}

export function analyzeSubject(subject: string) {
  const s = subject.trim()
  const chars = s.length
  const words = s ? s.split(/\s+/).length : 0
  const spam = findSpamPhrases(s, 'subject')
  const caps = capsWords(s)
  const exclam = (s.match(/!/g) || []).length
  const multiPunct = /[!?]{2,}/.test(s)
  const emojis = emojiCount(s)
  const hasNumber = /\d/.test(s)
  const personal = /\b(you|your|vous|votre|tu|ton|ta)\b|\{\{?\s*(first_?name|prenom|name)\s*\}?\}|\[(first_?name|name)\]/i.test(s)
  const question = s.includes('?')
  const allLower = s.length > 0 && s === s.toLowerCase() && new RegExp('\\p{L}', 'u').test(s)
  const dollar = /[$€£]{2,}|\$\d/.test(s)

  let score = 100
  const checks: Check[] = []

  if (chars === 0) return { score: 0, checks, chars, words }

  if (chars < 20) { score -= 12; checks.push({ ok: 'warn', label: 'A bit short', detail: `${chars} characters. Short subjects can work, but 30–50 characters usually give more context.` }) }
  else if (chars <= 50) checks.push({ ok: true, label: 'Good length', detail: `${chars} characters: fully visible on most phones.` })
  else if (chars <= 70) { score -= 8; checks.push({ ok: 'warn', label: 'Slightly long', detail: `${chars} characters. Phones usually show 35–45 characters: put the key words first.` }) }
  else { score -= 18; checks.push({ ok: false, label: 'Too long', detail: `${chars} characters. It will be cut on phones and most inboxes. Aim for under 50.` }) }

  if (spam.length) { score -= Math.min(36, spam.length * 12); checks.push({ ok: false, label: 'Spam trigger words', detail: `Avoid: ${spam.join(', ')}.` }) }
  else checks.push({ ok: true, label: 'No spam trigger words', detail: 'No common spam-filter words found.' })

  if (caps.length) { score -= Math.min(20, caps.length * 8); checks.push({ ok: false, label: 'Words in capitals', detail: `${caps.join(', ')}. CAPITALS look like shouting and trigger spam filters.` }) }

  if (multiPunct || exclam > 1) { score -= 12; checks.push({ ok: false, label: 'Too much punctuation', detail: 'Use at most one "!" or "?", never "!!!" or "?!".' }) }
  else if (exclam === 1) { score -= 3; checks.push({ ok: 'warn', label: 'Exclamation mark', detail: 'One is fine, but subjects without "!" often look more trustworthy.' }) }

  if (dollar) { score -= 8; checks.push({ ok: false, label: 'Money symbols', detail: 'Symbols like "$$$" or a price at the start look like spam.' }) }

  if (emojis > 2) { score -= 8; checks.push({ ok: false, label: 'Too many emojis', detail: `${emojis} emojis. One emoji can help you stand out; more looks spammy.` }) }
  else if (emojis >= 1) checks.push({ ok: true, label: 'Emoji', detail: 'One emoji can make your email stand out in the inbox.' })

  if (allLower) { score -= 4; checks.push({ ok: 'warn', label: 'No capital letter', detail: 'Start with a capital letter unless it is a deliberate style.' }) }

  if (personal) checks.push({ ok: true, label: 'Personal tone', detail: 'Talking to the reader ("you", first name) usually improves opens.' })
  else { score -= 4; checks.push({ ok: 'warn', label: 'Not personal', detail: 'Try addressing the reader ("you", "your") or adding their first name.' }) }

  if (hasNumber) checks.push({ ok: true, label: 'Contains a number', detail: 'Numbers (20%, 5 tips, 3 days) make a subject concrete.' })
  if (question) checks.push({ ok: true, label: 'Question', detail: 'Questions spark curiosity, as long as the email answers them.' })

  if (words > 0 && words < 3) { score -= 6; checks.push({ ok: 'warn', label: 'Very few words', detail: 'Give the reader a reason to open: what is in it for them?' }) }

  return { score: Math.max(0, Math.min(100, score)), checks, chars, words }
}

export function analyzeEmail(subject: string, body: string) {
  const isHtml = /<\/?[a-z][\s\S]*>/i.test(body)
  const text = isHtml
    ? body.replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ')
    : body
  const plain = text.replace(/\s+/g, ' ').trim()
  const words = plain ? plain.split(' ').length : 0
  const links = Array.from(new Set((body.match(/https?:\/\/[^\s"'<>)]+/gi) || [])))
  const shorteners = links.filter((l) => /\/\/(www\.)?(bit\.ly|tinyurl\.com|goo\.gl|t\.co|ow\.ly|is\.gd|buff\.ly|cutt\.ly|rebrand\.ly|shorturl\.at)\//i.test(l))
  const ipLinks = links.filter((l) => /\/\/\d{1,3}(\.\d{1,3}){3}/.test(l))
  const images = (body.match(/<img\b/gi) || []).length
  const spamBody = findSpamPhrases(plain, 'body')
  const letters = plain.replace(new RegExp('[^\\p{L}]', 'gu'), '')
  const upper = plain.replace(new RegExp('[^\\p{Lu}]', 'gu'), '')
  const capsRatio = letters.length ? upper.length / letters.length : 0
  const exclam = (plain.match(/!/g) || []).length
  const unsubscribe = /unsubscribe|opt[- ]?out|d[ée]sabonner|d[ée]sinscri|se d[ée]sinscrire|manage (your )?preferences/i.test(body)
  const redText = /color\s*:\s*(#?f00\b|#?ff0000|red)/i.test(body)
  const hiddenText = /display\s*:\s*none|font-size\s*:\s*[01]px|visibility\s*:\s*hidden/i.test(body)
  const subjectResult = subject.trim() ? analyzeSubject(subject) : null

  let risk = 0
  const checks: Check[] = []

  if (subjectResult) {
    if (subjectResult.score < 60) { risk += 15; checks.push({ ok: false, label: 'Subject line', detail: `Subject score ${subjectResult.score}/100. Check it with the Subject Line Tester.` }) }
    else checks.push({ ok: true, label: 'Subject line', detail: `Subject score ${subjectResult.score}/100.` })
  }

  if (spamBody.length >= 6) { risk += 30; checks.push({ ok: false, label: 'Many spam trigger words', detail: `${spamBody.length} found: ${spamBody.slice(0, 12).join(', ')}${spamBody.length > 12 ? '…' : ''}.` }) }
  else if (spamBody.length >= 2) { risk += 12; checks.push({ ok: 'warn', label: 'Some spam trigger words', detail: `${spamBody.join(', ')}. Rephrase where you can.` }) }
  else checks.push({ ok: true, label: 'Wording', detail: spamBody.length ? `Only one sensitive word: ${spamBody[0]}.` : 'No common spam-filter words found.' })

  if (capsRatio > 0.3 && letters.length > 30) { risk += 15; checks.push({ ok: false, label: 'Too many capitals', detail: `${Math.round(capsRatio * 100)}% of letters are capitals.` }) }
  if (exclam > 5) { risk += 10; checks.push({ ok: false, label: 'Too many "!"', detail: `${exclam} exclamation marks. Keep it to one or two.` }) }

  if (words < 20 && images > 0) { risk += 20; checks.push({ ok: false, label: 'Mostly images', detail: 'Emails made of images with little text are often filtered. Add real text.' }) }
  else if (words < 20) { risk += 8; checks.push({ ok: 'warn', label: 'Very little text', detail: `${words} words. Very short emails with a link look suspicious.` }) }
  else if (images > 0 && words / images < 40) { risk += 10; checks.push({ ok: 'warn', label: 'Many images for the text', detail: `${images} images for ${words} words. Aim for at least 60% text.` }) }
  else checks.push({ ok: true, label: 'Text and images', detail: `${words} words${images ? `, ${images} image(s)` : ''}.` })

  if (links.length > 15) { risk += 10; checks.push({ ok: 'warn', label: 'Many links', detail: `${links.length} different links. Fewer links look more trustworthy.` }) }
  else if (links.length) checks.push({ ok: true, label: 'Links', detail: `${links.length} link(s).` })
  if (shorteners.length) { risk += 15; checks.push({ ok: false, label: 'Shortened links', detail: 'Link shorteners (bit.ly, etc.) are widely used by spammers. Use full links on your own domain.' }) }
  if (ipLinks.length) { risk += 20; checks.push({ ok: false, label: 'Links to an IP address', detail: 'Links like http://123.45.67.89 are a strong spam signal.' }) }

  if (unsubscribe) checks.push({ ok: true, label: 'Unsubscribe link', detail: 'Required by law for marketing emails and expected by Gmail and Yahoo.' })
  else { risk += 15; checks.push({ ok: false, label: 'No unsubscribe link', detail: 'Marketing emails must contain an unsubscribe link (required by Gmail, Yahoo and the law).' }) }

  if (hiddenText) { risk += 20; checks.push({ ok: false, label: 'Hidden text', detail: 'Hidden or tiny text is a classic spam trick and is heavily penalised.' }) }
  if (redText) { risk += 5; checks.push({ ok: 'warn', label: 'Red text', detail: 'Bright red text is often associated with spam.' }) }

  risk = Math.min(100, risk)
  const level = risk >= 50 ? 'high' : risk >= 25 ? 'medium' : 'low'
  return { risk, level, checks, words, isHtml }
}

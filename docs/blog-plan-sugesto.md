# Plan éditorial du blog Sugesto — 22 articles (EN, ~2 000 mots)

Mis à jour : 12 décembre 2026. Données : Google Keyword Planner, États-Unis, anglais.
Les volumes sont des recherches mensuelles moyennes. « Conc. » est la concurrence
**publicitaire** Google Ads (L = faible, M = moyenne) avec son indice sur 100 : ce n'est pas
la difficulté SEO. Vérifier la page de résultats Google avant d'écrire un sujet à gros volume.

Rédaction : `/blog-sugesto [mot-clé principal]` (skill dans `~/.claude/skills/blog-sugesto/`), qui écrit un fichier Markdown dans `website/content/blog/`.
Chaque article reprend le gabarit de 2 000 mots du skill. Le plan ci-dessous fixe pour chacun :
le mot-clé, les H2, l'outil Sugesto à mettre en avant et la couverture.

## Couvertures : règle commune

Style « Workbench » commun (voir section 15 du skill) : fond `#F3F4F1`, teal `#0F766E`,
une seule couleur d'accent par image, sans texte ni logo. Ce qui change d'un article à l'autre :
l'objet principal et la métaphore (colonne « Couverture »). Les accents alternent pour que
deux articles voisins sur la page /blog n'aient jamais la même couleur.

Le skill dessine chaque couverture en HTML/CSS (`tools/covers/src/<slug>.html`) et la photographie
en WebP avec Chrome (`node render.mjs <slug>`), en même temps qu'il écrit l'article.

## Ordre de publication conseillé

Vague 1 (concurrence très faible, lien direct avec un outil) : 6, 17, 13, 16, 5, 15.
Vague 2 (volume moyen) : 1, 11, 12, 19, 20, 21, 14.
Vague 3 (gros volume, plus disputé en SEO) : 2, 3, 4, 10, 9, 18.
Optionnels (faible lien avec le produit) : 7, 8, 22.

---

## Vague 1

### 6. Instagram captions
- **Title :** 150 Instagram Caption Ideas (and How to Write Your Own with AI)
- **Slug :** `instagram-caption-ideas`
- **Mot-clé :** instagram caption generator · 2 900 · L 12
- **Secondaires :** caption writer for instagram (480, L 0), instagram caption maker (260, L 5), ai instagram caption generator (210, L 4), ig caption writer
- **Type :** liste d'idées / templates
- **H2 :** What makes a good Instagram caption? · How long should an Instagram caption be? (tableau limites et longueurs) · 150 caption ideas by post type (H3 : product, behind the scenes, travel, food, motivation, questions, holidays) · A 4-part formula to write your own · How to write captions with AI without sounding generic · Mistakes that kill engagement · FAQ
- **Outil :** `/tools/content-generator` (type *Instagram post*, 3 essais gratuits)
- **Couverture :** un cadre photo carré vierge posé sur l'établi, une étiquette en papier suspendue en dessous par un fil, comme une légende en attente. Accent orange.

### 17. Email subject lines
- **Title :** 100 Email Subject Lines That Get Opened (+ Free Tester)
- **Slug :** `email-subject-line-examples`
- **Mot-clé :** email subject line generator · 260 · L 10
- **Secondaires :** subject line generator (140, L 17), email headline generator (260, L 10), email subject line creator
- **Type :** liste d'idées / templates
- **H2 :** What makes people open an email? · Ideal subject line length by device (tableau) · 100 subject lines by goal (H3 : welcome, newsletter, sale, re-engagement, event, cold outreach) · Words that trigger spam filters · How to test a subject line before sending · Preheader text: the second subject line · FAQ
- **Outils :** `/tools/email-subject-tester`, `/tools/spam-checker`, `/tools/content-generator` (type *Email subject*)
- **Couverture :** une enveloppe d'où dépassent plusieurs bandes de papier comme des marque-pages, une seule cochée d'un repère coloré. Accent vert.

### 13. Rewrite with AI
- **Title :** How to Rewrite a Paragraph with AI (Without Losing Your Voice)
- **Slug :** `rewrite-paragraph-with-ai`
- **Mot-clé :** ai rewrite paragraph · 880 · L 22
- **Secondaires :** ai rewriting tool (880, M 35), ai rewrite tool, paragraph writer ai (170, L 20), wordtune rewrite
- **Type :** guide pratique
- **H2 :** What AI rewriting does (and doesn't) do · When to rewrite with AI · Step-by-step: rewrite a paragraph in 5 steps (`<ol>`) · Before and after: 3 real examples · Prompts that keep your tone · Rewriting vs plagiarism: what's allowed · FAQ
- **Outils :** `/tools/translator` (réécriture multilingue), `/tools/content-generator` (descriptions produit)
- **Couverture :** deux blocs de paragraphes en papier côte à côte, une gomme sur le premier, un crayon qui reconstruit le second. Accent violet.

### 16. Social media post ideas
- **Title :** 30 Days of Social Media Post Ideas (Free Content Calendar)
- **Slug :** `social-media-post-ideas`
- **Mot-clé :** post ideas · 480 · L 1
- **Secondaires :** content calendar template, free ai tools for content creation, content ideas generator
- **Type :** liste d'idées + modèle
- **H2 :** Why a posting plan beats posting daily · A 30-day calendar you can copy (tableau jour / format / idée) · Post ideas by goal (H3 : awareness, engagement, trust, sales) · Adapting one idea to Instagram, LinkedIn, Facebook and TikTok · How to batch-create a month of posts in 2 hours · FAQ
- **Outils :** `/tools/content-generator` (posts Instagram, Facebook, LinkedIn, TikTok), `/tools/background-remover`
- **Couverture :** un calendrier mensuel en tuiles de bois, quelques tuiles retournées montrant de petites formes colorées. Accent orange.

### 5. AI for email marketing
- **Title :** AI for Email Marketing: 10 Practical Ways to Write Better Emails
- **Slug :** `ai-email-marketing`
- **Mot-clé :** ai email marketing · 590 · L 13
- **Secondaires :** ai for email marketing (590, L 13), email marketing (165 000, L 10), ai email writer free (390), mail ai (1 300, L 5)
- **Type :** guide pratique
- **H2 :** What AI can do in email marketing today · 10 ways to use AI (H3 par usage : subject lines, body copy, personalization, translation, list cleaning, spam check…) · Where AI still needs a human · A safe AI email workflow (`<ol>`) · Deliverability: what AI can't fix (SPF, list hygiene) · FAQ
- **Outils :** `/tools/content-generator`, `/tools/email-subject-tester`, `/tools/list-cleaner`, `/tools/spf-generator`
- **Couverture :** une formation d'avions en papier faits d'enveloppes, l'un d'eux plié dans une couleur différente qui mène le groupe. Accent violet.

### 15. YouTube keywords
- **Title :** How to Find YouTube Keywords That Bring Views
- **Slug :** `youtube-keyword-research`
- **Mot-clé :** youtube keywords · 590 · L 11
- **Secondaires :** youtube keyword research (720, M 36), youtube keyword search (720), youtube seo title generator (210)
- **Type :** guide pratique
- **H2 :** How YouTube search works · 5 free ways to find YouTube keywords (`<ol>`) · Where to put keywords: title, description, chapters, captions · Using transcripts as an SEO asset · Common keyword mistakes · FAQ
- **Outils :** `/tools/voice-to-text` (transcrire une vidéo pour la description et les sous-titres), `/tools/text-to-speech`
- **Couverture :** une bobine de film qui se déroule et dont la pellicule se transforme en petites étiquettes suspendues. Accent vert.

---

## Vague 2

### 1. AI writing assistant
- **Title :** What Is an AI Writing Assistant? How It Works and When to Use One
- **Slug :** `what-is-ai-writing-assistant`
- **Mot-clé :** ai powered writing assistant · 40 500 · L 10
- **Secondaires :** ai writing assistant (14 800, L 29), ai for writing (14 800, M 38), ai writing help, free ai writing assistant
- **Type :** explication
- **H2 :** What is an AI writing assistant? · How AI writing assistants work (modèles de langage, en clair) · What they're good at and where they fail (tableau) · 6 everyday use cases · How to get better output: prompts that work · Privacy and accuracy: what to check · FAQ
- **Outils :** `/tools/content-generator`, `/tools/translator`
- **Couverture :** un carnet ouvert sur lequel un crayon et un petit bras articulé écrivent ensemble la même ligne. Accent violet.

### 11. Competitor keyword research
- **Title :** Competitor Keyword Research: Find the Keywords Your Rivals Rank For
- **Slug :** `competitor-keyword-research`
- **Mot-clé :** competitor keyword research · 880 · L 5
- **Secondaires :** keyword competitor analysis (880, L 5), keyword competition (590, L 10), seo keyword search
- **Type :** guide pratique
- **H2 :** What competitor keyword research is · Find your real search competitors · Step-by-step with free tools (`<ol>`) · Keyword gaps: turning findings into content (tableau) · Reading competitors' sitemaps and structured data · FAQ
- **Outils :** `/tools/sitemap-finder`, `/tools/sitemap-validator`, `/tools/schema-generator`
- **Couverture :** une paire de jumelles posée sur une clôture basse, face à un petit jardin voisin où poussent des fleurs en papier. Accent orange.

### 12. Blog post ideas
- **Title :** 100 Blog Post Ideas for Any Niche (+ How to Find More)
- **Slug :** `blog-post-ideas`
- **Mot-clé :** blog ideas · 720 · L 6
- **Secondaires :** blog post ideas (320, L 5), blogging topics ideas (140, L 7), writing ideas generator, blog topic generator
- **Type :** liste d'idées
- **H2 :** How to pick a blog topic people search for · 100 ideas by format (H3 : how-to, lists, comparisons, case studies, templates, opinion) · 7 ways to find your own ideas · Validate an idea before writing (checklist) · Turn one idea into 5 pieces of content · FAQ
- **Outils :** `/tools/content-generator` (méta descriptions et posts de promotion), `/tools/schema-generator`
- **Couverture :** une guirlande d'ampoules en verre tendue au-dessus de l'établi, une seule allumée. Accent orange.

### 19. Headlines
- **Title :** Catchy Headline Formulas That Work (With 60 Examples)
- **Slug :** `catchy-headline-formulas`
- **Mot-clé :** headline generator · 480 · L 23
- **Secondaires :** catchy title generator (210, L 8), creative title generator (320, L 16), title generator
- **Type :** liste + guide
- **H2 :** Why the headline decides your click-through rate · 12 headline formulas (H3 par formule, 5 exemples chacune) · Headline length for Google, social and email (tableau) · Power words vs clickbait · How to test two headlines · FAQ
- **Outils :** `/tools/content-generator` (product titles, meta descriptions), `/tools/email-subject-tester`
- **Couverture :** une une de journal pliée dont le bloc de titre est vide, entouré de petites étincelles en papier. Accent vert.

### 20. AI product descriptions
- **Title :** How to Write Product Descriptions with AI (Examples Included)
- **Slug :** `ai-product-descriptions`
- **Mot-clé :** ai product description generator · 170 · L 16
- **Secondaires :** ai descriptions (590, L 15), product description generator, ai copywriter tool (260, L 5)
- **Type :** guide pratique
- **H2 :** What a product description must do · The structure of a product description that sells · Step-by-step with AI (`<ol>`) · 3 before-and-after examples · SEO for product pages: titles, meta descriptions, schema · Product photos: clean backgrounds · FAQ
- **Outils :** `/tools/content-generator` (product title, product description, meta description), `/tools/background-remover`, `/tools/schema-generator`
- **Couverture :** une boîte de produit sur une étagère, avec une étiquette cartonnée attachée par une ficelle sur laquelle un stylo est posé. Accent violet.

### 21. Free AI tools for content creation
- **Title :** Free AI Tools for Content Creation: Text, Images, Audio
- **Slug :** `free-ai-tools-content-creation`
- **Mot-clé :** free ai tools for content creation · 170 · L 8
- **Secondaires :** free ai writing tools (590, L 15), free tools (4 400, L 1), ai content (1 600, L 30)
- **Type :** sélection d'outils (Sugesto et tiers, sans faux test)
- **H2 :** What "free" really means (essais, crédits, limites) · Free AI tools by task (tableau : text, images, audio, translation) · Writing · Images · Audio and voice · A free content workflow from idea to post · FAQ
- **Outils :** `/tools/image-upscaler`, `/tools/background-remover`, `/tools/text-to-speech`, `/tools/voice-to-text`, `/tools/translator`
- **Couverture :** un plateau d'échantillons ouvert avec de petits outils miniatures rangés dans des cases : micro, cadre photo, feuille, baguette. Accent vert.

### 14. Keyword analysis (SEO)
- **Title :** Keyword Analysis for SEO: A Beginner's Step-by-Step Guide
- **Slug :** `keyword-analysis-seo`
- **Mot-clé :** keyword analysis for seo · 8 100 · L 14
- **Secondaires :** keyword analysis (590, L 21), seo keywords research (720, L 21), find keywords for seo (720)
- **Type :** guide pratique
- **H2 :** What keyword analysis means · The 4 metrics that matter (tableau : volume, difficulty, intent, CPC) · Search intent: the metric most people skip · Step-by-step analysis (`<ol>`) · From keyword list to content plan · FAQ
- **Outils :** `/tools/schema-generator`, `/tools/sitemap-validator`
- **Couverture :** une loupe posée sur une pile de fiches cartonnées, trois fiches surlignées dépassant de la pile. Accent orange.

---

## Vague 3 (gros volume, vérifier la SERP d'abord)

### 2. Best AI writing tools
- **Title :** The Best AI Writing Tools in 2027: Free and Paid Options Compared
- **Slug :** `best-ai-writing-tools`
- **Mot-clé :** ai writing tools · 40 500 · M 35
- **Secondaires :** ai writer (27 100, M 35), free ai writer (2 400, M 36), ai writer generator, quillbot ai (22 200, L 32)
- **Type :** sélection d'outils — **aucun faux test**, prix vérifiés et datés, Sugesto présenté comme notre outil
- **H2 :** How we selected these tools · Comparison table (prix, offre gratuite, usage principal) · The tools (H3 par outil) · Best choice by use case · Free vs paid: what you actually get · FAQ
- **Outils :** `/tools/content-generator`
- **Couverture :** un panneau perforé d'atelier avec une dizaine d'outils d'écriture différents accrochés en grille : stylo, plume, touche de clavier, crayon. Accent violet.

### 3. Keyword research for a blog
- **Title :** How to Do Keyword Research for a Blog (Free Method)
- **Slug :** `keyword-research-for-blog`
- **Mot-clé :** research keywords · 165 000 · L 4
- **Secondaires :** keyword research for blog (140, L 28), seo research (320), free seo keyword search (390)
- **Type :** guide pratique
- **H2 :** What keyword research is for a blog · Start from your readers, not tools · Step-by-step free method (`<ol>`) · Long-tail keywords: why small blogs should start there · Organize keywords into topic clusters (tableau) · FAQ
- **Outils :** `/tools/sitemap-finder`, `/tools/schema-generator`
- **Couverture :** un bac à fiches en bois, des fiches reliées entre elles par des fils formant de petits groupes. Accent vert.
- **Note :** « research keywords » a un gros volume mais une intention large. Distinct de l'article 14 : celui-ci cible les blogueurs, le 14 l'analyse des métriques.

### 4. Google Keyword Planner
- **Title :** How to Use Google Keyword Planner for SEO (Free Guide)
- **Slug :** `google-keyword-planner-seo`
- **Mot-clé :** google keyword planner for seo · 3 600 · L 13
- **Secondaires :** google keyword planner (49 500, L 32), google keyword planner free (720, L 27), seo keyword planner (210)
- **Type :** guide pratique (captures d'écran réelles uniquement)
- **H2 :** What Google Keyword Planner is · Can you use it for free? · Step-by-step setup and search (`<ol>`) · Reading the data: ranges, competition, bids (tableau) · Why "competition" isn't SEO difficulty · Limits and free alternatives · FAQ
- **Outils :** aucun outil direct ; lien vers `/tools` et `/tools/schema-generator`
- **Couverture :** un agenda ouvert dont les pages se plient en colonnes de diagramme qui montent. Accent orange.

### 10. SEO content writing
- **Title :** SEO Content Writing: How to Write Articles That Rank and Get Cited by AI
- **Slug :** `seo-content-writing`
- **Mot-clé :** seo content writing · 1 000 · L 15
- **Secondaires :** seo writing (1 000, L 21), seo copywriting (880, L 10), seo blog writing (140), seo article writing (140)
- **Type :** guide pratique
- **H2 :** What SEO content writing is in the AI-search era · Search intent first · Structure that ranks and gets cited (gabarit de ce skill) · On-page checklist (tableau) · Structured data: Article and FAQ schema · E-E-A-T without fake claims · FAQ
- **Outils :** `/tools/schema-generator`, `/tools/content-generator` (meta descriptions), `/tools/sitemap-validator`
- **Couverture :** une machine à écrire dont la feuille sort sous forme d'une liste de résultats abstraite, faite de barres. Accent violet.

### 9. AI tools for marketing
- **Title :** AI Tools for Marketing: A Practical List for Small Businesses
- **Slug :** `ai-tools-for-marketing`
- **Mot-clé :** ai tools for marketing · 2 900 · L 33
- **Secondaires :** marketing email tools (3 600, M 36), ai copy (3 600, L 33), ai content (1 600)
- **Type :** sélection d'outils par tâche
- **H2 :** Where AI helps a small marketing team · AI tools by task (tableau) · Content and copy · Email · Visuals · SEO · A weekly AI marketing routine · Costs and limits · FAQ
- **Outils :** `/tools/content-generator`, `/tools/email-subject-tester`, `/tools/background-remover`, `/tools/schema-generator`
- **Couverture :** une caisse à outils ouverte contenant un mégaphone, une enveloppe, un petit graphique et une étincelle. Accent orange.

### 18. AI copywriting
- **Title :** AI Copywriting: How to Get Copy That Doesn't Sound Like AI
- **Slug :** `ai-copywriting`
- **Mot-clé :** ai copywriting · 480 · L 18
- **Secondaires :** ai copywriting tools (260, L 5), copy ai (3 600, L 33), ai copywriter tool (260)
- **Type :** guide pratique
- **H2 :** What AI copywriting is good for · Why AI copy sounds generic · A briefing template for better output (`<blockquote>`) · Frameworks: AIDA, PAS, BAB with AI (tableau) · Editing AI copy: a 7-point checklist · FAQ
- **Outils :** `/tools/content-generator`
- **Couverture :** une plume de stylo dont la pointe se prolonge en fines lignes de circuit gravées. Accent vert.

---

## Optionnels (faible lien avec le produit)

### 7. Hashtags
- **Title :** How to Find the Best Hashtags for Instagram
- **Slug :** `instagram-hashtags-guide`
- **Mot-clé :** hashtag generator · 2 400 · L 9 (+ instagram hashtag generator 880, L 2)
- **Limite :** Sugesto n'a pas de générateur de hashtags. Faire un guide de méthode, avec un lien vers `/tools/content-generator` (posts Instagram) seulement.
- **Couverture :** un grand dièse construit en cubes de bois, une main en train de poser le dernier cube. Accent violet.

### 8. YouTube titles
- **Title :** How to Write YouTube Titles That Get Clicks
- **Slug :** `youtube-title-ideas`
- **Mot-clé :** youtube title generator · 1 300 · L 31
- **Limite :** pas d'outil de titres YouTube. Lien vers `/tools/voice-to-text` et `/tools/text-to-speech`.
- **Couverture :** un cadre de vignette vidéo vide avec un triangle de lecture, une bande de papier glissée dedans comme une pièce de puzzle. Accent orange.

### 22. Wedding hashtags
- **Title :** Wedding Hashtag Ideas: 120 Examples (Including Last Names)
- **Slug :** `wedding-hashtag-ideas`
- **Mot-clé :** wedding hashtag generator · 4 400 · L 30 (+ wedding hashtag ideas 480, L 15)
- **Limite :** aucun outil lié, public hors cible. À faire seulement pour le trafic ; lien vers `/tools/qr-generator` (QR code de l'album photo du mariage).
- **Couverture :** deux alliances entrelacées posées de façon à dessiner un dièse. Accent vert.

---

## Publier un article (sans CMS)

Le blog lit des fichiers Markdown au build (Wagtail n'est plus utilisé, décision du 12/12/2026).

1. `/blog-sugesto <mot-clé>` écrit `website/content/blog/<slug>.md` en brouillon (`draft: true`).
2. Relire l'article et sa couverture (créée automatiquement dans `website/public/covers/<slug>.webp`).
3. Passer `draft: false`, puis lancer `deploy-frontends-serv00.sh` : le build crée la page,
   l'ajoute au sitemap et envoie les URL à IndexNow (Bing).

La page génère seule les données `BlogPosting`, `BreadcrumbList` et `FAQPage` à partir de l'en-tête.
Modèle : `website/content/blog/_template.md`.

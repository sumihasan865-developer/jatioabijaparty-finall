import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

interface NewsItem {
  headline: string;
  summary: string;
  sourceName: string;
  publishedTime: string;
  url: string;
}

interface NewsSource {
  title: string;
  url: string;
  domain: string;
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTagValue(xmlBlock: string, tagName: string): string {
  const escaped = tagName.replace(':', '\\:');
  const regex = new RegExp(`<${escaped}(?:\\s+[^>]*)?>([\\s\\S]*?)<\\/${escaped}>`, 'i');
  const match = xmlBlock.match(regex);
  return match ? decodeHtmlEntities(match[1]) : '';
}

function extractDirectUrl(rawLink: string): string {
  const clean = decodeHtmlEntities(rawLink);
  try {
    const parsed = new URL(clean);
    if (parsed.hostname.includes('bing.com')) {
      const target = parsed.searchParams.get('url');
      if (target) {
        return target;
      }
    }
  } catch {
    // Keep original link if not a standard URL
  }
  return clean;
}

function formatPubDate(rawDate: string, lang: 'bn' | 'en'): string {
  if (!rawDate) return '';
  const d = new Date(rawDate);
  if (Number.isNaN(d.getTime())) return rawDate;
  try {
    return d.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return d.toISOString().slice(0, 10);
  }
}

function parseRssFeed(
  xml: string,
  defaultSource: string,
  lang: 'bn' | 'en'
): NewsItem[] {
  const items: NewsItem[] = [];
  const itemMatches = xml.match(/<item\b[\s\S]*?<\/item>/gi) ?? [];

  for (const block of itemMatches) {
    const headline = extractTagValue(block, 'title');
    if (!headline) continue;

    const rawLink = extractTagValue(block, 'link');
    const url = extractDirectUrl(rawLink);
    const description = extractTagValue(block, 'description');
    const sourceTag = extractTagValue(block, 'News:Source');
    const pubDate = extractTagValue(block, 'pubDate');

    items.push({
      headline,
      summary: description || headline,
      sourceName: sourceTag || defaultSource,
      publishedTime: formatPubDate(pubDate, lang),
      url,
    });
  }

  return items;
}

async function fetchRssSafe(
  feedUrl: string,
  defaultSource: string,
  lang: 'bn' | 'en'
): Promise<NewsItem[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);
  try {
    const res = await fetch(feedUrl, {
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        Accept: 'application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8',
      },
    });
    if (!res.ok) return [];
    const xml = await res.text();
    if (!xml.includes('<item')) return [];
    return parseRssFeed(xml, defaultSource, lang);
  } catch {
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

function matchesQuery(item: NewsItem, tokens: string[]): boolean {
  if (tokens.length === 0) return true;
  const haystack = `${item.headline} ${item.summary} ${item.sourceName}`.toLowerCase();
  return tokens.some((tok) => haystack.includes(tok));
}

function buildBingQuery(rawQuery: string): string {
  const lower = rawQuery.toLowerCase();
  const hasBangladesh =
    lower.includes('bangladesh') ||
    lower.includes('dhaka') ||
    rawQuery.includes('বাংলাদেশ') ||
    rawQuery.includes('ঢাকা');

  const isGenericTop =
    rawQuery.includes('প্রধান খবর') ||
    rawQuery.includes('সকল খবর') ||
    lower.includes('top news') ||
    lower.includes('all news');

  if (isGenericTop) {
    return 'Bangladesh latest news';
  }
  return hasBangladesh ? rawQuery : `Bangladesh ${rawQuery}`;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.post('/api/bangladesh-news', async (req: Request, res: Response) => {
    const rawQuery = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    const lang: 'bn' | 'en' = req.body?.lang === 'en' ? 'en' : 'bn';

    if (!rawQuery || rawQuery.length > 200) {
      res.status(400).json({
        error:
          lang === 'bn'
            ? 'অনুগ্রহ করে ১ থেকে ২০০ অক্ষরের মধ্যে একটি বৈধ সংবাদ বিষয় লিখুন।'
            : 'Please enter a valid search query between 1 and 200 characters.',
      });
      return;
    }

    try {
      const bingQuery = buildBingQuery(rawQuery);
      const bingUrl = `https://www.bing.com/news/search?q=${encodeURIComponent(
        bingQuery
      )}&format=rss`;

      const [bingItems, prothomAloItems, bbcBanglaItems, dailyStarItems] =
        await Promise.all([
          fetchRssSafe(bingUrl, 'Bangladesh News', lang),
          fetchRssSafe('https://www.prothomalo.com/stories.rss', 'প্রথম আলো', lang),
          fetchRssSafe('https://feeds.bbci.co.uk/bengali/rss.xml', 'BBC News বাংলা', lang),
          fetchRssSafe('https://www.thedailystar.net/rss.xml', 'The Daily Star', lang),
        ]);

      const stopWords = new Set([
        'আজকের',
        'বাংলাদেশ',
        'বাংলাদেশের',
        'খবর',
        'সকল',
        'প্রধান',
        'সংবাদ',
        'এবং',
        'ও',
        'bangladesh',
        'news',
        'today',
        'latest',
        'top',
        'all',
        'and',
      ]);

      const tokens = rawQuery
        .toLowerCase()
        .split(/[\s,।?!]+/)
        .map((t: string) => t.trim())
        .filter((t: string) => t.length >= 2 && !stopWords.has(t));

      const banglaFeeds = [...prothomAloItems, ...bbcBanglaItems];
      const matchedBangla =
        tokens.length > 0
          ? banglaFeeds.filter((item) => matchesQuery(item, tokens))
          : banglaFeeds;

      const matchedEnglish =
        tokens.length > 0
          ? dailyStarItems.filter((item) => matchesQuery(item, tokens))
          : dailyStarItems;

      // Prioritize Bengali publishers when lang==='bn', combined with live Bing News search hits
      const orderedPool =
        lang === 'bn'
          ? [...matchedBangla, ...bingItems, ...matchedEnglish]
          : [...bingItems, ...matchedEnglish, ...matchedBangla];

      // If strict keyword match on local feeds was narrow and Bing returned few items, append top latest Bangladesh headlines
      const combinedPool =
        orderedPool.length >= 4
          ? orderedPool
          : [...orderedPool, ...prothomAloItems.slice(0, 4), ...bbcBanglaItems.slice(0, 3), ...dailyStarItems.slice(0, 3)];

      const dedupedItems: NewsItem[] = [];
      const seenTitles = new Set<string>();
      for (const item of combinedPool) {
        const key = item.headline.toLowerCase().slice(0, 60);
        if (!seenTitles.has(key)) {
          seenTitles.add(key);
          dedupedItems.push(item);
        }
        if (dedupedItems.length >= 8) break;
      }

      if (dedupedItems.length === 0) {
        res.status(502).json({
          error:
            lang === 'bn'
              ? 'এই মুহূর্তে বাংলাদেশের সংবাদ ফিড থেকে তথ্য পাওয়া যাচ্ছে না। অনুগ্রহ করে একটু পরে আবার চেষ্টা করুন।'
              : 'Unable to reach Bangladesh news feeds right now. Please try again shortly.',
        });
        return;
      }

      const sources: NewsSource[] = [];
      const seenDomains = new Set<string>();
      for (const item of dedupedItems) {
        if (!item.url) continue;
        let domain = item.sourceName;
        try {
          domain = new URL(item.url).hostname.replace(/^www\./, '');
        } catch {
          domain = item.sourceName;
        }
        if (!seenDomains.has(item.url)) {
          seenDomains.add(item.url);
          sources.push({
            title: `${item.sourceName} — ${item.headline}`,
            url: item.url,
            domain,
          });
        }
      }

      res.json({
        query: rawQuery,
        items: dedupedItems,
        rawText: '',
        sources: sources.slice(0, 6),
        fetchedAt: new Date().toISOString(),
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      console.error('Bangladesh news aggregator error:', msg);
      res.status(502).json({
        error:
          lang === 'bn'
            ? 'বাংলাদেশ সংবাদ অনুসন্ধানে সাময়িক ত্রুটি হয়েছে। অনুগ্রহ করে পুনরায় চেষ্টা করুন।'
            : 'Unable to retrieve Bangladesh news right now. Please try again.',
      });
    }
  });

  function normalizeBdPhone(raw: string): { e164: string; bdLocal: string; waNumber: string } {
    const digits = raw.replace(/\D/g, '');
    if (digits.startsWith('880')) {
      return { e164: `+${digits}`, bdLocal: digits, waNumber: digits };
    }
    if (digits.startsWith('01') && digits.length === 11) {
      return { e164: `+88${digits}`, bdLocal: `88${digits}`, waNumber: `88${digits}` };
    }
    return { e164: `+8801717792300`, bdLocal: '8801717792300', waNumber: '8801717792300' };
  }

  app.post('/api/memberships', async (req: Request, res: Response) => {
    const lang: 'bn' | 'en' = req.body?.lang === 'en' ? 'en' : 'bn';
    const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim() : '';
    const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
    const district = typeof req.body?.district === 'string' ? req.body.district.trim() : 'Dhaka';
    const roleLabel = typeof req.body?.roleLabel === 'string' ? req.body.roleLabel.trim() : 'Citizen Member';
    const districtLabel =
      typeof req.body?.districtLabel === 'string' ? req.body.districtLabel.trim() : district;
    const selectedIssues = Array.isArray(req.body?.selectedIssues)
      ? req.body.selectedIssues.filter((x: unknown): x is string => typeof x === 'string').slice(0, 8)
      : [];

    if (!fullName || fullName.length > 120) {
      res.status(400).json({
        error:
          lang === 'bn'
            ? 'অনুগ্রহ করে আপনার পূর্ণ নাম লিখুন।'
            : 'Please enter your full legal name.',
      });
      return;
    }

    if (phone.length < 7 || phone.length > 25) {
      res.status(400).json({
        error:
          lang === 'bn'
            ? 'একটি সক্রিয় মোবাইল নম্বর প্রদান করুন।'
            : 'Please provide a valid mobile number.',
      });
      return;
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({
        error:
          lang === 'bn'
            ? 'অনুগ্রহ করে সঠিক ইমেইল ঠিকানা লিখুন।'
            : 'Please provide a valid email address.',
      });
      return;
    }

    const memberId = `ABZ-2026-${district.slice(0, 3).toUpperCase()}-${Math.floor(
      10000 + Math.random() * 89999
    )}`;

    const record = {
      memberId,
      fullName,
      phone,
      email,
      district,
      districtLabel,
      roleLabel,
      selectedIssues,
      createdAt: new Date().toISOString(),
    };

    try {
      const dataDir = path.resolve(__dirname, 'data');
      const ledgerFile = path.join(dataDir, 'memberships.json');
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      let existing: unknown[] = [];
      if (fs.existsSync(ledgerFile)) {
        try {
          const parsed = JSON.parse(fs.readFileSync(ledgerFile, 'utf8'));
          if (Array.isArray(parsed)) existing = parsed;
        } catch {
          existing = [];
        }
      }
      existing.push(record);
      fs.writeFileSync(ledgerFile, JSON.stringify(existing, null, 2), 'utf8');
    } catch (storageErr: unknown) {
      console.error('Membership ledger write warning:', storageErr);
    }

    const adminPhoneRaw = process.env.ADMIN_ALERT_PHONE?.trim() || '01717792300';
    const targetPhone = normalizeBdPhone(adminPhoneRaw);
    const confirmationText = `আবিজা পার্টি নতুন সদস্য নিবন্ধন!\nনাম: ${fullName}\nমোবাইল: ${phone}\nজেলা: ${districtLabel}\nশাখা: ${roleLabel}\nসদস্য আইডি: ${memberId}`;

    res.status(201).json({
      memberId,
      adminPhoneDisplay: '01717792300',
      confirmationText,
      smsNotifyUrl: `sms:${targetPhone.e164}?body=${encodeURIComponent(confirmationText)}`,
    });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Abiza Party server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

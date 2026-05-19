/**
 * Seed 20 news + 20 articles (EN) into Sanity with cover images and body copy.
 *
 * Usage:
 *   SANITY_API_WRITE_TOKEN=... npm run seed:posts
 *   (falls back to SANITY_API_PREVIEW_TOKEN from .env)
 */
import { createClient } from '@sanity/client';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ARTICLE_POSTS, COVER_IMAGES, NEWS_POSTS } from './blog-posts-catalog.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

function loadEnvFile(path) {
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf('=');
    if (i === -1) continue;
    const key = t.slice(0, i);
    const val = t.slice(i + 1);
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnvFile(join(root, '.env'));

const projectId = process.env.PUBLIC_SANITY_PROJECT_ID || process.env.SANITY_STUDIO_PROJECT_ID;
const dataset = process.env.PUBLIC_SANITY_DATASET || 'production';
const token =
  process.env.SANITY_API_WRITE_TOKEN ||
  process.env.SANITY_API_PREVIEW_TOKEN ||
  process.env.SANITY_API_READ_TOKEN;

if (!projectId || !token) {
  console.error('Set PUBLIC_SANITY_PROJECT_ID and SANITY_API_WRITE_TOKEN (or preview token)');
  process.exit(1);
}

const client = createClient({ projectId, dataset, apiVersion: '2024-01-01', token, useCdn: false });

const AUTHOR_ID = 'author-dcx-team';
const CATEGORY_NEWS_ID = 'category-news';
const CATEGORY_ARTICLES_ID = 'category-articles';

function block(text, style = 'normal', key) {
  return {
    _type: 'block',
    _key: key,
    style,
    markDefs: [],
    children: [{ _type: 'span', _key: `${key}-s`, text, marks: [] }],
  };
}

function buildNewsBody(item) {
  const k = item.slug.slice(0, 8);
  return [
    block(
      `${item.title} marks another step in DCX System’s mission to connect customer data, AI intelligence, CRM, and automation in one growth infrastructure.`,
      'normal',
      `${k}-0`,
    ),
    block('What this means for customers', 'h2', `${k}-h1`),
    block(
      'Enterprise teams can move faster from insight to action—without stitching together disconnected tools or rebuilding integrations for every campaign.',
      'normal',
      `${k}-1`,
    ),
    block(
      'The release is available to existing DCX customers on current platform tiers, with guided rollout support from our customer data engineering team.',
      'normal',
      `${k}-2`,
    ),
    block('Looking ahead', 'h2', `${k}-h2`),
    block(
      'DCX will continue investing in AI-ready data models, transparent automation, and regional deployment options across Southeast Asia.',
      'normal',
      `${k}-3`,
    ),
  ];
}

function buildArticleBody(item) {
  const k = item.slug.slice(0, 8);
  return [
    block(
      'Growth leaders are under pressure to personalize experiences, automate intelligently, and prove ROI—all while data sprawls across CRM, commerce, and service systems.',
      'normal',
      `${k}-0`,
    ),
    block('The core challenge', 'h2', `${k}-h1`),
    block(
      'Most teams do not lack data. They lack a connected model that makes data trustworthy, timely, and actionable for both humans and AI.',
      'normal',
      `${k}-1`,
    ),
    block('A practical framework', 'h2', `${k}-h2`),
    block(
      'Start with identity and consent, define quality SLAs, unify high-value attributes in a CDP, then activate through CRM and automation with clear governance.',
      'normal',
      `${k}-2`,
    ),
    block('How DCX System helps', 'h2', `${k}-h3`),
    block(
      'DCX combines CDP, AI intelligence, CRM, and automation layers so teams can design segments, predictions, and journeys on one profile—not ten exports.',
      'normal',
      `${k}-3`,
    ),
    block('Next steps', 'h2', `${k}-h4`),
    block(
      'Book a consultation to assess your current stack, identify quick wins, and plan an AI-ready customer data foundation tailored to your industry.',
      'normal',
      `${k}-4`,
    ),
  ];
}

const imageCache = new Map();

async function uploadCover(index) {
  if (imageCache.has(index)) return imageCache.get(index);

  const pick = COVER_IMAGES[index % COVER_IMAGES.length];
  let url = pick.url;
  let alt = pick.alt;
  let res = await fetch(url);
  if (!res.ok) {
    const fallback = COVER_IMAGES[0];
    url = fallback.url;
    alt = fallback.alt;
    res = await fetch(url);
    if (!res.ok) throw new Error(`Image fetch failed ${pick.url}: ${res.status}`);
  }

  const buffer = Buffer.from(await res.arrayBuffer());
  const asset = await client.assets.upload('image', buffer, {
    filename: `dcx-cover-${index}.jpg`,
  });

  const ref = {
    _type: 'image',
    alt,
    asset: { _type: 'reference', _ref: asset._id },
  };
  imageCache.set(index, ref);
  return ref;
}

function publishedAtForIndex(i, total) {
  const daysAgo = i * 3 + 1;
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - daysAgo);
  d.setUTCHours(9, 0, 0, 0);
  return d.toISOString();
}

async function ensureFoundation() {
  await client.createOrReplace({
    _id: AUTHOR_ID,
    _type: 'author',
    name: 'DCX Team',
    slug: { _type: 'slug', current: 'dcx-team' },
    role: 'Customer Data & Growth',
    locale: 'en',
  });

  await client.createOrReplace({
    _id: CATEGORY_NEWS_ID,
    _type: 'category',
    title: { en: 'News', th: 'ข่าว' },
    slug: { _type: 'slug', current: 'news' },
    kind: 'news',
    description: {
      en: 'Company updates and announcements',
      th: 'ข่าวและประกาศจาก DCX',
    },
  });

  await client.createOrReplace({
    _id: CATEGORY_ARTICLES_ID,
    _type: 'category',
    title: { en: 'Articles', th: 'บทความ' },
    slug: { _type: 'slug', current: 'articles' },
    kind: 'articles',
    description: {
      en: 'In-depth guides and practical thinking',
      th: 'บทความเชิงลึกและแนวทางปฏิบัติ',
    },
  });

  const existingNewsCat = await client.fetch('*[_type=="category" && kind=="news" && _id != $id][0]._id', {
    id: CATEGORY_NEWS_ID,
  });
  if (existingNewsCat) {
    const posts = await client.fetch('*[_type=="blogPost" && references($ref)]{ _id }', {
      ref: existingNewsCat,
    });
    for (const p of posts) {
      await client.patch(p._id).set({ category: { _type: 'reference', _ref: CATEGORY_NEWS_ID } }).commit();
    }
    await client.delete(existingNewsCat);
  }
}

async function seedPosts(items, kind, categoryRef) {
  let i = 0;
  for (const item of items) {
    const id = `blogPost-en-${kind}-${String(i + 1).padStart(2, '0')}`;
    const mainImage = await uploadCover(item.image);
    const body = kind === 'news' ? buildNewsBody(item) : buildArticleBody(item);

    await client.createOrReplace({
      _id: id,
      _type: 'blogPost',
      title: item.title,
      slug: { _type: 'slug', current: item.slug },
      locale: 'en',
      excerpt: item.excerpt,
      publishedAt: publishedAtForIndex(i, items.length),
      category: { _type: 'reference', _ref: categoryRef },
      author: { _type: 'reference', _ref: AUTHOR_ID },
      mainImage,
      body,
      seo: {
        metaTitle: item.title,
        metaDescription: item.excerpt,
      },
      openGraph: {
        ogTitle: item.title,
        ogDescription: item.excerpt,
        ogType: 'article',
      },
    });

    console.log(`✓ ${kind} ${i + 1}/${items.length}: ${item.slug}`);
    i += 1;
    await new Promise((r) => setTimeout(r, 120));
  }
}

console.log('Uploading cover images & seeding posts…\n');
await ensureFoundation();
await seedPosts(NEWS_POSTS, 'news', CATEGORY_NEWS_ID);
await seedPosts(ARTICLE_POSTS, 'articles', CATEGORY_ARTICLES_ID);
console.log('\nDone — 40 posts (20 news + 20 articles). Publish is automatic (no drafts).');
console.log('View: /insights/news and /insights/articles');
console.log('\n⚠ Restart `npm run dev` (or run `npm run build`) so Astro picks up new post URLs.');

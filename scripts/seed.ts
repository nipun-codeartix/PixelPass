import { config } from "dotenv";
config({ path: ".env.local" });

import { migrate, query } from "../lib/db";
import { createProduct } from "../lib/products";
import { createAdminUser, getAdminByEmail, hashPassword } from "../lib/auth";

const DEFAULT_ADMIN = {
  email: "admin@pixelpass.test",
  name: "PixelPASS Admin",
  password: "pixelpass123",
};

const PRODUCTS = [
  {
    slug: "ascend-portfolio-kit",
    title: "Ascend — Portfolio Kit",
    tagline: "A refined Figma portfolio for studios and freelance designers.",
    description: `Ascend is a premium portfolio system built in Figma, with paired Framer and Webflow exports. Every page is engineered for typographic restraint, generous whitespace, and crisp imagery.

Includes 28 layouts, a flexible component library, three colorways and two display fonts pre-licensed for personal use. Drop in your case studies and ship a site that earns trust on first view.`,
    price_cents: 8900,
    category: "Templates",
    image_url:
      "https://images.unsplash.com/photo-1517433456452-f9633a875f6f?auto=format&fit=crop&w=1400&q=80",
    file_url: "/downloads/ascend-portfolio-kit.zip",
    featured: 1,
    status: "published" as const,
  },
  {
    slug: "studio-os-notion",
    title: "Studio OS for Notion",
    tagline: "Run a creative studio without the chaos.",
    description: `Studio OS is the operating system used internally by working design studios. Project pipelines, retainer tracking, client onboarding flows, and a beautifully designed dashboard built natively in Notion.

Comes with onboarding video, automation recipes for n8n + Make, and a quarterly review template that founders actually use.`,
    price_cents: 4900,
    category: "Templates",
    image_url:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1400&q=80",
    file_url: "/downloads/studio-os-notion.zip",
    featured: 1,
    status: "published" as const,
  },
  {
    slug: "north-display-typeface",
    title: "North — Display Typeface",
    tagline: "A high-contrast display serif with editorial soul.",
    description: `North is a tightly drawn display serif designed for editorial covers, identity systems, and quiet luxury brands. Six weights, full Latin Extended coverage, and a small caps companion.

Trial weights included. Includes desktop, web, and app licenses for one studio of up to ten people.`,
    price_cents: 12900,
    category: "Fonts",
    image_url:
      "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?auto=format&fit=crop&w=1400&q=80",
    file_url: "/downloads/north-typeface.zip",
    featured: 1,
    status: "published" as const,
  },
  {
    slug: "lumen-lightroom-presets",
    title: "Lumen — Lightroom Presets",
    tagline: "Cinematic, low-saturation tones for editorial photographers.",
    description: `Lumen is a 24-preset collection inspired by analog film stock and modern fashion editorials. Designed for use across raw and JPEG, with paired mobile DNG profiles.

Includes a written shooting guide and a video walkthrough for retouching skin tones.`,
    price_cents: 3900,
    category: "Presets",
    image_url:
      "https://images.unsplash.com/photo-1542038784456-1ea8e935640e?auto=format&fit=crop&w=1400&q=80",
    file_url: "/downloads/lumen-presets.zip",
    featured: 0,
    status: "published" as const,
  },
  {
    slug: "founders-handbook-ebook",
    title: "Founder's Handbook",
    tagline: "How to start, sell, and scale a high-trust creative business.",
    description: `Founder's Handbook is a 220-page ebook from a working creative founder, covering positioning, pricing, retainers, hiring your first three people, and the spreadsheets that actually run a profitable studio.

Comes as PDF + EPUB, plus a private link to live updates.`,
    price_cents: 2900,
    category: "Ebooks",
    image_url:
      "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=1400&q=80",
    file_url: "/downloads/founders-handbook.zip",
    featured: 0,
    status: "published" as const,
  },
  {
    slug: "atlas-ui-system",
    title: "Atlas UI System",
    tagline: "A production-ready React + Tailwind component library.",
    description: `Atlas is a fully typed, opinionated UI kit built on top of Tailwind and Radix. Buttons, forms, navigation, modals, tables, charts — every primitive your dashboard needs, themed and accessible by default.

Ships as an npm package with full source, plus a Figma library kept in sync with the code.`,
    price_cents: 14900,
    category: "Templates",
    image_url:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1400&q=80",
    file_url: "/downloads/atlas-ui-system.zip",
    featured: 1,
    status: "published" as const,
  },
  {
    slug: "midnight-icon-pack",
    title: "Midnight — 600 Icon Pack",
    tagline: "A meticulous, hand-drawn icon library for premium products.",
    description: `Midnight is a complete icon system in two weights and three corner radii, hand-drawn on a 24px grid. SVG, Figma, React, and SwiftUI exports.

Lifetime updates and a quarterly addition of 30 new icons based on community votes.`,
    price_cents: 6900,
    category: "Icons",
    image_url:
      "https://images.unsplash.com/photo-1561070791-2526d30994b8?auto=format&fit=crop&w=1400&q=80",
    file_url: "/downloads/midnight-icons.zip",
    featured: 0,
    status: "published" as const,
  },
  {
    slug: "harbor-keynote-deck",
    title: "Harbor — Keynote Pitch Deck",
    tagline: "An investor-grade pitch template for ambitious founders.",
    description: `Harbor is a 42-slide pitch deck refined across hundreds of seed and series A pitches. Sleek typography, balanced data layouts, and a plug-and-play financial model template.

Comes in Keynote, PowerPoint, Google Slides and Figma.`,
    price_cents: 7900,
    category: "Templates",
    image_url:
      "https://images.unsplash.com/photo-1497032628192-86f99bcd76bc?auto=format&fit=crop&w=1400&q=80",
    file_url: "/downloads/harbor-deck.zip",
    featured: 0,
    status: "published" as const,
  },
];

async function seed() {
  console.log("Ensuring schema is up to date…");
  await migrate();

  console.log("Seeding database…");

  if (!(await getAdminByEmail(DEFAULT_ADMIN.email))) {
    const hash = await hashPassword(DEFAULT_ADMIN.password);
    await createAdminUser({
      email: DEFAULT_ADMIN.email,
      name: DEFAULT_ADMIN.name,
      passwordHash: hash,
    });
    console.log(`  ✓ Created admin ${DEFAULT_ADMIN.email} (password: ${DEFAULT_ADMIN.password})`);
  } else {
    console.log("  • Admin already exists");
  }

  const existing = await query<{ slug: string }>("SELECT slug FROM products");
  const existingSlugs = new Set(existing.rows.map((r) => r.slug));
  let created = 0;
  for (const p of PRODUCTS) {
    if (existingSlugs.has(p.slug)) continue;
    await createProduct({
      slug: p.slug,
      title: p.title,
      tagline: p.tagline,
      description: p.description,
      priceCents: p.price_cents,
      category: p.category,
      imageUrl: p.image_url,
      fileUrl: p.file_url,
      featured: Boolean(p.featured),
      status: p.status,
    });
    created += 1;
  }
  console.log(`  ✓ Created ${created} new products (skipped ${PRODUCTS.length - created} existing)`);
  console.log("Done.");
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});

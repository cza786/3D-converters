import React from 'react';
import Link from 'next/link';
import ToolCard, { CardData } from '../components/ToolCard';
import DeskWorkplaceIllustration from '../components/DeskWorkplaceIllustration';
import FormatComparison from '../components/FormatComparison';
import JsonLd from '../components/JsonLd';
import { GUIDE_ARTICLES } from '../lib/guidesData';
import { CONTACT_EMAIL, SITE_NAME, SITE_URL } from '../lib/siteConfig';
import { ArrowRight, CheckCircle2, ShieldCheck, BookOpen } from 'lucide-react';

export default function HomePage() {
  const websiteLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
    description:
      'Free client-side 3D file converter and WebGL model inspector for GLB, USDZ, OBJ, FBX, and STL.',
  };

  const organizationLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: SITE_URL,
    email: CONTACT_EMAIL,
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: CONTACT_EMAIL,
      url: `${SITE_URL}/contact`,
    },
  };

  const cards: CardData[] = [
    {
      id: 'glb-to-usdz',
      title: 'GLB to USDZ',
      subtitle: 'Convert glTF / GLB models into Apple AR Quick Look USDZ files.',
      badge: 'iOS AR',
      badgeType: 'green',
      href: '/glb-to-usdz',
    },
    {
      id: 'obj-to-glb',
      title: 'OBJ to GLB',
      subtitle: 'Turn Wavefront OBJ meshes into compact, GPU-ready binary GLB.',
      badge: 'Web-Ready',
      badgeType: 'blue',
      href: '/obj-to-glb',
    },
    {
      id: 'fbx-to-glb',
      title: 'FBX to GLB',
      subtitle: 'Convert binary or ASCII Autodesk FBX assets for Three.js and WebGL.',
      badge: 'Game & Studio',
      badgeType: 'slate',
      href: '/fbx-to-glb',
    },
    {
      id: 'stl-to-glb',
      title: 'STL to GLB',
      subtitle: 'Convert 3D printing & CAD STL meshes into PBR-shaded GLB.',
      badge: 'CAD & Print',
      badgeType: 'slate',
      href: '/stl-to-glb',
    },
    {
      id: '3d-viewer',
      title: '3D Model Viewer',
      subtitle: 'Inspect GLB, OBJ, FBX & STL polycounts, wireframes, and bounds.',
      badge: 'Inspector',
      badgeType: 'blue',
      href: '/3d-viewer',
    },
    {
      id: 'ar-previewer',
      title: 'AR Quick Look Guide',
      subtitle: 'Embed USDZ & GLB models for iOS Safari and Shopify storefronts.',
      badgeType: 'qr',
      href: '/guides/apple-ar-quick-look-shopify-usdz-guide',
    },
  ];

  return (
    <div className="w-full bg-[#f8fafc]">
      <JsonLd data={websiteLd} />
      <JsonLd data={organizationLd} />
      {/* 1. Deep Midnight Navy Hero Section */}
      <section className="relative overflow-hidden w-full bg-[#090f1d] bg-[radial-gradient(ellipse_at_top,_rgba(37,99,235,0.28),_transparent_55%),radial-gradient(ellipse_at_bottom_right,_rgba(16,185,129,0.16),_transparent_50%)] pt-16 pb-32 px-4 sm:px-6 lg:px-8 text-center text-white">
        <div className="relative max-w-4xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold text-emerald-300 shadow-sm">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>100% Client-Side · Files Never Leave Your Browser</span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white leading-[1.1]">
            All Your 3D &amp; AR File
            <br />
            <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-emerald-400 bg-clip-text text-transparent">
              Conversions In One Place
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Convert GLB to USDZ for Apple AR Quick Look, optimize Wavefront OBJ and Autodesk FBX models to binary GLB, and inspect meshes live in WebGL.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/obj-to-glb"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 px-6 py-3 text-sm font-bold text-white shadow-[0_8px_24px_rgba(37,99,235,0.35)] transition-all active:scale-95"
            >
              <span>Convert OBJ to GLB</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/3d-viewer"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/70 hover:bg-slate-800 px-6 py-3 text-sm font-semibold text-slate-200 transition-all"
            >
              <span>Open 3D Viewer</span>
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-2 text-xs text-slate-400 font-medium">
            <span>✓ Zero Server Uploads</span>
            <span>✓ Up to 150 MB Files</span>
            <span>✓ Free · No Sign-up Required</span>
          </div>
        </div>
      </section>

      {/* 2. Floating 6-Card Grid */}
      <section id="tools" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20 pb-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {cards.map((card) => (
            <ToolCard key={card.id} card={card} />
          ))}
        </div>

        <div className="mt-8 flex justify-center">
          <Link
            href="/guides"
            className="inline-flex items-center gap-2 rounded-full border border-gray-300 bg-white px-7 py-2.5 text-xs font-semibold text-gray-700 shadow-2xs hover:bg-gray-50 transition-all active:scale-95"
          >
            <span>Explore 3D & AR Guides</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* 3. Feature Section: Desk Workplace Illustration + How It Works */}
      <section
        id="how-it-works"
        className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10"
      >
        <div className="rounded-3xl border border-gray-200/80 bg-white p-8 sm:p-10 shadow-[0_2px_16px_rgba(15,23,42,0.04)] grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-5 flex justify-center">
            <DeskWorkplaceIllustration className="w-full max-w-sm" />
          </div>

          <div className="md:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-700">
              <span>How It Works</span>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 leading-snug">
              Optimize textures and inspect meshes for Apple AR Quick Look, Shopify, and WebGL without losing visual quality.
            </h2>

            <p className="text-sm text-gray-600 leading-relaxed">
              Every file is parsed locally using Three.js WebGL loaders. Inspect wireframe topology, verify triangle budgets, pick a target texture resolution, and download clean GLB or USDZ output in seconds.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2 text-xs">
              <div className="rounded-xl border border-gray-200 bg-white p-3 shadow-2xs">
                <span className="text-gray-400 font-semibold block text-[10px]">Step 1</span>
                <span className="font-bold text-gray-800">Drop GLB, OBJ, or FBX</span>
              </div>

              <ArrowRight className="h-4 w-4 text-gray-400 shrink-0" />

              <div className="rounded-xl border border-gray-200 bg-white p-3 shadow-2xs">
                <span className="text-gray-400 font-semibold block text-[10px]">Step 2</span>
                <span className="font-bold text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Inspect PBR & Normals
                </span>
              </div>

              <ArrowRight className="h-4 w-4 text-gray-400 shrink-0" />

              <div className="rounded-xl border border-gray-200 bg-white p-3 shadow-2xs">
                <span className="text-gray-400 font-semibold block text-[10px]">Step 3</span>
                <span className="font-bold text-gray-800">Export USDZ or GLB</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Format Comparison Table */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <FormatComparison />
      </div>

      {/* 5. Technical Guides Showcase (Editorial Value) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-gray-200">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 uppercase tracking-wider">
              <BookOpen className="h-3.5 w-3.5" />
              Knowledge Base
            </span>
            <h2 className="text-2xl font-extrabold text-gray-900 mt-1">
              3D Conversion & AR Guides
            </h2>
          </div>
          <Link
            href="/guides"
            className="text-xs font-bold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
          >
            View all guides <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {GUIDE_ARTICLES.slice(0, 4).map((article) => (
            <Link
              key={article.slug}
              href={`/guides/${article.slug}`}
              className="group rounded-2xl border border-gray-200 bg-white p-6 shadow-2xs hover:border-blue-300 hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-[11px] font-semibold text-gray-400 mb-2">
                  <span className="text-blue-600">{article.category}</span>
                  <span>{article.readTime}</span>
                </div>
                <h3 className="text-base font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                  {article.title}
                </h3>
                <p className="mt-2 text-xs text-gray-600 leading-relaxed">
                  {article.description}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-blue-600">
                Read guide <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

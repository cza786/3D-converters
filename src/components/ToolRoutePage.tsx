import React from 'react';
import type { Metadata } from 'next';
import { SITE_NAME, SITE_URL } from '../lib/siteConfig';
import type { ToolConfig } from '../lib/types';
import ConverterWorkspace from './ConverterWorkspace';
import ToolPageBottom from './ToolPageBottom';
import JsonLd from './JsonLd';

export function buildToolMetadata(
  config: ToolConfig,
  pageTitle?: string
): Metadata {
  const path = `/${config.id}`;
  const title = pageTitle ?? config.title;
  return {
    title,
    description: config.metaDescription,
    alternates: {
      canonical: path,
    },
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      title: `${title} | ${SITE_NAME}`,
      description: config.metaDescription,
      url: `${SITE_URL}${path}`,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | ${SITE_NAME}`,
      description: config.metaDescription,
    },
  };
}

interface ToolRoutePageProps {
  config: ToolConfig;
}

/**
 * Shared server-rendered shell for every 3D converter/viewer tool route.
 * Emits SoftwareApplication, FAQPage, HowTo, and BreadcrumbList JSON-LD.
 */
export default function ToolRoutePage({ config }: ToolRoutePageProps) {
  const pageUrl = `${SITE_URL}/${config.id}`;

  const softwareLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: `${SITE_NAME} ${config.title}`,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any (Web Browser)',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    description: config.metaDescription,
    url: pageUrl,
  };

  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: config.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  const howToLd = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: `How to Use ${config.title}`,
    description: config.description,
    step: config.howItWorksSteps.map((s) => ({
      '@type': 'HowToStep',
      position: s.step,
      name: s.title,
      text: s.description,
    })),
  };

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: SITE_URL,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: config.shortTitle,
        item: pageUrl,
      },
    ],
  };

  return (
    <div className="w-full bg-[#f8fafc] py-6 sm:py-10">
      <JsonLd data={softwareLd} />
      <JsonLd data={faqLd} />
      <JsonLd data={howToLd} />
      <JsonLd data={breadcrumbLd} />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ConverterWorkspace config={config} />
        <ToolPageBottom config={config} />
      </div>
    </div>
  );
}

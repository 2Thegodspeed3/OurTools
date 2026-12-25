import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CATEGORY_BY_ID, TOOL_BY_SLUG, TOOLS } from '@/lib/tools-registry';
import { ToolWorkbench } from '@/components/common/ToolWorkbench';
import { ToolLoader } from '@/components/tools/ToolLoader';
import { JsonLd } from '@/components/common/JsonLd';
import {
  buildBreadcrumbJsonLd,
  buildToolSeoDescription,
  buildToolSeoTitle,
  buildToolWebAppJsonLd,
  createPageMetadata,
} from '@/lib/seo';

export function generateStaticParams() {
  return TOOLS.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = TOOL_BY_SLUG[slug];
  if (!tool) {
    return {
      title: 'Tool Not Found — Toolio',
      robots: { index: false, follow: false },
    };
  }

  return createPageMetadata({
    title: buildToolSeoTitle(tool),
    description: buildToolSeoDescription(tool),
    path: `/tools/${tool.slug}`,
    keywords: tool.keywords,
  });
}

export default async function ToolPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = TOOL_BY_SLUG[slug];
  if (!tool) notFound();

  const category = CATEGORY_BY_ID[tool.category];
  const faqSchema =
    tool.faqsEn && tool.faqsEn.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: tool.faqsEn.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        }
      : null;

  return (
    <>
      <JsonLd data={buildToolWebAppJsonLd(tool)} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: category.nameEn, path: `/categories#${category.id}` },
          { name: tool.nameEn, path: `/tools/${tool.slug}` },
        ])}
      />
      {faqSchema && <JsonLd data={faqSchema} />}
      <ToolWorkbench tool={tool}>
        <ToolLoader toolId={tool.id} />
      </ToolWorkbench>
    </>
  );
}

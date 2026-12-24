import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { TOOL_BY_SLUG, TOOLS } from '@/lib/tools-registry';
import { ToolWorkbench } from '@/components/common/ToolWorkbench';
import { ToolLoader } from '@/components/tools/ToolLoader';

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
  if (!tool) return { title: 'Tool Not Found — Toolio' };
  const title = `${tool.nameEn} — Toolio`;
  return {
    title,
    description: tool.descriptionEn,
    keywords: tool.keywords,
    openGraph: {
      title,
      description: tool.descriptionEn,
      type: 'website',
    },
    twitter: {
      card: 'summary',
      title,
      description: tool.descriptionEn,
    },
  };
}

export default async function ToolPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = TOOL_BY_SLUG[slug];
  if (!tool) notFound();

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
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(faqSchema).replace(/</g, '\\u003c'),
          }}
        />
      )}
      <ToolWorkbench tool={tool}>
        <ToolLoader toolId={tool.id} />
      </ToolWorkbench>
    </>
  );
}

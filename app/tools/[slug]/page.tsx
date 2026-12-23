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
  if (!tool) return { title: 'Tool Not Found — OurTools' };
  return {
    title: `${tool.nameEn} — OurTools`,
    description: tool.descriptionEn,
    openGraph: {
      title: `${tool.nameEn} — OurTools`,
      description: tool.descriptionEn,
      type: 'website',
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

  return (
    <ToolWorkbench tool={tool}>
      <ToolLoader toolId={tool.id} />
    </ToolWorkbench>
  );
}

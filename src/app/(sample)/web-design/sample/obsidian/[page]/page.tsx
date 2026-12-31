import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { samplePageMetadata } from "@/components/web-design-sample/sample-page-metadata";
import { isSamplePage, samplePageParams } from "@/components/web-design-sample/sample-pages";
import { ObsidianPage } from "@/components/web-design-sample/sites/obsidian-pages";

type Props = { params: Promise<{ page: string }> };

export const generateStaticParams = () => samplePageParams("obsidian");

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return samplePageMetadata("obsidian", (await params).page);
}

export default async function SampleInnerPage({ params }: Props) {
  const { page } = await params;
  if (!isSamplePage("obsidian", page)) notFound();
  return <ObsidianPage key={page} page={page} />;
}

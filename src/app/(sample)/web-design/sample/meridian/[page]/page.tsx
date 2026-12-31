import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { samplePageMetadata } from "@/components/web-design-sample/sample-page-metadata";
import { isSamplePage, samplePageParams } from "@/components/web-design-sample/sample-pages";
import { MeridianPage } from "@/components/web-design-sample/sites/meridian-pages";

type Props = { params: Promise<{ page: string }> };

export const generateStaticParams = () => samplePageParams("meridian");

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return samplePageMetadata("meridian", (await params).page);
}

export default async function SampleInnerPage({ params }: Props) {
  const { page } = await params;
  if (!isSamplePage("meridian", page)) notFound();
  return <MeridianPage key={page} page={page} />;
}

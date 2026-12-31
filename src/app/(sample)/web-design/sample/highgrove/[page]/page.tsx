import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { samplePageMetadata } from "@/components/web-design-sample/sample-page-metadata";
import { isSamplePage, samplePageParams } from "@/components/web-design-sample/sample-pages";
import { HighgrovePage } from "@/components/web-design-sample/sites/highgrove-pages";

type Props = { params: Promise<{ page: string }> };

export const generateStaticParams = () => samplePageParams("highgrove");

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return samplePageMetadata("highgrove", (await params).page);
}

export default async function SampleInnerPage({ params }: Props) {
  const { page } = await params;
  if (!isSamplePage("highgrove", page)) notFound();
  return <HighgrovePage key={page} page={page} />;
}

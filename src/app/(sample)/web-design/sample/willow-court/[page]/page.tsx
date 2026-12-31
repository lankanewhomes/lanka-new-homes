import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { samplePageMetadata } from "@/components/web-design-sample/sample-page-metadata";
import { isSamplePage, samplePageParams } from "@/components/web-design-sample/sample-pages";
import { WillowCourtPage } from "@/components/web-design-sample/sites/willow-court-pages";

type Props = { params: Promise<{ page: string }> };

export const generateStaticParams = () => samplePageParams("willow-court");

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return samplePageMetadata("willow-court", (await params).page);
}

export default async function SampleInnerPage({ params }: Props) {
  const { page } = await params;
  if (!isSamplePage("willow-court", page)) notFound();
  return <WillowCourtPage key={page} page={page} />;
}

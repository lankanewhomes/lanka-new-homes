import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { samplePageMetadata } from "@/components/web-design-sample/sample-page-metadata";
import { isSamplePage, samplePageParams } from "@/components/web-design-sample/sample-pages";
import { HalcyonPage } from "@/components/web-design-sample/sites/halcyon-pages";

type Props = { params: Promise<{ page: string }> };

export const generateStaticParams = () => samplePageParams("halcyon");

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return samplePageMetadata("halcyon", (await params).page);
}

export default async function SampleInnerPage({ params }: Props) {
  const { page } = await params;
  if (!isSamplePage("halcyon", page)) notFound();
  return <HalcyonPage key={page} page={page} />;
}

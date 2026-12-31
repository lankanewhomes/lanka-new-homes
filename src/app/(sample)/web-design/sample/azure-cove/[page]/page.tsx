import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { samplePageMetadata } from "@/components/web-design-sample/sample-page-metadata";
import { isSamplePage, samplePageParams } from "@/components/web-design-sample/sample-pages";
import { AzureCovePage } from "@/components/web-design-sample/sites/azure-cove-pages";

type Props = { params: Promise<{ page: string }> };

export const generateStaticParams = () => samplePageParams("azure-cove");

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return samplePageMetadata("azure-cove", (await params).page);
}

export default async function SampleInnerPage({ params }: Props) {
  const { page } = await params;
  if (!isSamplePage("azure-cove", page)) notFound();
  return <AzureCovePage key={page} page={page} />;
}

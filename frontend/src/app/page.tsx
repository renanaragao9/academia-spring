import type { Metadata } from "next";

import { SitePage } from "@/features/site/components/SitePage";
import { SITE_TITLE } from "@/features/site/utils/siteContent";
import { APP_SHARE_IMAGE } from "@/lib/brand";
import { SITE_DESCRIPTION, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = { ...pageMetadata({ title: SITE_TITLE, description: SITE_DESCRIPTION, path: "/", image: APP_SHARE_IMAGE }), title: { absolute: SITE_TITLE } };

export default function Home() {
  return <SitePage />;
}

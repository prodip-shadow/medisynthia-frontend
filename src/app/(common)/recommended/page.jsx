import RecentPicksClient from "./Client";
import { getSiteUrl } from "@/utils/seoUrls";

const siteUrl = getSiteUrl();

export const metadata = {
  title: "Recent Searches & Personalized Picks",
  description:
    "View up to 18 personalized medicines and healthcare items tailored to your recent searches and activity.",
  alternates: {
    canonical: `${siteUrl}/recommended`,
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function RecommendedPage() {
  return <RecentPicksClient />;
}

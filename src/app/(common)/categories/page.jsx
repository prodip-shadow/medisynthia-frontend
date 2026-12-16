import AllCategoriesClient from "./Client";
import { getSiteUrl } from "@/utils/seoUrls";

const siteUrl = getSiteUrl();

export const metadata = {
  title: "All Medicine Categories",
  description:
    "Explore all medicine and healthcare product categories at MediSynthia Online Pharmacy Bangladesh.",
  alternates: {
    canonical: `${siteUrl}/categories`,
  },
  openGraph: {
    title: "All Medicine Categories | MediSynthia",
    description:
      "Browse OTC medicines, prescription drugs, vitamins, diabetic care, medical devices, and first aid supplies.",
    url: `${siteUrl}/categories`,
    type: "website",
  },
};

export default function AllCategoriesPage() {
  return <AllCategoriesClient />;
}

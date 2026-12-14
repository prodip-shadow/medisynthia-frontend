import AboutUsClient from "./Client";

export const metadata = {
  title: "About Us",
  description:
    "Learn more about MediSynthia - Your trusted online pharmacy in Bangladesh delivering authentic medicines and pharmacist care.",
  alternates: {
    canonical: "/aboutUs",
  },
  openGraph: {
    title: "About Us | MediSynthia",
    description:
      "Learn more about MediSynthia - Your trusted online pharmacy in Bangladesh.",
    url: "/aboutUs",
    type: "website",
  },
};

export default function AboutUsPage() {
  return <AboutUsClient />;
}

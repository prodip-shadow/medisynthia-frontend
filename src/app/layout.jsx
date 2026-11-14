import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "MediSynthia - Trusted Online Pharmacy in Bangladesh",
    template: "%s | MediSynthia",
  },
  description:
    "MediSynthia is your trusted online pharmacy in Bangladesh delivering 100% authentic medicines, healthcare products, baby care items, and expert pharmacist guidance right to your doorstep.",
  keywords: [
    "MediSynthia",
    "Online Pharmacy Bangladesh",
    "Buy Medicine Online Dhaka",
    "Authentic Medicine Delivery",
    "E-Pharmacy Bangladesh",
    "Prescription Medicine",
    "Healthcare Products",
    "OTC Medicines",
  ],
  authors: [{ name: "MediSynthia Healthcare", url: siteUrl }],
  creator: "MediSynthia",
  publisher: "MediSynthia Healthcare Ltd.",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "MediSynthia",
    title: "MediSynthia - Trusted Online Pharmacy in Bangladesh",
    description:
      "Order 100% authentic medicines, upload prescriptions, and get fast doorstep delivery across Bangladesh with MediSynthia.",
    images: [
      {
        url: "/assets/ad1.jpg",
        width: 1200,
        height: 630,
        alt: "MediSynthia Online Pharmacy",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "MediSynthia - Trusted Online Pharmacy in Bangladesh",
    description:
      "Order 100% authentic medicines & health products online with fast delivery.",
    images: ["/assets/ad1.jpg"],
  },
};

export default function RootLayout({ children }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Pharmacy",
    name: "MediSynthia",
    url: siteUrl,
    logo: `${siteUrl}/assets/ad1.jpg`,
    description:
      "Trusted online pharmacy in Bangladesh offering genuine medicines and professional pharmacist consultations.",
    telephone: "+880 1714-153444",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Jatrabari",
      addressLocality: "Dhaka",
      addressCountry: "BD",
    },
    openingHours: "Mo-Su 00:00-24:00",
    sameAs: [
      "https://www.facebook.com/profile.php?id=61550690832478",
    ],
  };

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body suppressHydrationWarning className="min-h-full flex flex-col overflow-x-hidden">{children}</body>
    </html>
  );
}

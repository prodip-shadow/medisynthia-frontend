import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { getSiteUrl } from "@/utils/seoUrls";
import { LanguageProvider } from "@/context/LanguageContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = getSiteUrl();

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
      <head suppressHydrationWarning>
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var attrs=['bis_skin_checked','bis_register'];var clean=function(el){if(!el||!el.removeAttribute)return;for(var i=0;i<attrs.length;i++){if(el.hasAttribute&&el.hasAttribute(attrs[i]))el.removeAttribute(attrs[i]);}};var obs=new MutationObserver(function(muts){for(var i=0;i<muts.length;i++){clean(muts[i].target);}});obs.observe(document.documentElement,{attributes:true,subtree:true,attributeFilter:attrs});document.addEventListener('DOMContentLoaded',function(){document.querySelectorAll('[bis_skin_checked],[bis_register]').forEach(clean);});setTimeout(function(){obs.disconnect();},5000);}catch(e){}})();`,
          }}
        />
      </head>
      <body suppressHydrationWarning className="min-h-full flex flex-col overflow-x-hidden">
        <LanguageProvider>{children}</LanguageProvider>
        <script
          type="application/ld+json"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </body>
    </html>
  );
}

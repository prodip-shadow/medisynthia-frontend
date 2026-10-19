import ProductDetailsClient from "./Client";

export async function generateMetadata({ params }) {
  const { id } = await params;
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8080";
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  try {
    // 1. Fetch from correct backend endpoint: /product/getproduct/:id
    let res = await fetch(`${backendUrl}/product/getproduct/${id}`, {
      next: { revalidate: 60 },
    });

    // Fallback: If not found by ID, try fetching by slug
    if (!res.ok) {
      res = await fetch(`${backendUrl}/product/slug/${id}`, {
        next: { revalidate: 60 },
      });
    }

    if (res.ok) {
      const data = await res.json();
      const product = data.product || data.data;

      if (product && (product.productName || product.name)) {
        const name = product.productName || product.name;
        const generic =
          typeof product.productGeneric === "object"
            ? product.productGeneric?.name || ""
            : product.productGeneric || product.genericName || "";
        const categoryName = product.category?.name || "Healthcare";
        const supplierName = product.productSuplier || product.supplier?.name || "MediSynthia Certified";

        // Description
        const rawDesc =
          product.seo?.description ||
          product.productDescription ||
          product.description ||
          "";
        const cleanDesc = rawDesc.replace(/<[^>]+>/g, "").trim();
        const description = cleanDesc
          ? cleanDesc.slice(0, 160)
          : `Buy genuine ${name}${generic ? ` (${generic})` : ""} online in Bangladesh. 100% verified pharmacy quality, best price, and express doorstep delivery at MediSynthia.`;

        // Title
        const title =
          product.seo?.title ||
          (generic
            ? `${name} (${generic}) - Buy Online at MediSynthia Bangladesh`
            : `${name} - Buy Online at MediSynthia Bangladesh`);

        // Image
        const imageRaw = product.productImgUrl || product.image || "";
        let imageUrl = `${siteUrl}/assets/ad1.jpg`;
        if (imageRaw) {
          if (imageRaw.startsWith("http")) {
            imageUrl = imageRaw;
          } else if (imageRaw.startsWith("/")) {
            imageUrl = `${backendUrl}${imageRaw}`;
          } else {
            imageUrl = `${backendUrl}/${imageRaw}`;
          }
        }

        const keywords =
          product.seo?.keywords && product.seo.keywords.length > 0
            ? product.seo.keywords
            : [
                name,
                generic,
                categoryName,
                supplierName,
                "buy medicine online",
                "online pharmacy bangladesh",
                "genuine medicine delivery",
              ].filter(Boolean);

        return {
          title,
          description,
          keywords,
          alternates: {
            canonical: `${siteUrl}/product/${id}`,
          },
          openGraph: {
            title,
            description,
            url: `${siteUrl}/product/${id}`,
            siteName: "MediSynthia",
            type: "website",
            locale: "en_BD",
            images: [
              {
                url: imageUrl,
                width: 800,
                height: 800,
                alt: name,
              },
            ],
          },
          twitter: {
            card: "summary_large_image",
            title,
            description,
            images: [imageUrl],
          },
        };
      }
    }
  } catch (err) {
    // Silent catch, fall back to default metadata
  }

  return {
    title: `Product Details - MediSynthia Bangladesh`,
    description: `Shop verified prescription and OTC medicines online with fast doorstep delivery at MediSynthia.`,
  };
}

export default async function ProductDetailsPage({ params }) {
  const { id } = await params;
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8080";
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  let jsonLd = null;

  try {
    const res = await fetch(`${backendUrl}/product/getproduct/${id}`, {
      next: { revalidate: 60 },
    });
    if (res.ok) {
      const data = await res.json();
      const product = data.product || data.data;

      if (product && (product.productName || product.name)) {
        const name = product.productName || product.name;
        const generic =
          typeof product.productGeneric === "object"
            ? product.productGeneric?.name || ""
            : product.productGeneric || "";
        const imageRaw = product.productImgUrl || product.image || "";
        const imageUrl = imageRaw.startsWith("http")
          ? imageRaw
          : imageRaw.startsWith("/")
          ? `${backendUrl}${imageRaw}`
          : `${backendUrl}/${imageRaw}`;

        jsonLd = {
          "@context": "https://schema.org",
          "@type": "Product",
          name,
          image: imageUrl,
          description: product.productDescription || `${name} medicine available at MediSynthia`,
          brand: {
            "@type": "Brand",
            name: product.productSuplier || "MediSynthia Certified",
          },
          offers: {
            "@type": "Offer",
            url: `${siteUrl}/product/${id}`,
            priceCurrency: "BDT",
            price: Number(product.productPrice) || 0,
            availability: product.isAvailable
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
            itemCondition: "https://schema.org/NewCondition",
          },
        };
      }
    }
  } catch (e) {
    // silent
  }

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <ProductDetailsClient id={id} />
    </>
  );
}

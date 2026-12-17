import ProductDetailsClient from "./Client";
import {
  getBackendUrl,
  getCategoryPath,
  getProductPath,
  getSiteUrl,
} from "@/utils/seoUrls";

async function fetchProductByParam(id) {
  const backendUrl = getBackendUrl();
  const encodedId = encodeURIComponent(id);

  // Try slug endpoint first (matches canonical URLs), then fall back to ID endpoint
  let res = await fetch(`${backendUrl}/product/slug/${encodedId}`, {
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    res = await fetch(`${backendUrl}/product/getproduct/${encodedId}`, {
      next: { revalidate: 60 },
    });
  }

  if (!res.ok) return null;
  const data = await res.json();
  return data.product || data.data || null;
}

function resolveProductImage(product, backendUrl, siteUrl) {
  const imageRaw = product?.productImgUrl || product?.image || "";
  if (!imageRaw) return `${siteUrl}/assets/ad1.jpg`;
  if (imageRaw.startsWith("http")) return imageRaw;
  if (imageRaw.startsWith("/")) return `${backendUrl}${imageRaw}`;
  return `${backendUrl}/${imageRaw}`;
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const backendUrl = getBackendUrl();
  const siteUrl = getSiteUrl();

  try {
    const product = await fetchProductByParam(id);

    if (product && (product.productName || product.name)) {
      const name = product.productName || product.name;
      const strength = product.strength ? ` ${product.strength}` : "";
      const generic =
        typeof product.productGeneric === "object"
          ? product.productGeneric?.name || ""
          : product.productGeneric || product.genericName || "";
      const categoryName = product.category?.name || "Healthcare";
      const supplierName =
        product.manufacturer ||
        product.productSupplierName ||
        product.supplier?.name ||
        product.productSuplier ||
        "MediSynthia Certified";

      const rawDesc =
        product.metaDescription ||
        product.seo?.metaDescription ||
        product.seo?.description ||
        product.productDescription ||
        product.description ||
        "";
      const cleanDesc = rawDesc.replace(/<[^>]+>/g, "").trim();
      const description = cleanDesc
        ? cleanDesc.slice(0, 160)
        : `Buy genuine ${name}${strength}${generic ? ` (${generic})` : ""} online in Bangladesh. 100% verified pharmacy quality, best price, and express doorstep delivery at MediSynthia.`;

      const customTitle =
        product.metaTitle || product.seo?.metaTitle || product.seo?.title;
      const computedTitle = customTitle
        ? customTitle.trim()
        : generic
        ? `${name}${strength} (${generic}) - Buy Online in Bangladesh`
        : `${name}${strength} - Buy Online in Bangladesh`;

      // Avoid duplicating "| MediSynthia" when customTitle already includes brand name
      const titleMetadata = /medisynthia/i.test(computedTitle)
        ? { absolute: computedTitle }
        : computedTitle;
      const ogTitle = /medisynthia/i.test(computedTitle)
        ? computedTitle
        : `${computedTitle} | MediSynthia`;

      const canonicalPath = getProductPath(product);
      const canonicalFullUrl = `${siteUrl}${canonicalPath}`;
      const imageUrl = resolveProductImage(product, backendUrl, siteUrl);

      const keywords =
        Array.isArray(product.keywords) && product.keywords.length > 0
          ? product.keywords
          : Array.isArray(product.seo?.keywords) && product.seo.keywords.length > 0
          ? product.seo.keywords
          : [
              name,
              generic,
              product.strength,
              categoryName,
              supplierName,
              "buy medicine online",
              "online pharmacy bangladesh",
              "genuine medicine delivery",
            ].filter(Boolean);

      return {
        title: titleMetadata,
        description,
        keywords,
        alternates: {
          canonical: canonicalFullUrl,
        },
        openGraph: {
          title: ogTitle,
          description,
          url: canonicalFullUrl,
          siteName: "MediSynthia",
          type: "website",
          locale: "en_US",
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
          title: ogTitle,
          description,
          images: [imageUrl],
        },
      };
    }
  } catch {
    // Silent catch, fall back to default metadata
  }

  return {
    title: "Product Details",
    description:
      "Shop verified prescription and OTC medicines online with fast doorstep delivery at MediSynthia.",
  };
}

export default async function ProductDetailsPage({ params }) {
  const { id } = await params;
  const backendUrl = getBackendUrl();
  const siteUrl = getSiteUrl();

  let product = null;
  let productJsonLd = null;
  let breadcrumbJsonLd = null;

  try {
    product = await fetchProductByParam(id);

    if (product && (product.productName || product.name)) {
      const name = product.productName || product.name;
      const strength = product.strength ? ` ${product.strength}` : "";
      const canonicalPath = getProductPath(product);
      const canonicalFullUrl = `${siteUrl}${canonicalPath}`;
      const imageUrl = resolveProductImage(product, backendUrl, siteUrl);

      const rawDesc =
        product.metaDescription ||
        product.productDescription ||
        product.description ||
        `${name} medicine available at MediSynthia`;
      const cleanDesc = rawDesc.replace(/<[^>]+>/g, "").trim();

      const basePrice = Number(product.productPrice) || 0;
      const discount = Number(product.discountPercentage) || 0;
      const effectivePrice =
        discount > 0 ? +(basePrice * (1 - discount / 100)).toFixed(2) : basePrice;
      const isCallForPrice = Boolean(product.isCallForPrice) || basePrice <= 0;

      const offer = {
        "@type": "Offer",
        url: canonicalFullUrl,
        priceCurrency: "BDT",
        availability:
          product.isAvailable !== false
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
        itemCondition: "https://schema.org/NewCondition",
      };

      if (!isCallForPrice) {
        offer.price = effectivePrice.toFixed(2);
      }

      productJsonLd = {
        "@context": "https://schema.org",
        "@type": "Product",
        name: `${name}${strength}`,
        url: canonicalFullUrl,
        image: [imageUrl],
        description: cleanDesc,
        sku: product.productId || String(product._id || ""),
        brand: {
          "@type": "Brand",
          name:
            product.manufacturer ||
            product.productSupplierName ||
            product.supplier?.name ||
            product.productSuplier ||
            "MediSynthia Certified",
        },
        offers: offer,
      };

      if (
        Number(product.totalReviews) > 0 &&
        Number(product.averageRating) > 0
      ) {
        productJsonLd.aggregateRating = {
          "@type": "AggregateRating",
          ratingValue: Number(product.averageRating).toFixed(1),
          reviewCount: Number(product.totalReviews),
        };
      }

      const breadcrumbItems = [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: `${siteUrl}/`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Products",
          item: `${siteUrl}/products`,
        },
      ];

      if (product.category?.name) {
        breadcrumbItems.push({
          "@type": "ListItem",
          position: breadcrumbItems.length + 1,
          name: product.category.name,
          item: `${siteUrl}${getCategoryPath(product.category)}`,
        });
      }

      if (product.category?.name && product.subCategory?.name) {
        breadcrumbItems.push({
          "@type": "ListItem",
          position: breadcrumbItems.length + 1,
          name: product.subCategory.name,
          item: `${siteUrl}${getCategoryPath(product.category, product.subCategory)}`,
        });
      }

      breadcrumbItems.push({
        "@type": "ListItem",
        position: breadcrumbItems.length + 1,
        name,
        item: canonicalFullUrl,
      });

      breadcrumbJsonLd = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: breadcrumbItems,
      };
    }
  } catch {
    // silent
  }

  return (
    <>
      {productJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
        />
      )}
      {breadcrumbJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
        />
      )}
      <ProductDetailsClient id={id} initialProduct={product} />
    </>
  );
}

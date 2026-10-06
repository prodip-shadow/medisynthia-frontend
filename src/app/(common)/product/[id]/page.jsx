import ProductDetailsClient from "./Client";

export async function generateMetadata({ params }) {
  const { id } = await params;
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8080";
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  try {
    const res = await fetch(`${backendUrl}/product/${id}`, {
      next: { revalidate: 60 },
    });

    if (res.ok) {
      const data = await res.json();
      const product = data.product || data.data || data;

      if (product && product.name) {
        const title = `${product.name} - Buy Online at MediSynthia`;
        const description = product.description
          ? product.description.slice(0, 160)
          : `Buy ${product.name} (${product.genericName || "Medicine"}) online in Bangladesh with fast doorstep delivery at MediSynthia.`;
        const imageUrl = product.image ? (product.image.startsWith("http") ? product.image : `${backendUrl}/${product.image}`) : `${siteUrl}/assets/ad1.jpg`;

        return {
          title,
          description,
          openGraph: {
            title,
            description,
            url: `${siteUrl}/product/${id}`,
            images: [
              {
                url: imageUrl,
                alt: product.name,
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
    // Fallback if fetch fails
  }

  return {
    title: `Product Details - MediSynthia`,
    description: `View medicine and product details on MediSynthia.`,
  };
}

export default async function ProductDetailsPage({ params }) {
  const { id } = await params;
  return <ProductDetailsClient id={id} />;
}

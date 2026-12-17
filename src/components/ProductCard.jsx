'use client';

import { useState, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { ShoppingCart, Phone } from "lucide-react";
import axiosClient from "../api/axiosClient.js";
import { useCart } from "../context/CartContext.jsx";
import { getProductPath } from "../utils/seoUrls.js";

const BACKEND_URL = axiosClient.defaults.baseURL || "http://localhost:8080";

function ProductImage({ src, alt, className }) {
  const [imgSrc, setImgSrc] = useState(src || "/assets/products1.png");
  const tried = useRef(new Set());

  const handleError = () => {
    if (!src || imgSrc === "/assets/products1.png") return;
    if (tried.current.has(src)) {
      const baseName = src?.replace(/\.[^/.]+$/, '') || '';
      const extensions = ['.png', '.jpg', '.jpeg', '.webp'];
      const currentExt = src?.match(/\.[^/.]+$/)?.[0] || '';

      for (const ext of extensions) {
        if (ext === currentExt) continue;
        const newUrl = baseName + ext;
        if (!tried.current.has(newUrl)) {
          tried.current.add(newUrl);
          setImgSrc(newUrl.startsWith('http') ? newUrl : `${BACKEND_URL}${newUrl}`);
          return;
        }
      }
      setImgSrc("/assets/products1.png");
      return;
    }

    tried.current.add(src);
    setImgSrc(src + (src.includes('?') ? '&' : '?') + 't=' + Date.now());
  };

  return (
    <Image
      src={imgSrc}
      alt={alt || 'Product'}
      width={400}
      height={300}
      quality={85}
      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
      className={className}
      onError={handleError}
      unoptimized={typeof imgSrc === 'string' && (imgSrc.startsWith('data:') || imgSrc.startsWith('blob:'))}
    />
  );
}

export default function ProductCard({ product, showDiscountBadge = true }) {
  const { addToCart } = useCart();

  const price = Number(product.productPrice) || 0;
  const isCallForPrice = price <= 0;
  const prodDisc = Number(product.discountPercentage) || 0;
  const effectivePrice = prodDisc > 0 ? +(price * (1 - prodDisc / 100)).toFixed(2) : price;
  const isOnSale = prodDisc > 0 && !isCallForPrice;
  const productHref = getProductPath(product);
  const genericLabel =
    typeof product.productGeneric === "object"
      ? product.productGeneric?.name
      : product.productGeneric;
  const imgUrl = product.productImgUrl
    ? product.productImgUrl.startsWith("http")
      ? product.productImgUrl
      : `${BACKEND_URL}${product.productImgUrl}`
    : "/assets/products1.png";

  const handleAddToCart = (e) => {
    e.preventDefault();
    if (isCallForPrice) return;
    addToCart({
      productId: product._id,
      quantity: 1,
      price: effectivePrice,
      name: product.productName,
      image: product.productImgUrl || "",
      sellingUnit: product.sellingUnit || "",
      prescriptionRequired: Boolean(product.prescriptionRequired),
    });
  };

  return (
    <article className="group bg-white border border-[#111827]/[0.08] hover:border-[#111827]/[0.18] rounded-[14px] overflow-hidden shadow-[0_1px_2px_rgba(17,24,39,0.04)] transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] flex flex-col">
      <Link
        href={productHref}
        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#047857]/40"
      >
        <div className="relative overflow-hidden bg-[#f5f7fa] border-b border-[#111827]/[0.06]">
          <ProductImage
            key={imgUrl}
            src={imgUrl}
            alt={product.productName}
            className="w-full aspect-[4/3] object-cover block"
          />

          {showDiscountBadge && isOnSale && (
            <span className="absolute top-2 left-2 sm:top-3 sm:left-3 bg-white/95 text-[#dc2626] border border-[#111827]/[0.08] font-mono text-[11px] sm:text-[12px] leading-4 font-medium tabular-nums px-1.5 sm:px-2 py-0.5 rounded-[6px] shadow-[0_1px_2px_rgba(17,24,39,0.05)]">
              -{prodDisc}%
            </span>
          )}

          {product.isRecommended && (
            <span className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-[#047857] text-white text-[10px] sm:text-[11px] leading-4 font-medium px-2 py-0.5 rounded-[6px] shadow-[0_1px_2px_rgba(17,24,39,0.12)]">
              Recommended
            </span>
          )}

          {isCallForPrice && (
            <span className="absolute top-2 left-2 sm:top-3 sm:left-3 bg-white/95 text-[#4b5565] border border-[#111827]/[0.08] text-[11px] sm:text-[12px] leading-4 font-medium px-1.5 sm:px-2 py-0.5 rounded-[6px] shadow-[0_1px_2px_rgba(17,24,39,0.05)] inline-flex items-center gap-1 sm:gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#6b7487]" strokeWidth={1.5} />
              Price on call
            </span>
          )}
        </div>
      </Link>

      <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between gap-3 sm:gap-4">
        <div className="space-y-1">
          <Link
            href={productHref}
            className="block focus-visible:outline-none focus-visible:underline"
          >
            <h3 className="font-medium text-[#111827] text-[13px] sm:text-[15px] leading-[18px] sm:leading-[20px] line-clamp-2 group-hover:text-[#047857] transition-colors duration-150">
              {product.productName}
            </h3>
          </Link>
          {(genericLabel || product.productSuplier) && (
            <p className="text-[#6b7487] text-[12px] sm:text-[13px] leading-[16px] sm:leading-[18px] line-clamp-1">
              {genericLabel || product.productSuplier}
            </p>
          )}
        </div>

        <div className="space-y-2.5 sm:space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-x-2 gap-y-1">
            <div className="flex flex-col min-w-0">
              {isCallForPrice ? (
                <span className="text-[#4b5565] font-medium text-[13px] sm:text-[14px] leading-5">
                  Call for price
                </span>
              ) : isOnSale ? (
                <>
                  <div className="flex items-baseline gap-1 flex-wrap">
                    <span className="font-mono tabular-nums text-[#111827] font-medium text-[15px] sm:text-[18px] leading-5 sm:leading-6">
                      ৳{effectivePrice.toFixed(2)}
                    </span>
                    {product.sellingUnit && (
                      <span className="text-[#6b7487] text-[11px] sm:text-[12px]">
                        / {product.sellingUnit}
                      </span>
                    )}
                  </div>
                  <span className="font-mono tabular-nums text-[#6b7487] line-through text-[11px] sm:text-[12px] leading-4">
                    ৳{price.toFixed(2)}
                  </span>
                </>
              ) : (
                <div className="flex items-baseline gap-1 flex-wrap">
                  <span className="font-mono tabular-nums text-[#111827] font-medium text-[15px] sm:text-[18px] leading-5 sm:leading-6">
                    ৳{price.toFixed(2)}
                  </span>
                  {product.sellingUnit && (
                    <span className="text-[#6b7487] text-[11px] sm:text-[12px]">
                      / {product.sellingUnit}
                    </span>
                  )}
                </div>
              )}
            </div>

            <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-[12px] leading-4 text-[#4b5565] shrink-0 pb-0.5">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  product.isAvailable ? "bg-[#16a34a]" : "bg-[#dc2626]"
                }`}
                aria-hidden="true"
              />
              {product.isAvailable ? "In stock" : "Out of stock"}
            </span>
          </div>

          {isCallForPrice ? (
            <a
              href="tel:+8801714153444"
              onClick={(e) => e.stopPropagation()}
              className="w-full h-9 sm:h-10 bg-[#eceff4] hover:bg-[#e2e7ef] text-[#111827] border border-[#111827]/[0.08] text-[13px] sm:text-[14px] font-medium px-2.5 sm:px-4 rounded-[8px] transition-[color,background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
              title="Call hotline to inquire price and order"
            >
              <Phone className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#4b5565]" strokeWidth={1.5} />
              Call for price
            </a>
          ) : (
            <button
              type="button"
              className="w-full h-9 sm:h-10 bg-[#047857] hover:bg-[#065f46] text-white text-[13px] sm:text-[14px] font-medium px-2.5 sm:px-4 rounded-[8px] transition-[color,background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed disabled:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 focus-visible:ring-offset-1 cursor-pointer"
              onClick={handleAddToCart}
              disabled={!product.isAvailable}
            >
              <ShoppingCart className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={1.5} />
              Add to cart
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

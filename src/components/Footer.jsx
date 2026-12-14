import Link from "next/link";
import { Mail, Phone, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#065f46] border-t border-[#047857] text-white pt-12 pb-8">
      <div className="w-full max-w-[2400px] mx-auto px-3 sm:px-6 lg:px-12 xl:px-16 2xl:px-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          <div className="space-y-3">
            <Link
              href="/"
              className="inline-block text-[20px] leading-none font-semibold tracking-[-0.02em] text-white"
            >
              MediSynthia
            </Link>
            <p className="text-[13px] sm:text-[14px] leading-5 text-white/80 max-w-xs">
              Your trusted online pharmacy delivering authentic medicines and healthcare essentials right to your doorstep.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="text-[14px] font-medium text-white">Quick links</h2>
            <ul className="space-y-2 text-[13px] sm:text-[14px] text-white/80">
              <li>
                <Link
                  href="/"
                  className="hover:text-white transition-colors duration-150"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/aboutUs"
                  className="hover:text-white transition-colors duration-150"
                >
                  About us
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="hover:text-white transition-colors duration-150"
                >
                  Contact
                </Link>
              </li>
              <li>
                <Link
                  href="/products"
                  className="hover:text-white transition-colors duration-150"
                >
                  Shop
                </Link>
              </li>
              <li>
                <Link
                  href="/faqs"
                  className="hover:text-white transition-colors duration-150"
                >
                  FAQs
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy-policy"
                  className="hover:text-white transition-colors duration-150"
                >
                  Privacy policy
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-[14px] font-medium text-white">Contact</h2>
            <ul className="space-y-2.5 text-[13px] sm:text-[14px] text-white/80">
              <li className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-white/75 shrink-0" strokeWidth={1.5} />
                <span>Jatrabari, Dhaka</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-white/75 shrink-0" strokeWidth={1.5} />
                <a
                  href="tel:+8801714153444"
                  className="font-mono tabular-nums hover:text-white transition-colors duration-150"
                >
                  +880 1714-153444
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-white/75 shrink-0" strokeWidth={1.5} />
                <a
                  href="mailto:support@medisynthia.com"
                  className="hover:text-white transition-colors duration-150"
                >
                  support@medisynthia.com
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-[14px] font-medium text-white">About our pharmacy</h2>
            <p className="text-[13px] sm:text-[14px] leading-5 text-white/80">
              MediSynthia is your reliable health partner. We supply genuine medicines, wellness essentials, and baby care products with fast delivery and transparent pricing.
            </p>
          </div>
        </div>

        <div className="border-t border-white/15 mt-8 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <a
              href="https://www.facebook.com/profile.php?id=61550690832478&rdid=TtuGTKKflhChcNso&share_url=https%3A%2F%2Fwww.facebook.com%2Fshare%2F1HiFzBg6DX%2F#"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="w-8 h-8 rounded-[8px] border border-white/20 hover:border-white/40 bg-white/10 hover:bg-white/15 text-white inline-flex items-center justify-center transition-colors duration-150"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
              </svg>
            </a>
            <a
              href="#"
              aria-label="Twitter"
              className="w-8 h-8 rounded-[8px] border border-white/20 hover:border-white/40 bg-white/10 hover:bg-white/15 text-white inline-flex items-center justify-center transition-colors duration-150"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
              </svg>
            </a>
            <a
              href="#"
              aria-label="Instagram"
              className="w-8 h-8 rounded-[8px] border border-white/20 hover:border-white/40 bg-white/10 hover:bg-white/15 text-white inline-flex items-center justify-center transition-colors duration-150"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
              </svg>
            </a>
            <a
              href="#"
              aria-label="LinkedIn"
              className="w-8 h-8 rounded-[8px] border border-white/20 hover:border-white/40 bg-white/10 hover:bg-white/15 text-white inline-flex items-center justify-center transition-colors duration-150"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                <rect width="4" height="12" x="2" y="9" />
                <circle cx="4" cy="4" r="2" />
              </svg>
            </a>
          </div>

          <p className="font-mono text-[12px] text-white/80 tabular-nums">
            © {new Date().getFullYear()} MediSynthia. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

import Link from "next/link";
import { Mail, Phone, MapPin } from "lucide-react";
import { FaFacebookF, FaTwitter, FaInstagram, FaLinkedinIn } from "react-icons/fa";

export default function Footer() {
  return (
    <footer className="bg-gradient-to-r from-emerald-700 to-emerald-500 text-white pt-12 pb-6 mt-16">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div>
          <h1 className="text-2xl font-bold mb-3">MediSynthia</h1>
          <p className="text-sm text-gray-100">
            Your trusted online pharmacy delivering health & wellness products
            right at your doorstep.
          </p>
        </div>

        <div>
          <h2 className="text-lg font-semibold mb-3">Quick Links</h2>
          <ul className="space-y-2 text-gray-100">
            <li> <Link href="/" className="hover:underline" > Home </Link> </li>
            <li> <Link href="/aboutUs" className="hover:underline"  > About Us </Link> </li>
            <li> <Link href="/contact" className="hover:underline" > Contact </Link> </li>
            <li> <Link href="/" className="hover:underline" > Shop </Link> </li>
            <li> <Link href="/faqs" className="hover:underline" > FAQs </Link> </li>
          </ul>
        </div>

        <div>
          <h2 className="text-lg font-semibold mb-3">Contact Us</h2>
          <ul className="space-y-3 text-gray-100">
            <li className="flex items-center gap-2">
              <MapPin className="w-5 h-5" /> Jatrabari, Dhaka
            </li>
            <li className="flex items-center gap-2">
              <Phone className="w-5 h-5" /> +880 1714-153444
            </li>
            <li className="flex items-center gap-2">
              <Mail className="w-5 h-5" /> support@medisynthia.com
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-lg font-semibold mb-3">About Our Shop</h2>
          <p className="text-sm text-gray-100 leading-relaxed">
            MediSynthia is more than a pharmacy – it's your health partner.
            We provide genuine medicines, wellness essentials, and baby care products
            with fast delivery and affordable pricing.
            Your well-being is our priority.
          </p>
        </div>
      </div>

      <div className="border-t border-emerald-300 my-6"></div>

      <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center text-sm">
        <div className="flex space-x-5 mb-4 md:mb-0">
          <a href="https://www.facebook.com/profile.php?id=61550690832478&rdid=TtuGTKKflhChcNso&share_url=https%3A%2F%2Fwww.facebook.com%2Fshare%2F1HiFzBg6DX%2F#" target="_blank" className="hover:text-gray-300"><FaFacebookF className="w-5 h-5" /></a>
          <a href="#" className="hover:text-gray-300"><FaTwitter className="w-5 h-5" /></a>
          <a href="#" className="hover:text-gray-300"><FaInstagram className="w-5 h-5" /></a>
          <a href="#" className="hover:text-gray-300"><FaLinkedinIn className="w-5 h-5" /></a>
        </div>

        <p className="text-gray-200">
          © {new Date().getFullYear()} MediSynthia. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

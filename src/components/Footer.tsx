// src/components/Footer.tsx
import Link from 'next/link';

const Footer = () => {
  return (
    <footer className="bg-[#2a2a2a] border-t border-gray-700">
      <div className="container mx-auto px-6 py-8 text-center text-gray-400">
        <p className="font-press-start text-lg mb-4">Flat<span className="text-yellow-400">Gamer</span></p>
        <div className="flex justify-center space-x-6 mb-4">
          <Link href="/about" className="hover:text-white transition-colors">About</Link>
          <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
          <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
          <Link href="/contact" className="hover:text-white transition-colors">Contact</Link>
        </div>
        <p className="text-sm">&copy; {new Date().getFullYear()} FlatGamer. All rights reserved. Built for the love of the game.</p>
      </div>
    </footer>
  );
};

export default Footer;
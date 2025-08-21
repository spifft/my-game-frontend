// src/components/Header.tsx
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';
import type { User } from '@supabase/supabase-js';
import { useRouter } from 'next/router';

const Header = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false); // State for dropdown
  const router = useRouter();

  useEffect(() => {
    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setUser(session?.user ?? null);
      setLoading(false);
    };
    getSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription?.unsubscribe();
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  return (
    <header className="sticky top-0 z-50 glass-card">
      <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
        <Link href="/" className="font-display text-2xl text-white hover:text-yellow-400 transition-colors">
          Flat<span className="text-yellow-400">Gamer</span>
        </Link>

        <div className="hidden md:flex items-center space-x-8">
          <div className="relative">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)} // Toggle dropdown state
              className="hover:text-yellow-400 transition-colors font-semibold flex items-center"
            >
              GAMES
              <svg className={`w-4 h-4 ml-1 transition-transform ${isMenuOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
            </button>
            {/* Show dropdown only if isMenuOpen is true */}
            {isMenuOpen && (
               <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-56 glass-card rounded-lg shadow-lg p-2 z-50">
                  <Link href="#" className="block w-full text-left px-4 py-2 text-sm text-gray-200 hover:bg-yellow-500 hover:text-gray-900 rounded-md transition-colors">Aether Squadron</Link>
                  <Link href="#" className="block w-full text-left px-4 py-2 text-sm text-gray-200 hover:bg-yellow-500 hover:text-gray-900 rounded-md transition-colors">Flat TD</Link>
                  <Link href="#" className="block w-full text-left px-4 py-2 text-sm text-gray-200 hover:bg-yellow-500 hover:text-gray-900 rounded-md transition-colors">Grid Conquest</Link>
                  <Link href="#" className="block w-full text-left px-4 py-2 text-sm text-gray-200 hover:bg-yellow-500 hover:text-gray-900 rounded-md transition-colors">Ninja Master</Link>
               </div>
            )}
          </div>
          <Link href="#leaderboards" className="hover:text-yellow-400 transition-colors font-semibold">LEADERBOARDS</Link>
          <Link href="#community" className="hover:text-yellow-400 transition-colors font-semibold">COMMUNITY</Link>
        </div>

        <div className="flex items-center space-x-4">
          {loading ? (
            <div className="h-[40px] w-[180px]" />
          ) : user ? (
            <>
              <Link href="/profile" className="hover:text-yellow-400 font-semibold transition-colors">Profile</Link>
              <button onClick={handleSignOut} className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-bold py-2 px-4 rounded-lg transition-colors">Log Out</button>
            </>
          ) : (
            <>
              <Link href="/auth" className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition-colors">LOG IN</Link>
              <Link href="/auth" className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-bold py-2 px-4 rounded-lg transition-colors">SIGN UP</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Header;
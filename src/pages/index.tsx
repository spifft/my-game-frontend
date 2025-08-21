// src/pages/index.tsx
import Link from 'next/link';
import Image from 'next/image';

const HomePage = () => {
  return (
    <>
      {/* Hero Section */}
      <section className="relative h-[60vh] min-h-[400px] flex items-center justify-center text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#1a1a1a]"></div>
        <div className="z-10 px-4">
          <h1 className="font-display text-4xl md:text-6xl text-white text-shadow-gold">
            PURE. 2D. SKILL.
          </h1>
          <p className="mt-4 text-lg md:text-xl max-w-2xl mx-auto text-gray-300">
            No fluff. No microtransactions. Just classic arcade action and the climb to the top of the leaderboards.
          </p>
          <Link href="/#games" className="mt-8 inline-block bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-display text-sm py-4 px-8 rounded-lg transition-transform transform hover:scale-105">
            PLAY NOW
          </Link>
        </div>
      </section>

      {/* Featured Games Section -- WITH ALL CARDS */}
      <section id="games" className="container mx-auto px-6 py-16">
        <h2 className="font-display text-3xl text-center mb-12 text-shadow-gold">Featured Games</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Game Card 1 */}
          <Link href="#" className="block group">
            <div className="glass-card h-full rounded-lg overflow-hidden transform hover:-translate-y-2 transition-transform duration-300">
              <Image src="https://placehold.co/600x400/3a3a3a/f5b800?text=Flat+TD" alt="Flat TD Game" width={600} height={400} className="w-full h-48 object-cover"/>
              <div className="p-6 flex flex-col"><h3 className="text-xl font-bold mb-2 text-white">Flat TD</h3><p className="text-gray-400 mb-4 text-sm flex-grow">Defend your base against waves of geometric foes in this strategic tower defense challenge.</p><div className="flex justify-between items-center mt-auto"><span className="text-xs font-semibold bg-gray-700 px-2 py-1 rounded">SINGLE-PLAYER</span><span className="bg-yellow-500 text-gray-900 font-bold text-sm py-2 px-4 rounded-md opacity-0 group-hover:opacity-100 transition-opacity">Play</span></div></div>
            </div>
          </Link>
          {/* Game Card 2 */}
          <Link href="#" className="block group">
            <div className="glass-card h-full rounded-lg overflow-hidden transform hover:-translate-y-2 transition-transform duration-300">
              <Image src="https://placehold.co/600x400/5a3a7a/f5f5f5?text=Grid+Conquest" alt="Grid Conquest Game" width={600} height={400} className="w-full h-48 object-cover"/>
              <div className="p-6 flex flex-col"><h3 className="text-xl font-bold mb-2 text-white">Grid Conquest</h3><p className="text-gray-400 mb-4 text-sm flex-grow">A turn-based strategy game of pure logic and foresight. Outsmart your opponent.</p><div className="flex justify-between items-center mt-auto"><span className="text-xs font-semibold bg-blue-700 px-2 py-1 rounded">MULTIPLAYER</span><span className="bg-yellow-500 text-gray-900 font-bold text-sm py-2 px-4 rounded-md opacity-0 group-hover:opacity-100 transition-opacity">Play</span></div></div>
            </div>
          </Link>
          {/* Game Card 3 */}
          <Link href="#" className="block group">
            <div className="glass-card h-full rounded-lg overflow-hidden transform hover:-translate-y-2 transition-transform duration-300">
              <Image src="https://placehold.co/600x400/7a5a3a/f5f5f5?text=Aether+Squadron" alt="Aether Squadron" width={600} height={400} className="w-full h-48 object-cover"/>
              <div className="p-6 flex flex-col"><h3 className="text-xl font-bold mb-2 text-white">Aether Squadron</h3><p className="text-gray-400 mb-4 text-sm flex-grow">Weave through impossible odds in this stylish vector-based shooter.</p><div className="flex justify-between items-center mt-auto"><span className="text-xs font-semibold bg-gray-700 px-2 py-1 rounded">SINGLE-PLAYER</span><span className="bg-yellow-500 text-gray-900 font-bold text-sm py-2 px-4 rounded-md opacity-0 group-hover:opacity-100 transition-opacity">Play</span></div></div>
            </div>
          </Link>
          {/* Game Card 4 */}
          <Link href="#" className="block group">
            <div className="glass-card h-full rounded-lg overflow-hidden transform hover:-translate-y-2 transition-transform duration-300">
              <Image src="https://placehold.co/600x400/3a7a5a/f5f5f5?text=Ninja+Master" alt="Ninja Master Game" width={600} height={400} className="w-full h-48 object-cover"/>
              <div className="p-6 flex flex-col"><h3 className="text-xl font-bold mb-2 text-white">Ninja Master</h3><p className="text-gray-400 mb-4 text-sm flex-grow">Master the shadows and the blade in this fast-paced action platformer.</p><div className="flex justify-between items-center mt-auto"><span className="text-xs font-semibold bg-gray-700 px-2 py-1 rounded">SINGLE-PLAYER</span><span className="bg-yellow-500 text-gray-900 font-bold text-sm py-2 px-4 rounded-md opacity-0 group-hover:opacity-100 transition-opacity">Play</span></div></div>
            </div>
          </Link>
        </div>
      </section>

      {/* Leaderboards Section */}
      <section id="leaderboards" className="bg-[#2a2a2a] py-16">
        <div className="container mx-auto px-6">
            <h2 className="font-display text-3xl text-center mb-12 text-shadow-gold">Top Ranks</h2>
            <div className="glass-card rounded-lg p-6 max-w-4xl mx-auto">
                <div className="flex justify-between items-center mb-4 border-b border-gray-600 pb-2">
                    <h3 className="text-xl font-bold text-yellow-400">Flat TD - High Score</h3>
                    <Link href="#" className="text-sm text-yellow-400 hover:underline">View All</Link>
                </div>
                <ul className="space-y-4">
                    <li className="flex items-center justify-between bg-gray-800/50 p-3 rounded-md">
                        <div className="flex items-center"><span className="font-display text-lg text-yellow-400 mr-4">1</span><Image src="https://placehold.co/40x40/f5b800/000000?text=A" alt="Avatar" width={40} height={40} className="w-10 h-10 rounded-full mr-4 border-2 border-yellow-400" /><span className="font-semibold text-white">ACE_PILOT</span></div><span className="font-bold text-lg text-white">9,876,540</span>
                    </li>
                    <li className="flex items-center justify-between p-3 rounded-md">
                        <div className="flex items-center"><span className="font-display text-lg text-gray-300 mr-4">2</span><Image src="https://placehold.co/40x40/cccccc/000000?text=V" alt="Avatar" width={40} height={40} className="w-10 h-10 rounded-full mr-4 border-2 border-gray-400" /><span className="font-semibold text-gray-300">VEX</span></div><span className="font-bold text-lg text-gray-300">9,123,450</span>
                    </li>
                    <li className="flex items-center justify-between p-3 rounded-md">
                        <div className="flex items-center"><span className="font-display text-lg text-amber-600 mr-4">3</span><Image src="https://placehold.co/40x40/d97706/000000?text=P" alt="Avatar" width={40} height={40} className="w-10 h-10 rounded-full mr-4 border-2 border-amber-600" /><span className="font-semibold text-gray-300">PIXELPUNISHER</span></div><span className="font-bold text-lg text-gray-300">8,765,430</span>
                    </li>
                </ul>
            </div>
        </div>
      </section>

      {/* Community / CTA Section */}
      <section id="community" className="container mx-auto px-6 py-20 text-center">
        <h2 className="font-display text-3xl mb-4 text-shadow-gold">Join the Grid</h2>
        <p className="text-lg max-w-2xl mx-auto mb-8 text-gray-300">
          Sign up to track your scores, challenge friends, and join a community that values skill over spectacle.
        </p>
        <Link href="/auth" className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-display text-sm py-4 px-8 rounded-lg transition-transform transform hover:scale-105">
          CREATE YOUR ACCOUNT
        </Link>
      </section>
    </>
  );
};

export default HomePage;
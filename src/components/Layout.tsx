// src/components/Layout.tsx
import Head from 'next/head';
import Header from './Header';
import Footer from './Footer';
import React from 'react';

type LayoutProps = {
  children: React.ReactNode;
};

const Layout = ({ children }: LayoutProps) => {
  // The classNames here are the foundation of your site's look.
  return (
    <div className="flex flex-col min-h-screen bg-[#1a1a1a] text-gray-200 font-sans">
      <Head>
        <title>FlatGamer - Retro Arcade & Modern Classics</title>
        <meta name="description" content="The ultimate hub for nerdy and classy 2D gamers." />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <Header />

      <main className="flex-grow">
        {children} {/* This is where your page content appears */}
      </main>

      <Footer />
    </div>
  );
};

export default Layout;
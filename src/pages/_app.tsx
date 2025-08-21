// src/pages/_app.tsx
import '@/styles/globals.css';
import type { AppProps } from 'next/app';
import { Inter } from 'next/font/google'; // Press_Start_2P has been removed
import Layout from '@/components/Layout';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

// The pressStart2P constant has been removed from this file

export default function App({ Component, pageProps }: AppProps) {
  // The pressStart2P.variable has been removed from the className below
  return (
    <div className={inter.variable}>
      <Layout>
        <Component {...pageProps} />
      </Layout>
    </div>
  );
}
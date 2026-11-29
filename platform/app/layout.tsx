import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import './readability.css';
import './workspace.css';
import './agency.css';
import './refresh.css';
import './products-and-hero.css';
import './page-openings.css';
import './product-refinement.css';
import './pricing.css';
import './immersive-hero.css';
import './journey-home.css';
import './see-it-work.css';
import './product-theatre.css';
import './response-text.css';
import './agent-workbench.css';
import './site-interactions.css';
import './motion-system.css';
import './currency.css';
import './feedback-board.css';
import './agents.css';
import './journey-stages.css';
import './journey-hero-live.css';
import './contact.css';
import './leak-finder.css';
// Last: phone fixes for the parts every public page shares.
import './public-phone.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

// Copy from Docs/Aksen-Labs-Messaging.md, identity adopted 26 November 2026.
export const metadata: Metadata = {
  title: 'Aksen Labs | Get found, trusted and chosen',
  description:
    'Aksen Labs looks after how customers find you, reach you and buy from you. Free assessment, fixed-price fixes, monthly proof.',
  openGraph: {
    title: 'Aksen Labs | More customers from the demand you already have',
    description:
      'We find where your business loses the most customers, fix it at a fixed price, and show you the numbers every month.',
    images: [
      {
        url: '/og.jpg',
        width: 1200,
        height: 630,
        alt: 'Aksen Labs workflow system',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Aksen Labs | More customers from the demand you already have',
    description:
      'We find where your business loses the most customers, fix it at a fixed price, and show you the numbers every month.',
    images: ['/og.jpg'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // suppressHydrationWarning: the admin writes data-rail onto <html> before the
  // first paint, so the sidebar is never drawn at the wrong width. React then
  // finds an attribute the server did not send and reports a mismatch for
  // something that is working exactly as intended.
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}

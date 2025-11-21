import type { Metadata } from 'next';
import './globals.css';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Toaster } from '@/components/ui/toaster';
import { FirebaseClientProvider } from '@/firebase';
import { CartProvider } from '@/context/cart-context';
import { NotificationProvider } from '@/context/notification-context';
import { WishlistProvider } from '@/context/wishlist-context';
import { WhatsAppButton } from '@/components/whatsapp-button';
import { SeedDatabase } from '@/lib/seed-db';

export const metadata: Metadata = {
  title: 'Kavithedal',
  description: 'Your one-stop shop for literary adventures.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400..900&family=PT+Sans:ital,wght@0,400;0,700;1,400;1,700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body antialiased">
        <FirebaseClientProvider>
          <SeedDatabase />
          <NotificationProvider>
            <WishlistProvider>
              <CartProvider>
                <div className="min-h-screen flex flex-col">
                  <Header />
                  <main className="flex-1">{children}</main>
                  <Footer />
                </div>
                <Toaster />
                <WhatsAppButton />
              </CartProvider>
            </WishlistProvider>
          </NotificationProvider>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}

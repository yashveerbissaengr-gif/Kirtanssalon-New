import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { cn } from "../lib/utils";
import { Navbar } from "../components/ui/Navbar";
import { Footer } from "../components/ui/Footer";
import { Toaster } from "sonner";

const inter = Inter({ 
  subsets: ["latin"],
  variable: "--font-inter",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
});

export const metadata: Metadata = {
  title: "The Kirtan's Salon | Nagpur's Premier Neo-Luxury Grooming",
  description: "Experience high-end grooming at The Kirtan's Salon in Nagpur. Specialized in editorial haircuts, beard sculpting, and luxury skin treatments. Book your priority K-Token today.",
  keywords: ["Salon in Nagpur", "Luxury Grooming Nagpur", "Kirtans Salon", "Best Haircut Nagpur", "Editorial Haircut", "Nagpur Grooming Sanctuary"],
  authors: [{ name: "asbrothermountain" }],
  openGraph: {
    title: "The Kirtan's Salon | Neo-Luxury Grooming",
    description: "Nagpur's high-fashion grooming sanctuary.",
    url: "https://kirtanssalon.in",
    siteName: "The Kirtan's Salon",
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "The Kirtan's Salon | Nagpur's Neo-Luxury Grooming",
    description: "The high-fashion grooming sanctuary in Nagpur.",
    creator: "@asbrothermountain",
  },
  alternates: {
    canonical: "https://kirtanssalon.in",
  },
  verification: {
    google: "google-site-verification-placeholder",
  },
  category: "Beauty & Grooming",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className="scroll-smooth">
      <body
        className={cn(
          "min-h-screen bg-brand-cream text-brand-forest font-sans antialiased",
          inter.variable,
          playfair.variable
        )}
      >
        <div className="fixed inset-0 pointer-events-none opacity-[0.03] z-[9999] bg-[url('https://www.transparenttextures.com/patterns/natural-paper.png')]" />
        <Navbar />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "HairSalon",
              "name": "The Kirtan's Salon",
              "image": "https://kirtanssalon.in/logo.png",
              "@id": "https://kirtanssalon.in",
              "url": "https://kirtanssalon.in",
              "telephone": "+918830002443",
              "address": {
                "@type": "PostalAddress",
                "streetAddress": "Shop no 2, Netaji Nagar",
                "addressLocality": "Nagpur",
                "postalCode": "440001",
                "addressRegion": "Maharashtra",
                "addressCountry": "IN"
              },
              "geo": {
                "@type": "GeoCoordinates",
                "latitude": 21.1458,
                "longitude": 79.0882
              },
              "openingHoursSpecification": {
                "@type": "OpeningHoursSpecification",
                "dayOfWeek": [
                  "Monday",
                  "Tuesday",
                  "Wednesday",
                  "Thursday",
                  "Friday",
                  "Saturday",
                  "Sunday"
                ],
                "opens": "09:00",
                "closes": "21:00"
              },
              "priceRange": "₹₹",
              "aggregateRating": {
                "@type": "AggregateRating",
                "ratingValue": "4.9",
                "reviewCount": "128"
              }
            })
          }}
        />
        <main className="relative flex flex-col items-center pt-32 md:pt-40">
          {children}
        </main>
        <Footer />
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}

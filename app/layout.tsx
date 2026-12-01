import "./globals.css";
import ChristmasSleigh from "./components/ChristmasSleigh";
import { CHRISTMAS_ENABLED } from "./christmas-config";

export const metadata = {
  title: "Threads of Calm",
  description: "Handcrafted crochet creations and home décor.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        {children}
        {/* CHRISTMAS ANIMATIONS START */}
        {CHRISTMAS_ENABLED && (
          <>
            <div className="christmas-snow christmas-snow--light" aria-hidden="true" />
            <div className="christmas-snow christmas-snow--steady" aria-hidden="true" />
            <div className="christmas-snow christmas-snow--close" aria-hidden="true" />
            <ChristmasSleigh />
          </>
        )}
        {/* CHRISTMAS ANIMATIONS END */}
      </body>
    </html>
  );
}
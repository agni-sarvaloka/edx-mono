import "./globals.css";
import { ReactNode } from "react";
import { Plus_Jakarta_Sans } from "next/font/google";
import { EdxSiteFooter } from "../../shared/EdxSiteFooter";
import { FeedbackProvider } from "../../shared/FeedbackProvider";
import { UtilityTopBar } from "../../shared/UtilityTopBar";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
});

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className={`${plusJakarta.variable} edx-with-utility-chrome edx-wireframe-topbar`}>
        <UtilityTopBar />
        <FeedbackProvider>
          <div className="edxChromeStack">
            <div className="edxMainViewport">
              {children}
              <EdxSiteFooter />
            </div>
          </div>
        </FeedbackProvider>
      </body>
    </html>
  );
}

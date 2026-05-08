import "./globals.css";
import { ReactNode } from "react";
import { EdxSiteFooter } from "../../shared/EdxSiteFooter";
import { FeedbackProvider } from "../../shared/FeedbackProvider";
import { UtilityTopBar } from "../../shared/UtilityTopBar";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="edx-with-utility-chrome edx-wireframe-topbar">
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

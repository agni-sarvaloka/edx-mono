"use client";

import { FiGithub, FiLinkedin, FiTwitter } from "react-icons/fi";
import "./edxSiteFooter.css";

const docsUrl = (typeof process !== "undefined" && process.env.NEXT_PUBLIC_DOCS_URL?.trim()) || "http://localhost:3005";
const consoleUrl =
  (typeof process !== "undefined" && process.env.NEXT_PUBLIC_CONSOLE_URL?.trim()) || "http://localhost:3001";
const protocolUrl =
  (typeof process !== "undefined" && process.env.NEXT_PUBLIC_EDX_PROTOCOL_URL?.trim()) || "http://localhost:3010";
const aboutUrl =
  (typeof process !== "undefined" && process.env.NEXT_PUBLIC_ABOUT_URL?.trim()) || "http://localhost:3010/about";

const social = [
  { label: "EDX on GitHub", href: "https://github.com/topics/open-source", Icon: FiGithub },
  { label: "EDX updates on X", href: "https://twitter.com", Icon: FiTwitter },
  { label: "EDX on LinkedIn", href: "https://linkedin.com", Icon: FiLinkedin },
];

export function EdxSiteFooter() {
  const year = typeof Date !== "undefined" ? new Date().getFullYear() : "2026";

  return (
    <footer className="edxSiteFooter" role="contentinfo" aria-label="EDX footer">
      <div className="edxSiteFooterInner">
        <div className={`edxFooterRow edxFooterRowSplit`}>
          <nav aria-label="Footer quicklinks">
            <ul className="edxFooterNav">
              <li>
                <a href="#status">Status</a>
              </li>
              <li>
                <a href={docsUrl}>Documentation</a>
              </li>
              <li>
                <a href={protocolUrl}>Protocol</a>
              </li>
              <li>
                <a href={aboutUrl}>About Us</a>
              </li>
              <li>
                <a href="#privacy">Privacy</a>
              </li>
              <li>
                <a href="#terms">Terms</a>
              </li>
            </ul>
          </nav>
          <div className="edxFooterSocial" aria-label="Social media">
            {social.map(({ label, href, Icon }) => (
              <a key={label} href={href} aria-label={label} target="_blank" rel="noreferrer noopener">
                <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
        <div>
          <p className="edxFooterKicker">Platform</p>
          <nav aria-label="Platform quick access">
            <ul className="edxFooterNav">
              <li>
                <a href={protocolUrl}>EDX Protocol</a>
              </li>
              <li>
                <a href={consoleUrl}>Developer Console</a>
              </li>
            </ul>
          </nav>
        </div>
        <div className="edxFooterMeta">© {year} EDX. Reference kit — subject to governance process.</div>
      </div>
    </footer>
  );
}

"use client";

import Link from "next/link";

type ProfileAvatarLinkProps = {
  href?: string;
};

export function ProfileAvatarLink({ href = "/profile" }: ProfileAvatarLinkProps) {
  return (
    <Link href={href} className="headerAvatar" aria-label="Profile and settings" title="Profile & settings">
      <span className="headerAvatarInner" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="16" height="16">
          <circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="M4 21c2-6 14-6 16 0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </span>
    </Link>
  );
}

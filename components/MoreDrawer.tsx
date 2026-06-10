"use client";

import type { PageId } from "@/lib/pages";
import { DRAWER_PAGES } from "@/lib/pages";
import Link from "next/link";

interface MoreDrawerProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (id: PageId) => void;
}

export default function MoreDrawer({ open, onClose, onNavigate }: MoreDrawerProps) {
  if (!open) return null;

  return (
    <>
      <div className="drawer-backdrop" onClick={onClose} aria-hidden="true" />
      <div className="drawer" role="dialog" aria-label="More options">
        {DRAWER_PAGES.map((p) => (
          <button
            key={p.id}
            type="button"
            className="drawer-item"
            onClick={() => {
              onNavigate(p.id);
              onClose();
            }}
          >
            {p.label}
          </button>
        ))}
        <Link href="/privacy" className="drawer-item" onClick={onClose} style={{ display: "block" }}>
          Privacy Policy
        </Link>
        <Link href="/terms" className="drawer-item" onClick={onClose} style={{ display: "block" }}>
          Terms of Service
        </Link>
      </div>
    </>
  );
}

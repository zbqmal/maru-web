"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import type { AuthUser } from "@/lib/api/auth";
import Sidebar from "./sidebar";
import TopNav from "./top-nav";

interface AppShellProps {
  children: React.ReactNode;
  currentUser: AuthUser;
}

const AppShell = ({ children, currentUser }: AppShellProps) => {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const closeMobileNav = () => setMobileNavOpen(false);

  useEffect(() => {
    if (!mobileNavOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileNavOpen(false);
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [mobileNavOpen]);

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-background">
      {/* Desktop: persistent sidebar */}
      <Sidebar currentUser={currentUser} className="hidden md:flex" />

      {/* Mobile: sidebar as a drawer */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-40 md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="메뉴"
        >
          <div
            className="absolute inset-0 bg-black/40"
            onClick={closeMobileNav}
            aria-hidden="true"
          />
          <div className="relative h-full w-64 max-w-[85vw] shadow-xl">
            <Sidebar currentUser={currentUser} className="w-full" onNavigate={closeMobileNav} />
            <button
              type="button"
              aria-label="메뉴 닫기"
              onClick={closeMobileNav}
              className="absolute right-2 top-4 rounded-lg p-2 text-muted-foreground hover:bg-surface-muted"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <TopNav currentUser={currentUser} onOpenMenu={() => setMobileNavOpen(true)} />
        <main className="flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
};

export default AppShell;

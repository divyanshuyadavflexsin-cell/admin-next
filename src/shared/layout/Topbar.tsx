"use client";

import { Menu } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { HOME_PATH } from "@/core/auth";
import { ThemeToggle } from "@/core/theme/ThemeToggle";
import { CountrySwitcher } from "./CountrySwitcher";
import { FullscreenButton } from "./FullscreenButton";
import { useLayoutStore } from "./layoutStore";
import { UserMenu } from "./UserMenu";
import { cn } from "@/shared/utils/cn";

export function Topbar() {
  const { collapsed, toggleCollapsed, setMobileOpen, mobileOpen } = useLayoutStore();

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex h-[var(--header-height)] items-center border-b border-border bg-header shadow-card">
      {/* The logo has a white wordmark, so it always sits on the sidebar color (as in Angular). */}
      <div
        className={cn(
          "flex h-full items-center overflow-hidden bg-sidebar transition-[width] duration-200",
          collapsed ? "lg:w-[var(--sidebar-collapsed-width)]" : "lg:w-[var(--sidebar-width)]",
        )}
      >
        <Link
          href={HOME_PATH}
          className={cn(
            "shrink-0 px-5",
            collapsed && "lg:ml-[17px] lg:w-9 lg:overflow-hidden lg:px-0",
          )}
        >
          <Image
            src="/images/db-logo.png"
            alt="Pantheia"
            width={110}
            height={53}
            priority
            className="h-10 w-auto max-w-none"
          />
        </Link>
      </div>
      <button
        type="button"
        aria-label="Toggle menu"
        onClick={() =>
          window.matchMedia("(min-width: 1024px)").matches
            ? toggleCollapsed()
            : setMobileOpen(!mobileOpen)
        }
        className="ml-2 inline-flex size-10 items-center justify-center rounded-md text-header-foreground hover:bg-surface-muted"
      >
        <Menu className="size-5" />
      </button>
      <div className="ml-auto flex items-center gap-1 pr-4">
        <CountrySwitcher />
        <FullscreenButton />
        <ThemeToggle />
        <UserMenu />
      </div>
    </header>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bot,
  FileText,
  LayoutDashboard,
  Radar,
  type LucideIcon
} from "lucide-react";
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

const navItems: NavItem[] = [
  {
    href: "/",
    label: "机会总览",
    icon: LayoutDashboard
  },
  {
    href: "/opportunities/repofix-agent",
    label: "机会详情",
    icon: Radar
  },
  {
    href: "/agent-builder?opportunity=repofix-agent",
    label: "方案生成",
    icon: Bot
  },
  {
    href: "/report?opportunity=repofix-agent",
    label: "产品报告",
    icon: FileText
  }
];

export function MainNav() {
  const pathname = usePathname();

  return (
    <nav className="hidden items-center gap-0.5 rounded-full border border-zinc-200/80 bg-zinc-100/60 p-0.5 md:flex">
      {navItems.map((item) => {
        const Icon = item.icon;
        const itemPath = item.href.split("?")[0];
        const isActive =
          itemPath === "/"
            ? pathname === "/"
            : pathname.startsWith(itemPath) ||
              (itemPath.includes("/opportunities/") &&
                pathname.startsWith("/opportunities/"));

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex min-h-8 shrink-0 items-center gap-1.5 rounded-full border border-transparent px-3 text-xs font-medium text-zinc-500 transition-all duration-300 hover:bg-white/90 hover:text-zinc-950",
              isActive &&
                "border-zinc-200/80 bg-white/95 text-zinc-950 shadow-sm"
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

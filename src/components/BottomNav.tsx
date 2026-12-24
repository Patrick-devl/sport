"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Utensils, Dumbbell, Scale, History } from "lucide-react";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Accueil", icon: Home },
  { href: "/repas", label: "Repas", icon: Utensils },
  { href: "/training", label: "Training", icon: Dumbbell },
  { href: "/poids", label: "Poids", icon: Scale },
  { href: "/parcours", label: "Parcours", icon: History },
];

export function BottomNav() {
  const pathname = usePathname();

  if (pathname === "/") return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-slate-800/80 bg-slate-950/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-md items-center justify-around px-2 py-2">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-1 flex-col items-center gap-1 rounded-xl px-2 py-1.5 text-xs font-semibold transition-all ${
                isActive
                  ? "bg-emerald-500/15 text-emerald-400 shadow-[0_0_16px_rgba(16,185,129,0.18)]"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Icon className="h-5 w-5" strokeWidth={isActive ? 2.5 : 1.9} />
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

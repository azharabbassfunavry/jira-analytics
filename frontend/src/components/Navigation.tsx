"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";

export default function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="flex space-x-4">
      <Link
        href="/"
        className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
          pathname === "/"
            ? "bg-blue-600/90 text-white shadow-lg"
            : "text-slate-300 hover:text-white hover:bg-slate-700/50 hover:shadow-md"
        }`}
      >
        UPLOAD FILES
      </Link>
      <Link
        href="/stats"
        className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
          pathname === "/stats"
            ? "bg-blue-600/90 text-white shadow-lg"
            : "text-slate-300 hover:text-white hover:bg-slate-700/50 hover:shadow-md"
        }`}
      >
        JIRA STATS
      </Link>
      <Link
        href="/data"
        className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
          pathname === "/data"
            ? "bg-blue-600/90 text-white shadow-lg"
            : "text-slate-300 hover:text-white hover:bg-slate-700/50 hover:shadow-md"
        }`}
      >
        JIRA DATA
      </Link>
      
    </nav>
  );
}

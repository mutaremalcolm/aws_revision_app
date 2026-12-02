"use client";

import { FaMoon, FaSun } from "react-icons/fa";
import { useTheme } from "next-themes";
import Image from "next/image";
import Link from "next/link";

export default function Header() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <header className="border-b-2 border-[#545b63] bg-white text-black shadow-lg dark:bg-[#232e3d] dark:text-white">
      <nav className="container flex min-w-full items-center justify-between px-4 py-2">
        <Link href="/" className="flex items-center space-x-2 text-xl font-bold">
          <Image
            src="/aws360logo.png"
            alt="AWS 360 Logo"
            width={40}
            height={40}
            className="h-auto w-10"
          />
          <span>AWS 360</span>
        </Link>

        <div className="flex items-center space-x-4">
          <button
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
            className="ml-4 rounded-lg bg-gray-200 text-gray-800 transition-all duration-300 hover:bg-gray-300 focus:outline-none dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
            aria-label="Toggle Dark Mode"
          >
            <FaMoon className="dark:hidden" />
            <FaSun className="hidden dark:block" />
          </button>
        </div>
      </nav>
    </header>
  );
}
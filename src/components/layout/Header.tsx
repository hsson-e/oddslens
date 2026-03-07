'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useTheme } from 'next-themes';
import { Search, Sun, Moon, X } from 'lucide-react';
import { Input } from '@/components/ui/input';

export default function Header() {
  const { theme, setTheme } = useTheme();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
        {/* Logo */}
        <Link
          href="/"
          className="shrink-0 text-xl font-bold tracking-tight text-foreground"
        >
          Odds<span className="text-[#6366F1]">Lens</span>
        </Link>

        {/* Desktop search */}
        <div className="hidden flex-1 justify-center px-8 md:flex">
          <div className="relative w-full max-w-md">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search markets..."
              className="pl-9"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Mobile search overlay */}
        {searchOpen && (
          <div className="absolute inset-0 z-50 flex h-14 items-center gap-2 bg-background px-4 md:hidden">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search markets..."
                className="pl-9"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoFocus
              />
            </div>
            <button
              onClick={() => setSearchOpen(false)}
              className="rounded-md p-2 text-muted-foreground hover:text-foreground"
            >
              <X className="size-5" />
            </button>
          </div>
        )}

        {/* Right side actions */}
        <div className="flex items-center gap-2">
          {/* Mobile search toggle */}
          <button
            onClick={() => setSearchOpen(true)}
            className="rounded-md p-2 text-muted-foreground hover:text-foreground md:hidden"
            aria-label="Open search"
          >
            <Search className="size-5" />
          </button>

          {/* Theme toggle */}
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="rounded-md p-2 text-muted-foreground hover:text-foreground"
            aria-label="Toggle theme"
          >
            <Sun className="hidden size-5 dark:block" />
            <Moon className="block size-5 dark:hidden" />
          </button>
        </div>
      </div>
    </header>
  );
}

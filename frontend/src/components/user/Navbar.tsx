'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingBag, User, Menu, Search, Heart, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/context/CartContext';
import { cn } from '@/lib/utils';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetClose
} from "@/components/ui/sheet";
import { Logo } from '../shared/Logo';
import { useState, useEffect } from 'react';
import { getStoreSettings } from '@/lib/api';

type StoreSettings = {
  services: {
      pod: boolean;
  };
};

const navLinksData = [
  { href: '/', label: 'Home' },
  { href: '/products', label: 'Shop' },
  { href: '/categories', label: 'Categories' },
  { href: '/custom', label: 'Custom', requiresPod: true },
];

const mobileNavLinksData = [
  ...navLinksData,
  { href: '/cart', label: 'Cart', requiresPod: false },
  { href: '/account/wishlist', label: 'Wishlist', requiresPod: false },
];


export function Navbar() {
  const pathname = usePathname();
  const { cartCount } = useCart();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [settings, setSettings] = useState<StoreSettings | null>(null);

  useEffect(() => {
    const fetchSettings = async () => {
        const storeSettings = await getStoreSettings();
        setSettings(storeSettings);
    }
    fetchSettings();
  }, []);

  const navLinks = navLinksData.filter(link => {
    if (link.requiresPod) {
      return settings?.services?.pod;
    }
    return true;
  });

  const mobileNavLinks = mobileNavLinksData.filter(link => {
    if (link.requiresPod) {
      return settings?.services?.pod;
    }
    return true;
  });

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur-sm">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          
          {/* Mobile Menu Trigger & Logo */}
          <div className="flex items-center lg:hidden">
            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="h-6 w-6" />
                  <span className="sr-only">Toggle Menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[80%] max-w-sm">
                 <div className="p-6 border-b">
                    <SheetClose asChild>
                      <Logo />
                    </SheetClose>
                  </div>
                  <nav className="flex flex-col space-y-2 p-4">
                    {mobileNavLinks.map((link) => (
                      <SheetClose asChild key={link.href}>
                         <Link
                          href={link.href}
                          className={cn(
                            'block rounded-md px-4 py-3 text-base font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground',
                            pathname === link.href && 'bg-accent text-accent-foreground'
                          )}
                        >
                          {link.label}
                        </Link>
                      </SheetClose>
                    ))}
                  </nav>
              </SheetContent>
            </Sheet>
          </div>

          <div className="lg:hidden">
            <Logo />
          </div>

          {/* Desktop Logo */}
          <div className="hidden lg:flex lg:flex-1 lg:items-center">
            <Logo />
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex lg:gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'text-sm font-semibold tracking-wide text-foreground/60 transition-colors hover:text-foreground underline-slide',
                  pathname === link.href && 'text-foreground'
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex flex-1 items-center justify-end gap-2 sm:gap-4">
             <Button variant="ghost" size="icon" className="hidden lg:inline-flex">
                <Search className="h-5 w-5" />
                <span className="sr-only">Search</span>
            </Button>
             <Button asChild variant="ghost" size="icon" className="hidden lg:inline-flex">
                <Link href="/account/wishlist">
                    <Heart className="h-5 w-5" />
                    <span className="sr-only">Wishlist</span>
                </Link>
            </Button>
            <Button asChild variant="ghost" size="icon" className="relative">
              <Link href="/cart">
                <ShoppingBag className="h-5 w-5" />
                <span className="sr-only">Shopping Cart</span>
                {cartCount > 0 && (
                  <span className="absolute top-0 right-0 flex h-4 w-4 -translate-y-1/2 translate-x-1/2 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                    {cartCount}
                  </span>
                )}
              </Link>
            </Button>
            <Button asChild variant="ghost" size="icon">
                <Link href="/account">
                    <User className="h-5 w-5" />
                    <span className="sr-only">Account</span>
                </Link>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}

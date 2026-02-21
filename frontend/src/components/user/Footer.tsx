import Link from "next/link";
import { Facebook, Instagram, Twitter } from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const footerLinks = [
  {
    title: 'Shop',
    links: [
      { title: 'Streetwear', href: '/products?category=streetwear' },
      { title: 'Hoodies', href: '/products?category=hoodies' },
      { title: 'Custom', href: '/custom' },
      { title: 'All Products', href: '/products' },
    ],
  },
  {
    title: 'Company',
    links: [
      { title: 'About Us', href: '/about' },
      { title: 'Contact Us', href: '/contact' },
      { title: 'Support', href: '/support' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { title: 'Privacy Policy', href: '/privacy' },
      { title: 'Terms of Service', href: '/terms' },
      { title: 'Return Policy', href: '/returns' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t bg-secondary/50">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 py-16">
          <div className="col-span-2 md:col-span-4 lg:col-span-2">
            <Logo />
            <p className="mt-4 text-sm text-muted-foreground max-w-xs">
              Define your style with unique streetwear that tells your story. Premium quality for the bold and creative.
            </p>
             <form className="mt-6 flex w-full max-w-sm items-center gap-2">
              <Input type="email" placeholder="Enter your email" className="flex-1 bg-background" />
              <Button type="submit">Subscribe</Button>
            </form>
          </div>

          {footerLinks.map((section) => (
            <div key={section.title}>
              <h3 className="text-sm font-semibold tracking-wider uppercase">{section.title}</h3>
              <ul className="mt-4 space-y-3">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-sm text-muted-foreground hover:text-primary transition-colors">
                      {link.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        
        <div className="flex flex-col md:flex-row items-center justify-between border-t py-6">
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} zeweux. All rights reserved.
          </p>
          <div className="flex items-center gap-4 mt-4 md:mt-0">
            <Link href="#" aria-label="Instagram" className="text-muted-foreground hover:text-primary transition-colors"><Instagram size={20} /></Link>
            <Link href="#" aria-label="Facebook" className="text-muted-foreground hover:text-primary transition-colors"><Facebook size={20} /></Link>
            <Link href="#" aria-label="Twitter" className="text-muted-foreground hover:text-primary transition-colors"><Twitter size={20} /></Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

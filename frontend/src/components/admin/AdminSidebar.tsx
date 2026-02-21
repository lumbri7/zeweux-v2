'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from '@/components/ui/sidebar';
import {
  Home,
  Package,
  Users,
  ShoppingCart,
  BadgePercent,
  Ticket,
  Settings,
  LayoutGrid,
  Palette,
  FileText,
  Truck,
  DollarSign,
  Globe,
  Megaphone,
  Tags,
  Gift,
} from 'lucide-react';
import { Logo } from '@/components/shared/Logo';

export const menuItems = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: Home },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { href: '/admin/pod-orders', label: 'POD Orders', icon: Truck },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/categories', label: 'Categories', icon: LayoutGrid },
  { href: '/admin/customers', label: 'Customers', icon: Users },
  { href: '/admin/sales', label: 'Sales', icon: DollarSign },
  { href: '/admin/discounts', label: 'Discounts', icon: BadgePercent },
  { href: '/admin/coupons', label: 'Coupons', icon: Ticket },
  { href: '/admin/offers', label: 'Offers', icon: Gift },
  { href: '/admin/tickets', label: 'Tickets', icon: FileText },
  { href: '/admin/pod-pricing', label: 'POD Pricing', icon: Palette },
  { href: '/admin/cms/homepage', label: 'Homepage CMS', icon: Home },
  { href: '/admin/cms/announcements', label: 'Announcements', icon: Megaphone },
  { href: '/admin/cms/product-tags', label: 'Product Tags', icon: Tags },
  { href: '/admin/cms/legal', label: 'Legal Pages', icon: FileText },
  { href: '/admin/cms/site-settings', label: 'Site Settings', icon: Globe },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <>
      <SidebarHeader>
        <Logo />
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {menuItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname.startsWith(item.href)}
                className="justify-start"
              >
                <Link href={item.href}>
                  <item.icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              isActive={pathname.startsWith('/admin/settings')}
              className="justify-start"
            >
              <Link href="/admin/settings">
                <Settings className="h-4 w-4" />
                <span>Settings</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </>
  );
}

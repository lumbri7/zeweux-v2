'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  User,
  Package,
  Heart,
  LogOut,
  MapPin,
  Loader2,
  ShoppingCart,
  LifeBuoy
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Card, CardContent } from '../ui/card';

const sidebarNavItems = [
  {
    title: "Profile",
    href: "/account",
    icon: User
  },
  {
    title: "Orders",
    href: "/account/orders",
    icon: Package
  },
  {
    title: "Addresses",
    href: "/account/addresses",
    icon: MapPin
  },
  {
    title: "Wishlist",
    href: "/account/wishlist",
    icon: Heart
  },
  {
    title: "Cart",
    href: "/cart",
    icon: ShoppingCart
  },
  {
    title: "Help Centre",
    href: "/support",
    icon: LifeBuoy
  },
]

export function AccountSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, isLoading } = useAuth();
  
  const handleLogout = async () => {
    if (!user) return;
    await logout();
    router.push('/');
  };
  
  const dummyUser = {
    displayName: 'Zeweux User',
    email: 'user@zeweux.com',
    photoURL: 'https://i.pravatar.cc/150?u=user@zeweux.com'
  };

  const displayUser = user || dummyUser;
  const userInitial = displayUser?.displayName ? displayUser.displayName.charAt(0).toUpperCase() : '?';

  if (isLoading) {
    return (
        <Card>
            <CardContent className="p-6 flex justify-center items-center">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </CardContent>
        </Card>
    )
  }

  return (
    <div className="space-y-6">
        {user && (
        <Card>
            <CardContent className="p-4 flex items-center gap-4">
                <Avatar className="h-14 w-14">
                    <AvatarFallback className="text-2xl font-semibold">{userInitial}</AvatarFallback>
                </Avatar>
                 <div>
                    <h2 className="font-semibold text-lg">{user.displayName}</h2>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                </div>
            </CardContent>
        </Card>
        )}
        <Card>
            <CardContent className="p-2">
                <nav className="flex flex-col space-y-1">
                    {sidebarNavItems.map((item) => (
                    <Button
                        key={item.href}
                        asChild
                        variant="ghost"
                        className={cn(
                        "w-full justify-start",
                        pathname === item.href && "bg-accent text-accent-foreground"
                        )}
                    >
                        <Link href={item.href}>
                            <item.icon className="mr-2 h-4 w-4" />
                            {item.title}
                        </Link>
                    </Button>
                    ))}
                     <Button variant="ghost" className="w-full justify-start text-red-500 hover:text-red-500 hover:bg-red-500/10" onClick={handleLogout} disabled={!user}>
                        <LogOut className="mr-2 h-4 w-4" />
                        Logout
                    </Button>
                </nav>
            </CardContent>
        </Card>
    </div>
  )
}

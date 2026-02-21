'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription
} from '@/components/ui/card';
import { Heart, Loader2 } from 'lucide-react';
import { ProductCard } from '@/components/user/ProductCard';
import { getProducts } from '@/lib/api';
import { useEffect, useState } from 'react';
import type { Product } from '@/lib/types';

export default function AccountWishlistPage() {
    // In a real app, wishlist items would be fetched for the current user.
    // Here we'll show a few products as a placeholder for the concept.
    const [wishlistItems, setWishlistItems] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchWishlist = async () => {
            setIsLoading(true);
            // BACKEND_REPLACE: Fetch actual wishlist items from an API
            const products = await getProducts({ limit: 4 });
            setWishlistItems(products);
            setIsLoading(false);
        };
        fetchWishlist();
    }, []);
    
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Heart /> My Wishlist</CardTitle>
        <CardDescription>Your saved items for later.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
            <div className="flex justify-center items-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        ) : wishlistItems.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {wishlistItems.map(product => (
                    <ProductCard key={product.id} product={product} />
                ))}
            </div>
        ) : (
             <div className="text-center py-12 border-2 border-dashed rounded-lg">
                <Heart className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold">Your wishlist is empty</h3>
                <p className="mt-1 text-sm text-muted-foreground">Start adding items you love!</p>
            </div>
        )}
      </CardContent>
    </Card>
  );
}

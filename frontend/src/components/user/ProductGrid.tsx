'use client';

import { useSearchParams } from 'next/navigation';
import { getProducts } from '@/lib/api';
import { ProductCard } from './ProductCard';
import { Skeleton } from '../ui/skeleton';
import { Suspense, useEffect, useState } from 'react';
import type { Product } from '@/lib/types';

function ProductGridContent() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      setIsLoading(true);
      const categorySlugs = searchParams.getAll('category');
      const sizes = searchParams.getAll('size');
      const colors = searchParams.getAll('color');
      const sortBy = searchParams.get('sort') as any || 'trending';
      const maxPrice = searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined;

      const fetchedProducts = await getProducts({
        categorySlugs,
        sizes,
        colors,
        sort: sortBy,
        maxPrice
      });
      setProducts(fetchedProducts);
      setIsLoading(false);
    };

    fetchProducts();
  }, [searchParams]);

  if (isLoading) {
    return <ProductGridSkeleton />;
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-16 col-span-full">
        <h2 className="text-2xl font-semibold">No Products Found</h2>
        <p className="text-muted-foreground mt-2">Try adjusting your filters.</p>
      </div>
    );
  }

  return (
    <>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </>
  );
}

function ProductGridSkeleton() {
    return (
        <>
            {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="space-y-2">
                    <Skeleton className="aspect-[3/4] w-full" />
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-5 w-2/3" />
                    <Skeleton className="h-6 w-1/4" />
                </div>
            ))}
        </>
    )
}

export function ProductGrid() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Suspense fallback={<ProductGridSkeleton/>}>
            <ProductGridContent />
        </Suspense>
    </div>
  );
}

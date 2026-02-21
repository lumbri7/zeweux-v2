'use client';

import { Suspense } from 'react';
import { ProductGrid } from '@/components/user/ProductGrid';
import { Button } from '@/components/ui/button';
import { Filter, X } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { ProductFilters } from '@/components/user/ProductFilters';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { Badge } from '@/components/ui/badge';

function FilterPills() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const pathname = usePathname();

    const filters = Array.from(searchParams.entries())
        .filter(([key]) => key !== 'sort' && key !== 'maxPrice');

    if (filters.length === 0) return null;

    const removeFilter = (key: string, value: string) => {
        const params = new URLSearchParams(searchParams.toString());
        const values = params.getAll(key);
        if (values.length > 1) {
            const newValues = values.filter(v => v !== value);
            params.delete(key);
            newValues.forEach(v => params.append(key, v));
        } else {
            params.delete(key);
        }
        router.push(pathname + '?' + params.toString());
    };

    return (
        <div className="flex flex-wrap gap-2 mb-4">
            {filters.map(([key, value]) => (
                <Badge key={`${key}-${value}`} variant="secondary" className="capitalize flex items-center gap-1">
                    <span>{key}: </span>
                    <span className="font-semibold">{value}</span>
                    <button onClick={() => removeFilter(key, value)} className="ml-1 rounded-full p-0.5 hover:bg-background/50">
                        <X className="h-3 w-3" />
                    </button>
                </Badge>
            ))}
        </div>
    );
}

export default function ProductsPage() {
  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <header className="py-12 text-left">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
                <h1 className="text-2xl font-extrabold tracking-tight">All Products</h1>
                <p className="mt-2 text-lg text-muted-foreground">Find your next favorite piece from our entire collection.</p>
            </div>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" className="w-full md:w-auto">
                    <Filter className="mr-2 h-4 w-4" />
                    Filters
                </Button>
              </SheetTrigger>
              <SheetContent className="flex flex-col">
                <SheetHeader>
                  <SheetTitle>Filter Products</SheetTitle>
                </SheetHeader>
                <ProductFilters />
              </SheetContent>
            </Sheet>
        </div>
      </header>

      <main className="pb-16">
          <Suspense>
            <FilterPills />
          </Suspense>
          <ProductGrid />
      </main>
    </div>
  );
}

'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { PlusCircle, MoreHorizontal, Search, Package, CheckCircle, XCircle, Star, Download, Loader2 } from 'lucide-react';
import { getAdminProducts as fetchProducts } from '@/lib/api';
import { Currency } from '@/components/shared/Currency';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import type { Product } from '@/lib/types';
import { StatCard } from '@/components/admin/dashboard/StatCard';
import { cn } from '@/lib/utils';
import { exportToXLSX } from '@/lib/xlsx';

export default function ProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState('Total Products');

  useEffect(() => {
    const loadProducts = async () => {
      setIsLoading(true);
      const fetchedProducts = await fetchProducts();
      setProducts(fetchedProducts);
      setIsLoading(false);
    };
    loadProducts();
  }, []);

  const toggleProductStatus = async (productId: string) => {
    const newStatus = products.find(p => p.id === productId)?.status === 'active' ? 'inactive' : 'active';
    
    try {
      const BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');
      const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null;
      
      const res = await fetch(`${BASE}/admin/products/${productId}/status`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        setProducts(products.map(p => 
          p.id === productId 
            ? { ...p, status: newStatus } 
            : p
        ));
      } else {
        alert('Failed to update product status');
      }
    } catch (error) {
      alert('Network error while updating product status');
    }
  };

  const statCounts = useMemo(() => {
    return {
      'Total Products': products.length,
      'Active': products.filter(p => p.status === 'active').length,
      'Inactive': products.filter(p => p.status === 'inactive').length,
      'Limited Edition': products.filter(p => p.productType === 'limited edition').length,
    };
  }, [products]);

  const stats = [
    { title: 'Total Products', value: statCounts['Total Products'].toString(), icon: Package, color: 'text-blue-600' },
    { title: 'Active', value: statCounts['Active'].toString(), icon: CheckCircle, color: 'text-green-600' },
    { title: 'Inactive', value: statCounts['Inactive'].toString(), icon: XCircle, color: 'text-red-600' },
    { title: 'Limited Edition', value: statCounts['Limited Edition'].toString(), icon: Star, color: 'text-purple-600' },
  ];

  const filteredProducts = useMemo(() => {
    if (selectedFilter === 'Total Products') return products;
    if (selectedFilter === 'Active') return products.filter(p => p.status === 'active');
    if (selectedFilter === 'Inactive') return products.filter(p => p.status === 'inactive');
    if (selectedFilter === 'Limited Edition') return products.filter(p => p.productType === 'limited edition');
    return products;
  }, [products, selectedFilter]);

  const handleExport = () => {
    const dataToExport = filteredProducts.map(p => ({
        'Product ID': p.id,
        'Name': p.name,
        'SKU': p.sku,
        'Status': p.status,
        'Category': p.category.name,
        'Price': p.price,
        'Original Price': p.originalPrice,
        'Stock': p.stock,
        'Type': p.productType,
    }));
    exportToXLSX(dataToExport, `products_${new Date().toISOString().split('T')[0]}`);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">Products</h1>
        <div className="relative ml-auto flex-1 md:grow-0">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
                type="search"
                placeholder="Search products..."
                className="w-full rounded-lg bg-background pl-8 md:w-[200px] lg:w-[320px]"
            />
        </div>
        <Button onClick={handleExport} variant="outline" size="sm" className="gap-1">
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">Export</span>
        </Button>
        <Button asChild size="sm" className="gap-1">
          <Link href="/admin/products/new">
            <PlusCircle className="h-4 w-4" />
            Add Product
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <button
            key={stat.title}
            onClick={() => setSelectedFilter(stat.title)}
            className={cn(
              "rounded-lg text-left transition-all",
              selectedFilter === stat.title ? "ring-2 ring-primary shadow-lg" : "hover:shadow-md"
            )}
          >
            <StatCard
              title={stat.title}
              value={stat.value}
              icon={stat.icon}
              colorClassName={stat.color}
            />
          </button>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{selectedFilter === 'Total Products' ? 'All' : selectedFilter} Products</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="hidden w-[64px] sm:table-cell">Image</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="hidden md:table-cell">Product ID</TableHead>
                <TableHead className="hidden md:table-cell">SKU</TableHead>
                <TableHead>Price</TableHead>
                <TableHead className="hidden md:table-cell">Stock</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={9} className="h-24 text-center">
                      <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                  </TableCell>
                </TableRow>
              ) : filteredProducts.length > 0 ? filteredProducts.map((product) => (
                <TableRow key={product.id} onClick={() => router.push(`/admin/products/${product.id}`)} className="cursor-pointer">
                  <TableCell className="hidden sm:table-cell" onClick={(e) => e.stopPropagation()}>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Image
                          alt={product.name}
                          className="aspect-square rounded-md object-cover cursor-pointer"
                          height="64"
                          src={product.images[0]?.url || '/placeholder.svg'} // Use placeholder instead of null
                          width="64"
                          data-ai-hint="product image"
                        />
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-md p-2">
                          <DialogHeader>
                              <DialogTitle className="sr-only">{product.name}</DialogTitle>
                              <DialogDescription className="sr-only">Product image</DialogDescription>
                          </DialogHeader>
                        <Image
                            alt={product.name}
                            className="aspect-square w-full h-auto rounded-md object-contain"
                            height={400}
                            src={product.images[0]?.url || '/placeholder.svg'} // Use placeholder instead of null
                            width={400}
                          />
                      </DialogContent>
                    </Dialog>
                  </TableCell>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell>
                    <Badge variant={product.status === 'active' ? 'default' : 'secondary'}>
                      {product.status === 'active' ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell className="capitalize">{product.productType}</TableCell>
                  <TableCell className="hidden md:table-cell">{product.id}</TableCell>
                  <TableCell className="hidden md:table-cell">{product.sku}</TableCell>
                  <TableCell>
                    <Currency amount={product.price} />
                  </TableCell>
                  <TableCell className="hidden md:table-cell">{product.stock}</TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button aria-haspopup="true" size="icon" variant="ghost">
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Toggle menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => router.push(`/admin/products/${product.id}`)}>Edit</DropdownMenuItem>
                        <DropdownMenuItem>Delete</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                          <div className="flex items-center justify-between w-full">
                            <Label htmlFor={`status-toggle-${product.id}`} className="pr-2 font-normal cursor-pointer">
                                Status
                            </Label>
                            <Switch
                                id={`status-toggle-${product.id}`}
                                checked={product.status === 'active'}
                                onCheckedChange={() => toggleProductStatus(product.id)}
                            />
                          </div>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              )) : (
                 <TableRow>
                    <TableCell colSpan={9} className="h-24 text-center">
                        No products found for this filter.
                    </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

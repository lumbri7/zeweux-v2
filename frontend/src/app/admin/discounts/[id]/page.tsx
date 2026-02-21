'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { ChevronLeft, X, Search as SearchIcon, Loader2 } from 'lucide-react';
import { getCategories, getProducts, getDiscountById } from '@/lib/api';
import { DateRange } from 'react-day-picker';
import { format } from 'date-fns';
import type { Discount, Product, Category } from '@/lib/types';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';


export default function EditDiscountPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const discountId = params.id as string;

  const [isLoading, setIsLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);

  const [name, setName] = useState('');
  const [type, setType] = useState<'percentage' | 'fixed'>('percentage');
  const [value, setValue] = useState(0);
  const [appliesTo, setAppliesTo] = useState<'all' | 'category' | 'product'>('all');
  const [categoryId, setCategoryId] = useState<string | undefined>(undefined);
  const [selectedProducts, setSelectedProducts] = useState<Product[]>([]);
  const [date, setDate] = useState<DateRange | undefined>(undefined);
  const [status, setStatus] = useState<Discount['status']>('active');

  useEffect(() => {
    const fetchData = async () => {
        setIsLoading(true);
        const [fetchedDiscount, fetchedCategories, fetchedProducts] = await Promise.all([
            getDiscountById(discountId),
            getCategories(),
            getProducts()
        ]);
        
        setCategories(fetchedCategories);
        setAllProducts(fetchedProducts);

        if (fetchedDiscount) {
            setName(fetchedDiscount.name);
            setType(fetchedDiscount.type);
            setValue(fetchedDiscount.value);
            setAppliesTo(fetchedDiscount.appliesTo);
            setCategoryId(fetchedDiscount.categoryId);
            if (fetchedDiscount.productIds) {
                setSelectedProducts(fetchedProducts.filter(p => fetchedDiscount.productIds?.includes(p.id)));
            }
            setDate({ from: fetchedDiscount.startsAt, to: fetchedDiscount.endsAt });
            setStatus(fetchedDiscount.status);
        }
        setIsLoading(false);
    }
    fetchData();
  }, [discountId]);

  const handleSelectProducts = (products: Product[]) => {
    setSelectedProducts(products);
  };

  const removeSelectedProduct = (id: string) => {
    setSelectedProducts(prev => prev.filter(p => p.id !== id));
  };


  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name || !value || !date?.from || !date?.to) {
      toast({
        variant: 'destructive',
        title: 'Validation Error',
        description: 'Please fill out all required fields.',
      });
      return;
    }
    if (appliesTo === 'category' && !categoryId) {
        toast({
            variant: 'destructive',
            title: 'Validation Error',
            description: 'Please select a category for the discount.',
        });
        return;
    }
    if (appliesTo === 'product' && selectedProducts.length === 0) {
        toast({
            variant: 'destructive',
            title: 'Validation Error',
            description: 'Please select at least one product for the discount.',
        });
        return;
    }
    
    // In a real app, you would send this to your backend
    console.log({
      id: discountId,
      name,
      type,
      value,
      appliesTo,
      categoryId: appliesTo === 'category' ? categoryId : undefined,
      productIds: appliesTo === 'product' ? selectedProducts.map(p => p.id) : undefined,
      startsAt: date.from,
      endsAt: date.to,
      status,
    });

    toast({
      title: 'Discount Updated',
      description: `Discount "${name}" has been updated successfully.`,
    });
    router.push('/admin/discounts');
  };

  if (isLoading) {
    return (
        <div className="flex items-center justify-center h-full">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="flex items-center gap-4 mb-4">
        <Button variant="outline" size="icon" className="h-7 w-7" asChild>
          <Link href="/admin/discounts">
            <ChevronLeft className="h-4 w-4" />
            <span className="sr-only">Back</span>
          </Link>
        </Button>
        <h1 className="flex-1 shrink-0 whitespace-nowrap text-xl font-semibold tracking-tight sm:grow-0">
          Edit Discount
        </h1>
        <div className="hidden items-center gap-2 md:ml-auto md:flex">
          <Button variant="outline" type="button" onClick={() => router.push('/admin/discounts')}>Cancel</Button>
          <Button type="submit">Save Discount</Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-[1fr_250px] lg:grid-cols-3 lg:gap-8">
        <div className="grid auto-rows-max items-start gap-4 lg:col-span-2 lg:gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Discount Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6">
                <div className="grid gap-3">
                  <Label htmlFor="name">Discount Name</Label>
                  <Input id="name" type="text" className="w-full" value={name} onChange={(e) => setName(e.target.value)} required placeholder="e.g. Summer Sale" />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-3">
                        <Label htmlFor="type">Discount Type</Label>
                        <Select value={type} onValueChange={(v) => setType(v as 'percentage' | 'fixed')}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="percentage">Percentage (%)</SelectItem>
                                <SelectItem value="fixed">Fixed Amount (₹)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid gap-3">
                        <Label htmlFor="value">Value</Label>
                        <Input id="value" type="number" value={value} onChange={(e) => setValue(Number(e.target.value))} required min="0" />
                    </div>
                </div>

                <div className="grid gap-3">
                  <Label htmlFor="appliesTo">Applies To</Label>
                   <Select value={appliesTo} onValueChange={(v) => setAppliesTo(v as any)}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Products</SelectItem>
                            <SelectItem value="category">Specific Category</SelectItem>
                            <SelectItem value="product">Specific Products</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {appliesTo === 'category' && (
                    <div className="grid gap-3">
                        <Label htmlFor="category">Category</Label>
                        <Select value={categoryId} onValueChange={setCategoryId}>
                            <SelectTrigger><SelectValue placeholder="Select a category" /></SelectTrigger>
                            <SelectContent>
                                {categories.map(cat => (
                                    <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                )}
                 {appliesTo === 'product' && (
                    <div className="grid gap-3">
                        <Label>Products</Label>
                        <ProductSelectorDialog allProducts={allProducts} selectedProducts={selectedProducts} onSelectProducts={handleSelectProducts} />
                        {selectedProducts.length > 0 && (
                            <div className="flex flex-wrap gap-2 pt-2">
                                {selectedProducts.map(p => (
                                    <Badge key={p.id} variant="secondary" className="flex items-center gap-1">
                                        {p.name}
                                        <button type="button" onClick={() => removeSelectedProduct(p.id)} className="rounded-full hover:bg-muted-foreground/20 p-0.5">
                                            <X className="h-3 w-3" />
                                        </button>
                                    </Badge>
                                ))}
                            </div>
                        )}
                    </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="grid auto-rows-max items-start gap-4 lg:gap-8">
            <Card>
                <CardHeader>
                    <CardTitle>Activation</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-6">
                    <div className="grid gap-3">
                        <Label>Status</Label>
                         <Select value={status} onValueChange={(v) => setStatus(v as any)}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="active">Active</SelectItem>
                                <SelectItem value="scheduled">Scheduled</SelectItem>
                                <SelectItem value="disabled">Disabled</SelectItem>
                                <SelectItem value="expired">Expired</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-3">
                            <Label htmlFor="startsAt">Start Date</Label>
                            <Input
                                id="startsAt"
                                type="date"
                                value={date?.from ? format(new Date(date.from), 'yyyy-MM-dd') : ''}
                                onChange={(e) => {
                                    if (!e.target.value) {
                                        setDate(prev => ({ from: undefined, to: prev?.to }));
                                        return;
                                    }
                                    const newFrom = new Date(e.target.value + 'T00:00:00');
                                    setDate(prev => ({ from: newFrom, to: prev?.to }));
                                }}
                                className="w-full"
                            />
                        </div>
                        <div className="grid gap-3">
                            <Label htmlFor="endsAt">End Date</Label>
                            <Input
                                id="endsAt"
                                type="date"
                                value={date?.to ? format(new Date(date.to), 'yyyy-MM-dd') : ''}
                                onChange={(e) => {
                                    if (!e.target.value) {
                                        setDate(prev => ({ from: prev?.from, to: undefined }));
                                        return;
                                    }
                                    const newTo = new Date(e.target.value + 'T00:00:00');
                                    setDate(prev => ({ from: prev?.from, to: newTo }));
                                }}
                                className="w-full"
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
      </div>
       <div className="mt-4 flex items-center justify-center gap-2 md:hidden">
          <Button variant="outline" type="button" onClick={() => router.back()}>Cancel</Button>
          <Button type="submit">Save Discount</Button>
        </div>
    </form>
  );
}


function ProductSelectorDialog({ allProducts, selectedProducts, onSelectProducts }: { allProducts: Product[], selectedProducts: Product[], onSelectProducts: (products: Product[]) => void }) {
    const [open, setOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [dialogSelectedProducts, setDialogSelectedProducts] = useState(selectedProducts);

    useEffect(() => {
        if(open) {
            setDialogSelectedProducts(selectedProducts);
        }
    }, [open, selectedProducts]);

    const filteredProducts = allProducts.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));

    const handleProductToggle = (product: Product) => {
        setDialogSelectedProducts(prev => {
            if (prev.find(p => p.id === product.id)) {
                return prev.filter(p => p.id !== product.id);
            } else {
                return [...prev, product];
            }
        });
    };
    
    const handleSave = () => {
        onSelectProducts(dialogSelectedProducts);
        setOpen(false);
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button type="button" variant="outline">Select Products ({selectedProducts.length})</Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Select Products</DialogTitle>
                    <DialogDescription>Select the products this discount will apply to.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4">
                    <div className="relative">
                        <SearchIcon className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input placeholder="Search for products..." className="pl-8" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                    </div>
                    <ScrollArea className="h-72 border rounded-md">
                        <Table>
                            <TableBody>
                                {filteredProducts.length > 0 ? filteredProducts.map(product => (
                                    <TableRow key={product.id}>
                                        <TableCell className="w-12">
                                            <Checkbox
                                                checked={!!dialogSelectedProducts.find(p => p.id === product.id)}
                                                onCheckedChange={() => handleProductToggle(product)}
                                            />
                                        </TableCell>
                                        <TableCell>{product.name}</TableCell>
                                        <TableCell>{product.sku}</TableCell>
                                    </TableRow>
                                )) : (
                                    <TableRow>
                                        <TableCell colSpan={3} className="text-center h-24">No products found.</TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </ScrollArea>
                    <p className="text-sm text-muted-foreground">{dialogSelectedProducts.length} products selected.</p>
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button type="button" variant="secondary">Cancel</Button>
                    </DialogClose>
                    <Button type="button" onClick={handleSave}>Save</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

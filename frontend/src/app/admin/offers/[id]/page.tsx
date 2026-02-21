'use client';

import { useState, useMemo, useEffect } from 'react';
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
import { getCategories, getProducts, getOfferById } from '@/lib/api';
import { DateRange } from 'react-day-picker';
import { format } from 'date-fns';
import type { Product, Category, Offer } from '@/lib/types';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';


export default function EditOfferPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const offerId = params.id as string;
  
  const [isLoading, setIsLoading] = useState(true);
  const [allCategories, setAllCategories] = useState<Category[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);

  const [name, setName] = useState('');
  const [buyQuantity, setBuyQuantity] = useState(1);
  const [getQuantity, setGetQuantity] = useState(1);
  const [appliesTo, setAppliesTo] = useState<Offer['appliesTo']>('all');
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([]);
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [date, setDate] = useState<DateRange | undefined>(undefined);
  const [status, setStatus] = useState<Offer['status']>('active');

  useEffect(() => {
    const fetchData = async () => {
        setIsLoading(true);
        const [fetchedOffer, fetchedCategories, fetchedProducts] = await Promise.all([
            getOfferById(offerId),
            getCategories(),
            getProducts()
        ]);

        setAllCategories(fetchedCategories);
        setAllProducts(fetchedProducts);

        if (fetchedOffer) {
            setName(fetchedOffer.name);
            setBuyQuantity(fetchedOffer.buyQuantity);
            setGetQuantity(fetchedOffer.getQuantity);
            setAppliesTo(fetchedOffer.appliesTo);
            setSelectedCategoryIds(fetchedOffer.categoryIds || []);
            setSelectedProductIds(fetchedOffer.productIds || []);
            setDate({ from: fetchedOffer.startsAt, to: fetchedOffer.endsAt });
            setStatus(fetchedOffer.status);
        }
        setIsLoading(false);
    }
    fetchData();
  }, [offerId]);

  const selectedProducts = useMemo(() => allProducts.filter(p => selectedProductIds.includes(p.id)), [selectedProductIds, allProducts]);
  const selectedCategories = useMemo(() => allCategories.filter(c => selectedCategoryIds.includes(c.id)), [selectedCategoryIds, allCategories]);

  const removeSelectedProduct = (id: string) => {
    setSelectedProductIds(prev => prev.filter(pId => pId !== id));
  };
  
  const removeSelectedCategory = (id: string) => {
    setSelectedCategoryIds(prev => prev.filter(cId => cId !== id));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name || !date?.from || !date?.to || buyQuantity < 1 || getQuantity < 1) {
      toast({
        variant: 'destructive',
        title: 'Validation Error',
        description: 'Please fill out all required fields with valid values.',
      });
      return;
    }
    if (appliesTo === 'categories' && selectedCategoryIds.length === 0) {
        toast({
            variant: 'destructive',
            title: 'Validation Error',
            description: 'Please select at least one category for the offer.',
        });
        return;
    }
    if (appliesTo === 'products' && selectedProductIds.length === 0) {
        toast({
            variant: 'destructive',
            title: 'Validation Error',
            description: 'Please select at least one product for the offer.',
        });
        return;
    }
    
    // In a real app, you would send this to your backend
    console.log({
      id: offerId,
      name,
      type: 'bxgy',
      buyQuantity,
      getQuantity,
      appliesTo,
      categoryIds: appliesTo === 'categories' ? selectedCategoryIds : undefined,
      productIds: appliesTo === 'products' ? selectedProductIds : undefined,
      startsAt: date.from,
      endsAt: date.to,
      status,
    });

    toast({
      title: 'Offer Updated',
      description: `Offer "${name}" has been updated successfully.`,
    });
    router.push('/admin/offers');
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
          <Link href="/admin/offers">
            <ChevronLeft className="h-4 w-4" />
            <span className="sr-only">Back</span>
          </Link>
        </Button>
        <h1 className="flex-1 shrink-0 whitespace-nowrap text-xl font-semibold tracking-tight sm:grow-0">
          Edit Offer
        </h1>
        <div className="hidden items-center gap-2 md:ml-auto md:flex">
          <Button variant="outline" type="button" onClick={() => router.push('/admin/offers')}>Cancel</Button>
          <Button type="submit">Save Offer</Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-[1fr_250px] lg:grid-cols-3 lg:gap-8">
        <div className="grid auto-rows-max items-start gap-4 lg:col-span-2 lg:gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Offer Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6">
                <div className="grid gap-3">
                  <Label htmlFor="name">Offer Name</Label>
                  <Input id="name" type="text" className="w-full" value={name} onChange={(e) => setName(e.target.value)} required placeholder="e.g. T-Shirt Bonanza" />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-3">
                        <Label htmlFor="buyQuantity">Buy Quantity</Label>
                        <Input id="buyQuantity" type="number" value={buyQuantity} onChange={(e) => setBuyQuantity(Number(e.target.value))} required min="1" />
                    </div>
                    <div className="grid gap-3">
                        <Label htmlFor="getQuantity">Get Quantity (Free)</Label>
                        <Input id="getQuantity" type="number" value={getQuantity} onChange={(e) => setGetQuantity(Number(e.target.value))} required min="1" />
                    </div>
                </div>

                <div className="grid gap-3">
                  <Label htmlFor="appliesTo">Applies To</Label>
                   <Select value={appliesTo} onValueChange={(v) => setAppliesTo(v as any)}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Products</SelectItem>
                            <SelectItem value="categories">Specific Categories</SelectItem>
                            <SelectItem value="products">Specific Products</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {appliesTo === 'categories' && (
                    <div className="grid gap-3">
                        <Label>Categories</Label>
                        <CategorySelectorDialog allCategories={allCategories} selectedCategoryIds={selectedCategoryIds} onSelectCategories={setSelectedCategoryIds} />
                        {selectedCategories.length > 0 && (
                            <div className="flex flex-wrap gap-2 pt-2">
                                {selectedCategories.map(c => (
                                    <Badge key={c.id} variant="secondary" className="flex items-center gap-1">
                                        {c.name}
                                        <button type="button" onClick={() => removeSelectedCategory(c.id)} className="rounded-full hover:bg-muted-foreground/20 p-0.5">
                                            <X className="h-3 w-3" />
                                        </button>
                                    </Badge>
                                ))}
                            </div>
                        )}
                    </div>
                )}
                 {appliesTo === 'products' && (
                    <div className="grid gap-3">
                        <Label>Products</Label>
                        <ProductSelectorDialog allProducts={allProducts} selectedProductIds={selectedProductIds} onSelectProducts={setSelectedProductIds} />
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
          <Button type="submit">Save Offer</Button>
        </div>
    </form>
  );
}


function ProductSelectorDialog({ allProducts, selectedProductIds, onSelectProducts }: { allProducts: Product[], selectedProductIds: string[], onSelectProducts: (productIds: string[]) => void }) {
    const [open, setOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [dialogSelectedIds, setDialogSelectedIds] = useState(selectedProductIds);

    useEffect(() => {
        if(open) {
            setDialogSelectedIds(selectedProductIds);
        }
    }, [open, selectedProductIds]);

    const filteredProducts = allProducts.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));

    const handleProductToggle = (productId: string) => {
        setDialogSelectedIds(prev => {
            if (prev.includes(productId)) {
                return prev.filter(id => id !== productId);
            } else {
                return [...prev, productId];
            }
        });
    };
    
    const handleSave = () => {
        onSelectProducts(dialogSelectedIds);
        setOpen(false);
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button type="button" variant="outline">Select Products ({selectedProductIds.length})</Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Select Products</DialogTitle>
                    <DialogDescription>Select the products this offer will apply to.</DialogDescription>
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
                                                checked={dialogSelectedIds.includes(product.id)}
                                                onCheckedChange={() => handleProductToggle(product.id)}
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
                    <p className="text-sm text-muted-foreground">{dialogSelectedIds.length} products selected.</p>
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

function CategorySelectorDialog({ allCategories, selectedCategoryIds, onSelectCategories }: { allCategories: Category[], selectedCategoryIds: string[], onSelectCategories: (categoryIds: string[]) => void }) {
    const [open, setOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [dialogSelectedIds, setDialogSelectedIds] = useState(selectedCategoryIds);

    useEffect(() => {
        if(open) {
            setDialogSelectedIds(selectedCategoryIds);
        }
    }, [open, selectedCategoryIds]);

    const filteredCategories = allCategories.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()));

    const handleCategoryToggle = (categoryId: string) => {
        setDialogSelectedIds(prev => {
            if (prev.includes(categoryId)) {
                return prev.filter(id => id !== categoryId);
            } else {
                return [...prev, categoryId];
            }
        });
    };
    
    const handleSave = () => {
        onSelectCategories(dialogSelectedIds);
        setOpen(false);
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button type="button" variant="outline">Select Categories ({selectedCategoryIds.length})</Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Select Categories</DialogTitle>
                    <DialogDescription>Select the categories this offer will apply to.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4">
                    <div className="relative">
                        <SearchIcon className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input placeholder="Search for categories..." className="pl-8" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                    </div>
                    <ScrollArea className="h-72 border rounded-md">
                        <Table>
                            <TableBody>
                                {filteredCategories.length > 0 ? filteredCategories.map(category => (
                                    <TableRow key={category.id}>
                                        <TableCell className="w-12">
                                            <Checkbox
                                                checked={dialogSelectedIds.includes(category.id)}
                                                onCheckedChange={() => handleCategoryToggle(category.id)}
                                            />
                                        </TableCell>
                                        <TableCell>{category.name}</TableCell>
                                        <TableCell>{category.slug}</TableCell>
                                    </TableRow>
                                )) : (
                                    <TableRow>
                                        <TableCell colSpan={3} className="text-center h-24">No categories found.</TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </ScrollArea>
                    <p className="text-sm text-muted-foreground">{dialogSelectedIds.length} categories selected.</p>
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

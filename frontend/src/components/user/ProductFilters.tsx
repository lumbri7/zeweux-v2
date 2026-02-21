'use client';

import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { getCategories } from '@/lib/api';
import { Currency } from '../shared/Currency';
import { X } from 'lucide-react';
import { SheetClose, SheetFooter } from '@/components/ui/sheet';
import type { Category } from '@/lib/types';
import { Skeleton } from '../ui/skeleton';

const SIZES = ['S', 'M', 'L', 'XL', 'XXL', '30', '32', '34', '36', 'One Size'];
const COLORS = ['Black', 'White', 'Gray', 'Navy', 'Red', 'Blue', 'Khaki', 'Olive', 'Charcoal', 'Maroon', 'Natural'];
const MAX_PRICE = 15000;

export function ProductFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Local state for filters, initialized from URL search params
  const [localSortBy, setLocalSortBy] = useState(searchParams.get('sort') || 'trending');
  const [localMaxPrice, setLocalMaxPrice] = useState(Number(searchParams.get('maxPrice') || MAX_PRICE));
  const [localCategories, setLocalCategories] = useState(searchParams.getAll('category'));
  const [localSizes, setLocalSizes] = useState(searchParams.getAll('size'));
  const [localColors, setLocalColors] = useState(searchParams.getAll('color'));

  useEffect(() => {
    const fetchCats = async () => {
      setIsLoading(true);
      const fetchedCategories = await getCategories();
      setCategories(fetchedCategories);
      setIsLoading(false);
    };
    fetchCats();
  }, []);

  // Effect to sync local state if the user navigates (e.g., back/forward)
  useEffect(() => {
    setLocalSortBy(searchParams.get('sort') || 'trending');
    setLocalMaxPrice(Number(searchParams.get('maxPrice') || MAX_PRICE));
    setLocalCategories(searchParams.getAll('category'));
    setLocalSizes(searchParams.getAll('size'));
    setLocalColors(searchParams.getAll('color'));
  }, [searchParams]);

  const handleMultiSelectChange = (list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>, value: string) => {
    const newList = list.includes(value)
      ? list.filter(v => v !== value)
      : [...list, value];
    setList(newList);
  };
  
  const handleApplyFilters = () => {
    const params = new URLSearchParams();
    
    // Helper to set array params
    const setArrayParam = (name: string, values: string[]) => {
        if (values.length > 0) {
            values.forEach(v => params.append(name, v));
        }
    };
    
    params.set('sort', localSortBy);
    
    if (localMaxPrice < MAX_PRICE) {
        params.set('maxPrice', localMaxPrice.toString());
    }
    
    setArrayParam('category', localCategories);
    setArrayParam('size', localSizes);
    setArrayParam('color', localColors);
    
    router.push(pathname + '?' + params.toString());
  };

  const clearFilters = () => {
    setLocalSortBy('trending');
    setLocalMaxPrice(MAX_PRICE);
    setLocalCategories([]);
    setLocalSizes([]);
    setLocalColors([]);
    router.push(pathname);
  };
  
  const hasActiveFilters = searchParams.toString().length > 0;

  return (
    <div className="h-full flex flex-col">
        <div className="flex items-center justify-between pr-6">
            <h3 className="text-lg font-semibold">Filters</h3>
            {hasActiveFilters && (
                <Button variant="ghost" size="sm" onClick={clearFilters} className="h-auto p-0 text-xs">
                    <X className="mr-1 h-3 w-3" />
                    Clear all
                </Button>
            )}
        </div>
        <div className="flex-grow overflow-y-auto py-4 pr-6 -mr-6">
            <Accordion type="multiple" defaultValue={['sort', 'price']} className="w-full">
                <AccordionItem value="sort">
                    <AccordionTrigger className="text-base">Sort By</AccordionTrigger>
                    <AccordionContent>
                        <Select value={localSortBy} onValueChange={setLocalSortBy}>
                        <SelectTrigger>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="trending">Trending</SelectItem>
                            <SelectItem value="price-asc">Price: Low to High</SelectItem>
                            <SelectItem value="price-desc">Price: High to Low</SelectItem>
                            <SelectItem value="newest">Newest</SelectItem>
                        </SelectContent>
                        </Select>
                    </AccordionContent>
                </AccordionItem>

                <AccordionItem value="price">
                    <AccordionTrigger className="text-base">Price</AccordionTrigger>
                    <AccordionContent className="pt-4">
                        <div className="mb-4 flex justify-between text-sm">
                            <span><Currency amount={0} /></span>
                            <span><Currency amount={localMaxPrice} /></span>
                        </div>
                        <Slider
                            value={[localMaxPrice]}
                            max={MAX_PRICE}
                            step={100}
                            onValueChange={(value) => setLocalMaxPrice(value[0])}
                        />
                    </AccordionContent>
                </AccordionItem>

                <AccordionItem value="category">
                <AccordionTrigger className="text-base">Category</AccordionTrigger>
                <AccordionContent>
                    <div className="space-y-2">
                    {isLoading ? (
                      Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-6 w-3/4" />)
                    ) : (
                      categories.map((category) => (
                        <div key={category.id} className="flex items-center space-x-2">
                        <Checkbox
                            id={`cat-${category.slug}`}
                            checked={localCategories.includes(category.slug)}
                            onCheckedChange={() => handleMultiSelectChange(localCategories, setLocalCategories, category.slug)}
                        />
                        <Label htmlFor={`cat-${category.slug}`} className="font-normal cursor-pointer">
                            {category.name}
                        </Label>
                        </div>
                      ))
                    )}
                    </div>
                </AccordionContent>
                </AccordionItem>

                <AccordionItem value="size">
                <AccordionTrigger className="text-base">Size</AccordionTrigger>
                <AccordionContent>
                    <div className="grid grid-cols-3 gap-2">
                    {SIZES.map((size) => (
                        <div key={size} className="flex items-center space-x-2">
                        <Checkbox 
                            id={`size-${size}`}
                            checked={localSizes.includes(size)}
                            onCheckedChange={() => handleMultiSelectChange(localSizes, setLocalSizes, size)}
                        />
                        <Label htmlFor={`size-${size}`} className="font-normal cursor-pointer">{size}</Label>
                        </div>
                    ))}
                    </div>
                </AccordionContent>
                </AccordionItem>

                <AccordionItem value="color">
                <AccordionTrigger className="text-base">Color</AccordionTrigger>
                <AccordionContent>
                    <div className="grid grid-cols-3 gap-2">
                    {COLORS.map((color) => (
                        <div key={color} className="flex items-center space-x-2">
                        <Checkbox 
                            id={`color-${color}`}
                            checked={localColors.includes(color)}
                            onCheckedChange={() => handleMultiSelectChange(localColors, setLocalColors, color)}
                        />
                        <Label htmlFor={`color-${color}`} className="font-normal cursor-pointer">{color}</Label>
                        </div>
                    ))}
                    </div>
                </AccordionContent>
                </AccordionItem>
            </Accordion>
        </div>
        
        <SheetFooter className="pt-6 border-t -mx-6 px-6 bg-background">
            <SheetClose asChild>
                <Button onClick={handleApplyFilters} className="w-full">Apply Filters</Button>
            </SheetClose>
        </SheetFooter>
    </div>
  );
}

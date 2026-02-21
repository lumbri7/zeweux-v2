'use client';

import { useState, useMemo, useEffect } from 'react';
import Image from 'next/image';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter
} from "@/components/ui/card"
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Home, Upload, X, PlusCircle, Trash2, Search } from 'lucide-react';
import { getProducts, getCategories, setFeaturedProductIds, setFeaturedCategoryIds, getHomepageContent, setHomepageContent, getFeaturedProducts, getFeaturedCategories } from '@/lib/api';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table';
import type { Product, Category, HeroLink as HeroLinkType } from '@/lib/types';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

type HeroLink = HeroLinkType;

type HeroSlide = {
  id: string;
  desktopImage: { url: string; file?: File };
  mobileImage: { url: string; file?: File };
  link: HeroLink;
};

type HomepageContentState = {
    heroSlides: HeroSlide[],
    featuredProducts: Product[],
    featuredCategories: Category[],
    featuredCategoriesTitle: string;
    featuredCategoriesSubtitle: string;
};

// Mock data for the CMS
const initialHomepageContent: HomepageContentState = {
  heroSlides: [],
  featuredProducts: [],
  featuredCategories: [],
  featuredCategoriesTitle: '',
  featuredCategoriesSubtitle: '',
};

export default function HomepageCMSPage() {
    const { toast } = useToast();
    const [allProducts, setAllProducts] = useState<Product[]>([]);
    const [allCategories, setAllCategories] = useState<Category[]>([]);
    const [homepageContent, setHomepageContent] = useState<HomepageContentState>(initialHomepageContent);
    const [isLoading, setIsLoading] = useState(true);
    
    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            try {
                 const [
                    products, 
                    categories, 
                    currentContent, 
                    featuredProductsData, 
                    featuredCategoriesData
                ] = await Promise.all([
                    getProducts(),
                    getCategories(),
                    getHomepageContent(),
                    getFeaturedProducts(),
                    getFeaturedCategories()
                ]);

                setAllProducts(products);
                setAllCategories(categories);
                setHomepageContent({
                    heroSlides: currentContent.heroSlides.map(s => ({
                        id: s.id,
                        desktopImage: { url: s.desktopImageUrl, file: undefined },
                        mobileImage: { url: s.mobileImageUrl, file: undefined },
                        link: s.link,
                    })),
                    featuredProducts: featuredProductsData,
                    featuredCategories: featuredCategoriesData,
                    featuredCategoriesTitle: currentContent.featuredCategoriesTitle,
                    featuredCategoriesSubtitle: currentContent.featuredCategoriesSubtitle,
                });
            } catch (error) {
                 console.error("Failed to load homepage CMS data:", error);
                toast({
                    variant: "destructive",
                    title: "Failed to load data",
                    description: "Could not load the necessary data for the homepage CMS.",
                });
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, [toast]);

    const handleSave = async () => {
        await setFeaturedProductIds(homepageContent.featuredProducts.map(p => p.id));
        await setFeaturedCategoryIds(homepageContent.featuredCategories.map(c => c.id));
        
        const contentToSave = {
            heroSlides: homepageContent.heroSlides.map(s => ({
                id: s.id,
                desktopImage: { url: s.desktopImage.url },
                mobileImage: { url: s.mobileImage.url },
                link: s.link,
            })),
            featuredCategoriesTitle: homepageContent.featuredCategoriesTitle,
            featuredCategoriesSubtitle: homepageContent.featuredCategoriesSubtitle,
            featuredProducts: homepageContent.featuredProducts || [],
            featuredCategories: homepageContent.featuredCategories || [],
        };

        await setHomepageContent(contentToSave);
        
        console.log(`Saving Homepage...`, { contentToSave });
        toast({
            title: 'Content Saved',
            description: `Homepage settings have been updated successfully.`,
        });
    };

    const addHeroSlide = () => {
        if (homepageContent.heroSlides.length >= 10) {
            toast({ variant: 'destructive', title: 'Limit Reached', description: 'You can add a maximum of 10 hero slides.' });
            return;
        }
        const newSlide: HeroSlide = {
            id: `slide_${Date.now()}`,
            desktopImage: { url: '', file: undefined },
            mobileImage: { url: '', file: undefined },
            link: { enabled: true, text: 'Shop Now', linkType: 'url', linkValue: '/products' },
        };
        setHomepageContent(c => ({ ...c, heroSlides: [...c.heroSlides, newSlide] }));
    };

    const removeHeroSlide = (id: string) => {
        setHomepageContent(c => ({
            ...c,
            heroSlides: c.heroSlides.filter(slide => slide.id !== id)
        }));
    };

    const updateHeroSlide = <K extends keyof HeroSlide>(id: string, field: K, value: HeroSlide[K]) => {
        setHomepageContent(c => ({
            ...c,
            heroSlides: c.heroSlides.map(slide => slide.id === id ? { ...slide, [field]: value } : slide)
        }));
    };

    if (isLoading) {
        return (
            <div className="space-y-6">
                <h1 className="text-2xl font-semibold tracking-tight">Homepage CMS</h1>
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Home /> Homepage Customization</CardTitle>
                        <CardDescription>Update the content of your homepage sections.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-8">
                         <div className="p-6 border rounded-lg space-y-4">
                            <Skeleton className="h-8 w-48" />
                            <Skeleton className="h-16 w-full" />
                            <Skeleton className="h-10 w-32" />
                        </div>
                        <div className="p-6 border rounded-lg space-y-4">
                            <Skeleton className="h-8 w-56" />
                             <Skeleton className="h-6 w-full" />
                            <Skeleton className="h-10 w-40" />
                        </div>
                         <div className="p-6 border rounded-lg space-y-4">
                            <Skeleton className="h-8 w-64" />
                            <Skeleton className="h-10 w-full" />
                             <Skeleton className="h-10 w-full" />
                             <Skeleton className="h-6 w-full" />
                            <Skeleton className="h-10 w-48" />
                        </div>
                    </CardContent>
                    <CardFooter>
                       <Skeleton className="h-10 w-32" />
                    </CardFooter>
                </Card>
            </div>
        )
    }
    
    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-semibold tracking-tight">Homepage CMS</h1>
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Home /> Homepage Customization</CardTitle>
                    <CardDescription>Update the content of your homepage sections.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-8">
                    <div className="p-6 border rounded-lg">
                        <h3 className="text-lg font-semibold mb-4">Hero Section Slides</h3>
                            <Accordion type="single" collapsible className="w-full space-y-4">
                            {homepageContent.heroSlides.map((slide, index) => (
                                <HeroSlideEditor 
                                    key={slide.id}
                                    slide={slide}
                                    index={index}
                                    updateHeroSlide={updateHeroSlide}
                                    removeHeroSlide={removeHeroSlide}
                                    allProducts={allProducts}
                                    allCategories={allCategories}
                                />
                            ))}
                        </Accordion>
                        <Button onClick={addHeroSlide} variant="outline" size="sm" className="mt-4">
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Add Slide
                        </Button>
                    </div>
                        <div className="p-6 border rounded-lg">
                        <h3 className="text-lg font-semibold mb-4">Featured Products</h3>
                        <CardDescription className="mb-4">Select up to 12 products to feature on the homepage.</CardDescription>
                        <FeaturedProductsSelector 
                            allProducts={allProducts}
                            selectedProducts={homepageContent.featuredProducts}
                            setSelectedProducts={(products) => {
                                setHomepageContent(hc => ({ ...hc, featuredProducts: products }));
                            }}
                        />
                    </div>
                    <div className="p-6 border rounded-lg">
                        <h3 className="text-lg font-semibold mb-4">Featured Categories Section</h3>
                        <div className="space-y-4">
                            <div className="grid gap-3">
                                <Label htmlFor="fc-title">Title</Label>
                                <Input id="fc-title" value={homepageContent.featuredCategoriesTitle} onChange={e => setHomepageContent(c => ({...c, featuredCategoriesTitle: e.target.value}))} />
                            </div>
                            <div className="grid gap-3">
                                <Label htmlFor="fc-subtitle">Subtitle</Label>
                                <Input id="fc-subtitle" value={homepageContent.featuredCategoriesSubtitle} onChange={e => setHomepageContent(c => ({...c, featuredCategoriesSubtitle: e.target.value}))} />
                            </div>
                            <div className="grid gap-3">
                                <Label>Categories</Label>
                                <CardDescription className="mb-2">Select and reorder the categories to feature on the homepage.</CardDescription>
                                <FeaturedCategoriesSelector 
                                    allCategories={allCategories}
                                    selectedCategories={homepageContent.featuredCategories}
                                    setSelectedCategories={(categories) => {
                                        setHomepageContent(hc => ({ ...hc, featuredCategories: categories }));
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                </CardContent>
                <CardFooter>
                    <Button onClick={() => handleSave()}>Save Changes</Button>
                </CardFooter>
            </Card>
        </div>
    )
}

function HeroSlideEditor({ slide, index, updateHeroSlide, removeHeroSlide, allProducts, allCategories }: { 
    slide: HeroSlide, 
    index: number, 
    updateHeroSlide: <K extends keyof HeroSlide>(id: string, field: K, value: HeroSlide[K]) => void,
    removeHeroSlide: (id: string) => void,
    allProducts: Product[],
    allCategories: Category[]
}) {
    
    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, imageType: 'desktopImage' | 'mobileImage') => {
        if (e.target.files && e.target.files[0]) {
          const file = e.target.files[0];
          const imageUrl = URL.createObjectURL(file);
          updateHeroSlide(slide.id, imageType, { url: imageUrl, file: file });
        }
    };
    
    const removeImage = (imageType: 'desktopImage' | 'mobileImage') => {
        const image = slide[imageType];
        if (image.file) {
          URL.revokeObjectURL(image.url);
        }
        updateHeroSlide(slide.id, imageType, { url: '', file: undefined });
    };

    const updateLink = (field: keyof HeroLink, value: string | boolean) => {
        const updatedLink: HeroLink = { ...slide.link, [field]: value };
        if (field === 'linkType') {
            updatedLink.linkValue = '';
        }
        updateHeroSlide(slide.id, 'link', updatedLink);
    };

    const renderLinkEditor = () => {
        const link = slide.link;
        return (
            <div className="space-y-4 p-3 border rounded-md">
                <div className="flex items-center justify-between">
                    <h4 className="font-medium">Slide Link</h4>
                    <div className="flex items-center gap-2">
                        <Label htmlFor={`link-enabled-${slide.id}`} className="text-sm">Enable</Label>
                        <Switch 
                            id={`link-enabled-${slide.id}`}
                            checked={link.enabled}
                            onCheckedChange={(checked) => updateLink('enabled', checked)}
                            aria-label="Enable link"
                        />
                    </div>
                </div>
                {link.enabled && (
                    <div className="space-y-4 pt-4 border-t">
                        <div className="grid gap-2">
                           <Label>Button Text</Label>
                           <Input value={link.text} onChange={e => updateLink('text', e.target.value)} />
                       </div>
                       <div className="grid gap-2">
                           <Label>Link Destination</Label>
                           <Select value={link.linkType} onValueChange={(v) => updateLink('linkType', v)}>
                               <SelectTrigger><SelectValue /></SelectTrigger>
                               <SelectContent>
                                   <SelectItem value="trending">Trending Products</SelectItem>
                                   <SelectItem value="new-arrivals">New Arrivals</SelectItem>
                                   <SelectItem value="categories-page">All Categories Page</SelectItem>
                                   <SelectItem value="url">Custom URL</SelectItem>
                                   <SelectItem value="product">Specific Product</SelectItem>
                                   <SelectItem value="category">Specific Category</SelectItem>
                               </SelectContent>
                           </Select>
                       </div>
                       { (link.linkType === 'product' || link.linkType === 'category') && (
                            <ItemSelectorDialog 
                               type={link.linkType}
                               allProducts={allProducts}
                               allCategories={allCategories}
                               onSelect={(slug) => updateLink('linkValue', slug)}
                               currentValue={link.linkValue}
                            />
                       )}
                       { link.linkType === 'url' && (
                            <div className="grid gap-2">
                               <Label>Custom URL</Label>
                               <Input value={link.linkValue} onChange={e => updateLink('linkValue', e.target.value)} placeholder="/example/path" />
                           </div>
                       )}
                    </div>
                )}
            </div>
        )
    }

    return (
        <AccordionItem value={slide.id} className="border-b-0">
             <Card className="border">
                 <AccordionTrigger className="p-4 hover:no-underline">
                    <div className="flex items-center justify-between w-full">
                        <div className="flex items-center gap-4">
                            <Image src={slide.desktopImage.url || '/placeholder.svg'} alt={`Slide ${index + 1} image`} width={64} height={36} className="rounded-md object-cover aspect-video bg-muted" />
                            <span className="font-semibold text-base">Slide {index + 1}</span>
                        </div>
                    </div>
                 </AccordionTrigger>
                <AccordionContent className="p-4 pt-0">
                    <div className="space-y-6">
                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="grid gap-3">
                                <Label>Desktop Image (Widescreen)</Label>
                                <div className="grid gap-2">
                                    {slide.desktopImage.url ? (
                                        <div className="relative group aspect-video">
                                            <Image src={slide.desktopImage.url} alt="Desktop hero preview" fill className="rounded-md object-cover" />
                                            <Button type="button" variant="destructive" size="icon" className="absolute top-2 right-2 h-6 w-6 opacity-0 group-hover:opacity-100" onClick={() => removeImage('desktopImage')}>
                                                <X className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    ) : (
                                        <Label htmlFor={`hero-desktop-image-upload-${slide.id}`} className="aspect-video flex items-center justify-center border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted">
                                            <div className="text-center">
                                                <Upload className="mx-auto h-8 w-8 text-muted-foreground" />
                                                <span className="mt-2 text-sm text-muted-foreground">Upload Desktop Image</span>
                                            </div>
                                            <Input id={`hero-desktop-image-upload-${slide.id}`} type="file" className="sr-only" onChange={(e) => handleImageUpload(e, 'desktopImage')} accept="image/*" />
                                        </Label>
                                    )}
                                </div>
                            </div>
                             <div className="grid gap-3">
                                <Label>Mobile Image (Portrait)</Label>
                                <div className="grid gap-2">
                                    {slide.mobileImage.url ? (
                                        <div className="relative group aspect-[3/4]">
                                            <Image src={slide.mobileImage.url} alt="Mobile hero preview" fill className="rounded-md object-cover" />
                                            <Button type="button" variant="destructive" size="icon" className="absolute top-2 right-2 h-6 w-6 opacity-0 group-hover:opacity-100" onClick={() => removeImage('mobileImage')}>
                                                <X className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    ) : (
                                        <Label htmlFor={`hero-mobile-image-upload-${slide.id}`} className="aspect-[3/4] flex items-center justify-center border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted">
                                            <div className="text-center">
                                                <Upload className="mx-auto h-8 w-8 text-muted-foreground" />
                                                <span className="mt-2 text-sm text-muted-foreground">Upload Mobile Image</span>
                                            </div>
                                            <Input id={`hero-mobile-image-upload-${slide.id}`} type="file" className="sr-only" onChange={(e) => handleImageUpload(e, 'mobileImage')} accept="image/*" />
                                        </Label>
                                    )}
                                </div>
                            </div>
                        </div>
                        
                        <div className="grid gap-4">
                            {renderLinkEditor()}
                        </div>

                         <div className="flex justify-end">
                            <Button type="button" variant="destructive" size="sm" onClick={() => removeHeroSlide(slide.id)}>
                                <Trash2 className="mr-2 h-4 w-4" />
                                Remove Slide
                            </Button>
                        </div>
                    </div>
                </AccordionContent>
             </Card>
        </AccordionItem>
    )
}

function ItemSelectorDialog({ type, allProducts, allCategories, onSelect, currentValue }: { 
    type: 'product' | 'category',
    allProducts: Product[],
    allCategories: Category[],
    onSelect: (slug: string) => void,
    currentValue: string
}) {
    const [open, setOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    const items = useMemo(() => {
        if (type === 'product') {
            return allProducts
                .filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()))
                .map(p => ({ slug: p.slug, name: p.name, image: p.images[0]?.url }));
        }
        return allCategories
            .filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()))
            .map(c => ({ slug: c.slug, name: c.name, image: c.image }));
    }, [type, searchTerm, allProducts, allCategories]);

    const handleSelect = (slug: string) => {
        onSelect(slug);
        setOpen(false);
    };

    const selectedItemName = useMemo(() => {
        const allItems = type === 'product' ? allProducts.map(p => ({ slug: p.slug, name: p.name })) : allCategories.map(c => ({ slug: c.slug, name: c.name }));
        return allItems.find(i => i.slug === currentValue)?.name;
    }, [currentValue, type, allProducts, allCategories]);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button type="button" variant="outline" className="w-full justify-start text-left font-normal">
                    {selectedItemName ? `Selected: ${selectedItemName}` : `Select a ${type}...`}
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Select a {type}</DialogTitle>
                    <DialogDescription>Select the {type} this button should link to.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4">
                    <div className="relative">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input placeholder={`Search for ${type}s...`} className="pl-8" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                    </div>
                    <ScrollArea className="h-72 border rounded-md">
                        <Table>
                            <TableBody>
                                {items.length > 0 ? items.map(item => (
                                    <TableRow key={item.slug} onClick={() => handleSelect(item.slug)} className="cursor-pointer">
                                        <TableCell className="w-16">
                                            <Image src={item.image || '/placeholder.svg'} alt={item.name} width={40} height={40} className="rounded-md object-cover" />
                                        </TableCell>
                                        <TableCell>{item.name}</TableCell>
                                    </TableRow>
                                )) : (
                                    <TableRow>
                                        <TableCell colSpan={3} className="text-center h-24">No {type}s found.</TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </ScrollArea>
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button type="button" variant="secondary">Cancel</Button>
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

function FeaturedProductsSelector({ allProducts, selectedProducts, setSelectedProducts }: { 
    allProducts: Product[],
    selectedProducts: Product[],
    setSelectedProducts: (products: Product[]) => void
}) {
    const removeSelectedProduct = (id: string) => {
        setSelectedProducts(selectedProducts.filter(p => p.id !== id));
    };

    return (
        <div className="space-y-4">
            <ProductSelectorDialog 
                allProducts={allProducts} 
                selectedProducts={selectedProducts} 
                onSelectProducts={setSelectedProducts} 
            />
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {selectedProducts.map(p => (
                    <Card key={p.id} className="relative group">
                        <Image src={p.images[0]?.url || '/placeholder.svg'} alt={p.name} width={150} height={150} className="rounded-t-lg object-cover aspect-square w-full" />
                        <CardContent className="p-2 text-center">
                            <p className="text-xs font-medium truncate">{p.name}</p>
                        </CardContent>
                        <Button type="button" variant="destructive" size="icon" className="absolute -top-2 -right-2 h-6 w-6 opacity-0 group-hover:opacity-100" onClick={() => removeSelectedProduct(p.id)}>
                            <X className="h-4 w-4" />
                        </Button>
                    </Card>
                ))}
            </div>
        </div>
    )
}

function ProductSelectorDialog({ allProducts, selectedProducts, onSelectProducts }: { 
    allProducts: Product[],
    selectedProducts: Product[],
    onSelectProducts: (products: Product[]) => void 
}) {
    const { toast } = useToast();
    const [open, setOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [dialogSelectedProducts, setDialogSelectedProducts] = useState<Product[]>([]);

    useEffect(() => {
        if(open) {
            setDialogSelectedProducts(selectedProducts);
        }
    }, [open, selectedProducts]);

    const filteredProducts = allProducts.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));

    const handleProductToggle = (product: Product) => {
        setDialogSelectedProducts(prev => {
            const isSelected = prev.find(p => p.id === product.id);
            if (isSelected) {
                return prev.filter(p => p.id !== product.id);
            } else {
                if (prev.length >= 12) {
                    toast({
                        variant: 'destructive',
                        title: 'Limit Reached',
                        description: 'You can only select up to 12 featured products.'
                    })
                    return prev;
                }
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
                <Button type="button" variant="outline">Select Products ({selectedProducts.length} / 12)</Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl">
                <DialogHeader>
                    <DialogTitle>Select Featured Products</DialogTitle>
                    <DialogDescription>Select the products to feature on the homepage.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4">
                    <div className="relative">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input placeholder="Search for products..." className="pl-8" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                    </div>
                    <ScrollArea className="h-96 border rounded-md">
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
                                        <TableCell className="w-16">
                                            <Image src={product.images[0]?.url || '/placeholder.svg'} alt={product.name} width={40} height={40} className="rounded-md object-cover" />
                                        </TableCell>
                                        <TableCell>{product.name}</TableCell>
                                        <TableCell>{product.sku}</TableCell>
                                        <TableCell>
                                            <Badge variant={product.status === 'active' ? 'default' : 'secondary'}>{product.status}</Badge>
                                        </TableCell>
                                    </TableRow>
                                )) : (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center h-24">No products found.</TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </ScrollArea>
                    <p className="text-sm text-muted-foreground">{dialogSelectedProducts.length} / 12 products selected.</p>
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

function FeaturedCategoriesSelector({ allCategories, selectedCategories, setSelectedCategories }: { 
    allCategories: Category[],
    selectedCategories: Category[],
    setSelectedCategories: (categories: Category[]) => void
}) {
    const removeSelectedCategory = (id: string) => {
        setSelectedCategories(selectedCategories.filter(c => c.id !== id));
    };

    return (
        <div className="space-y-4">
            <CategorySelectorDialog 
                allCategories={allCategories} 
                selectedCategories={selectedCategories} 
                onSelectCategories={setSelectedCategories} 
            />
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {selectedCategories.map(c => (
                    <Card key={c.id} className="relative group">
                        <Image src={c.image || '/placeholder.svg'} alt={c.name} width={150} height={150} className="rounded-t-lg object-cover aspect-square w-full" />
                        <CardContent className="p-2 text-center">
                            <p className="text-xs font-medium truncate">{c.name}</p>
                        </CardContent>
                        <Button type="button" variant="destructive" size="icon" className="absolute -top-2 -right-2 h-6 w-6 opacity-0 group-hover:opacity-100" onClick={() => removeSelectedCategory(c.id)}>
                            <X className="h-4 w-4" />
                        </Button>
                    </Card>
                ))}
            </div>
        </div>
    )
}

function CategorySelectorDialog({ allCategories, selectedCategories, onSelectCategories }: { 
    allCategories: Category[],
    selectedCategories: Category[],
    onSelectCategories: (categories: Category[]) => void 
}) {
    const { toast } = useToast();
    const [open, setOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [dialogSelectedCategories, setDialogSelectedCategories] = useState<Category[]>([]);

    useEffect(() => {
        if(open) {
            setDialogSelectedCategories(selectedCategories);
        }
    }, [open, selectedCategories]);

    const filteredCategories = allCategories.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()));

    const handleCategoryToggle = (category: Category) => {
        setDialogSelectedCategories(prev => {
            const isSelected = prev.find(c => c.id === category.id);
            if (isSelected) {
                return prev.filter(c => c.id !== category.id);
            } else {
                if (prev.length >= 6) {
                    toast({
                        variant: 'destructive',
                        title: 'Limit Reached',
                        description: 'You can only select up to 6 featured categories.'
                    })
                    return prev;
                }
                return [...prev, category];
            }
        });
    };
    
    const handleSave = () => {
        onSelectCategories(dialogSelectedCategories);
        setOpen(false);
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button type="button" variant="outline">Select Categories ({selectedCategories.length} / 6)</Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl">
                <DialogHeader>
                    <DialogTitle>Select Featured Categories</DialogTitle>
                    <DialogDescription>Select the categories to feature on the homepage.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4">
                    <div className="relative">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input placeholder="Search for categories..." className="pl-8" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                    </div>
                    <ScrollArea className="h-96 border rounded-md">
                        <Table>
                            <TableBody>
                                {filteredCategories.length > 0 ? filteredCategories.map(category => (
                                    <TableRow key={category.id}>
                                        <TableCell className="w-12">
                                            <Checkbox
                                                checked={!!dialogSelectedCategories.find(c => c.id === category.id)}
                                                onCheckedChange={() => handleCategoryToggle(category)}
                                            />
                                        </TableCell>
                                        <TableCell className="w-16">
                                            <Image src={category.image || '/placeholder.svg'} alt={category.name} width={40} height={40} className="rounded-md object-cover" />
                                        </TableCell>
                                        <TableCell>{category.name}</TableCell>
                                        <TableCell>{category.slug}</TableCell>
                                        <TableCell>
                                            <Badge variant="secondary">{category.subCategories.length} subcategories</Badge>
                                        </TableCell>
                                    </TableRow>
                                )) : (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center h-24">No categories found.</TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </ScrollArea>
                    <p className="text-sm text-muted-foreground">{dialogSelectedCategories.length} / 6 categories selected.</p>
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

'use client';

import { useState, useMemo, useRef, useEffect } from 'react';
import Image from 'next/image';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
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
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import { Upload, ShoppingCart, Save, Loader2 } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Currency } from '@/components/shared/Currency';
import { cn } from '@/lib/utils';
import { useCart } from '@/context/CartContext';
import type { Product } from '@/lib/types';
import { motion } from 'framer-motion';
import { getPodProductOptions, getPrintSizes } from '@/lib/api';
import { Skeleton } from '@/components/ui/skeleton';

const colorHexMap: { [key: string]: string } = {
    'White': 'FFFFFF/000000',
    'Black': '000000/FFFFFF',
    'Gray': 'D1D5DB/000000',
    'Navy': '1E3A8A/FFFFFF',
    'Red': 'DC2626/FFFFFF',
    'Heather Gray': 'A1A1AA/000000',
    'Charcoal': '374151/FFFFFF',
    'Maroon': '800000/FFFFFF',
};

type PodProductOptions = { name: string; baseCost: number; colors: string[]; sizes: string[]; fibers: string[]; getImages: (color: string) => { front: string; back: string } };
type PrintSize = { name: string; cost: number; className: string; };

const shippingCost = 60;
const marginPercentage = 40;

export default function CustomProductPage() {
  const { toast } = useToast();
  const { addToCart } = useCart();
  const frontPreviewRef = useRef(null);
  const backPreviewRef = useRef(null);

  // Data state
  const [podProductsData, setPodProductsData] = useState<{ [key: string]: PodProductOptions } | null>(null);
  const [printSizes, setPrintSizes] = useState<PrintSize[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Configuration State
  const [productType, setProductType] = useState<string>('t-shirt');
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedFiber, setSelectedFiber] = useState('');
  const [printLocation, setPrintLocation] = useState<'front' | 'back' | 'both'>('front');
  const [currentView, setCurrentView] = useState<'front' | 'back'>('front');

  // Design State
  const [frontPrintSize, setFrontPrintSize] = useState<string>('');
  const [backPrintSize, setBackPrintSize] = useState<string>('');
  const [frontUploadedImage, setFrontUploadedImage] = useState<string | null>(null);
  const [backUploadedImage, setBackUploadedImage] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
        setIsLoading(true);
        try {
            const [podOptions, printOptions] = await Promise.all([
                getPodProductOptions(),
                getPrintSizes(),
            ]);
            setPodProductsData(podOptions);
            setPrintSizes(printOptions);

            // Set initial default values after data is loaded
            if (Object.keys(podOptions).length > 0) {
                const initialProductType = Object.keys(podOptions)[0];
                const initialProduct = podOptions[initialProductType];
                setProductType(initialProductType);
                setSelectedColor(initialProduct.colors[0] || '');
                setSelectedSize(initialProduct.sizes[2] || initialProduct.sizes[0] || '');
                setSelectedFiber(initialProduct.fibers[0] || '');
            }
            if (printOptions.length > 0) {
                setFrontPrintSize(printOptions[2]?.name || printOptions[0]?.name || '');
                setBackPrintSize(printOptions[0]?.name || '');
            }

        } catch (error) {
            toast({ variant: 'destructive', title: 'Failed to load options', description: 'Could not load customization options.' });
        } finally {
            setIsLoading(false);
        }
    }
    fetchData();
  }, [toast]);
  
  const productData = podProductsData ? podProductsData[productType] : null;

  const handleProductTypeChange = (value: string) => {
    if (!podProductsData) return;
    setProductType(value);
    const newProductData = podProductsData[value];
    if (newProductData) {
        setSelectedColor(newProductData.colors[0] || '');
        setSelectedSize(newProductData.sizes[2] || newProductData.sizes[0] || '');
        setSelectedFiber(newProductData.fibers[0] || '');
    }
  };
  
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, view: 'front' | 'back') => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        toast({ variant: 'destructive', title: 'File too large', description: 'Please upload an image smaller than 5MB.' });
        return;
      }
      const imageUrl = URL.createObjectURL(file);
      if (view === 'front') setFrontUploadedImage(imageUrl);
      else setBackUploadedImage(imageUrl);
    }
  };

  const priceCalculation = useMemo(() => {
    if (!productData) return { baseCost: 0, printCost: 0, finalPrice: 0 };
    const baseCost = productData.baseCost;
    let printCost = 0;
    if ((printLocation === 'front' || printLocation === 'both') && frontUploadedImage) {
      printCost += printSizes.find(p => p.name === frontPrintSize)?.cost || 0;
    }
    if ((printLocation === 'back' || printLocation === 'both') && backUploadedImage) {
      printCost += printSizes.find(p => p.name === backPrintSize)?.cost || 0;
    }

    const totalCost = baseCost + printCost + shippingCost;
    const margin = totalCost * (marginPercentage / 100);
    const finalPrice = totalCost + margin;
    
    return { baseCost, printCost, finalPrice };
  }, [productData, printLocation, frontPrintSize, backPrintSize, frontUploadedImage, backUploadedImage, printSizes]);
  
  const handleAddToCart = () => {
    if (!productData) return;
    if (!frontUploadedImage && !backUploadedImage) {
        toast({ variant: 'destructive', title: 'No Design Uploaded', description: 'Please upload a design to print.' });
        return;
    }

    const mockProduct: Product = {
        id: `custom-${productType}-${Date.now()}`,
        name: `Custom ${productData.name}`,
        slug: `custom-${productType}`,
        sku: `CUSTOM-${productType.toUpperCase()}-${selectedSize}`,
        status: 'active',
        description: `Custom ${productData.name} with your design. Size: ${selectedSize}, Color: ${selectedColor}.`,
        images: [{ id: 'custom', url: frontUploadedImage || backUploadedImage || '' }],
        price: priceCalculation.finalPrice,
        originalPrice: priceCalculation.finalPrice,
        category: { id: 'cat-3', name: 'Custom' },
        stock: 999,
        productType: 'pod',
        sizes: [selectedSize],
        colors: [selectedColor],
    };
    
    addToCart(mockProduct, 1, selectedSize, selectedColor);
    toast({ title: 'Added to Cart', description: `Your custom ${productData.name} is in the cart.` });
  }

  const handleSaveDesign = () => {
    toast({ title: 'Design Saved!', description: 'Your custom design has been saved to your account (mock action).' });
  };
  
  const renderPrintOptions = (view: 'front' | 'back') => (
    <div className="p-4 border rounded-md space-y-4 bg-background/50">
        <h4 className="font-semibold capitalize">{view} Print</h4>
        <div>
            <Label>Print Size</Label>
            <Select 
              value={view === 'front' ? frontPrintSize : backPrintSize} 
              onValueChange={view === 'front' ? setFrontPrintSize : setBackPrintSize}
              disabled={printSizes.length === 0}
            >
                <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                <SelectContent>
                    {printSizes.map(s => <SelectItem key={s.name} value={s.name}>{s.name} (+<Currency amount={s.cost} />)</SelectItem>)}
                </SelectContent>
            </Select>
        </div>
        <div>
            <Label htmlFor={`${view}-upload`} className="w-full inline-flex items-center justify-center gap-2 rounded-md border border-input bg-background h-10 px-4 py-2 text-sm font-medium hover:bg-accent cursor-pointer">
                <Upload className="h-4 w-4" />
                {(view === 'front' && frontUploadedImage) || (view === 'back' && backUploadedImage) ? `Change ${view} Design` : `Upload ${view} Design`}
            </Label>
            <Input id={`${view}-upload`} type="file" className="sr-only" onChange={(e) => handleImageUpload(e, view)} accept="image/png, image/jpeg, image/svg+xml" />
        </div>
    </div>
  );

  const productImages = productData?.getImages(selectedColor);
  const frontPrintSizeClass = printSizes.find(p => p.name === frontPrintSize)?.className || 'w-1/2 h-1/2';
  const backPrintSizeClass = printSizes.find(p => p.name === backPrintSize)?.className || 'w-1/2 h-1/2';

  const SinglePreview = ({ view }: { view: 'front' | 'back' }) => {
    const previewRef = view === 'front' ? frontPreviewRef : backPreviewRef;
    const imageUrl = view === 'front' ? productImages?.front : productImages?.back;
    
    let uploadedImage = null;
    let printSizeClass = '';

    if (view === 'front' && (printLocation === 'front' || printLocation === 'both')) {
      uploadedImage = frontUploadedImage;
      printSizeClass = frontPrintSizeClass;
    } else if (view === 'back' && (printLocation === 'back' || printLocation === 'both')) {
      uploadedImage = backUploadedImage;
      printSizeClass = backPrintSizeClass;
    }

    if (!imageUrl) return <Skeleton className="aspect-square w-full" />

    return (
        <div className="space-y-2">
            <div ref={previewRef} className="relative aspect-square bg-muted rounded-md overflow-hidden">
                <Image
                    key={`${productType}-${view}-${selectedColor}`}
                    src={imageUrl}
                    alt={`${productData?.name} mockup - ${view}`}
                    fill
                    className="object-contain"
                    priority
                    data-ai-hint={`${productType} mockup`}
                />
                {uploadedImage && (
                    <motion.div
                        drag
                        dragConstraints={previewRef}
                        dragMomentum={false}
                        className={cn("absolute top-1/4 left-1/4 cursor-grab active:cursor-grabbing", printSizeClass)}
                    >
                        <Image src={uploadedImage} alt={`Uploaded ${view} design`} layout="fill" className="object-contain pointer-events-none" />
                    </motion.div>
                )}
            </div>
        </div>
    );
};

if (isLoading) {
    return (
        <div className="px-4 sm:px-6 lg:px-8 py-12">
            <div className="grid lg:grid-cols-2 gap-12 items-start">
                <Skeleton className="w-full aspect-square sticky top-24" />
                <div className="space-y-8">
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-48 w-full" />
                    <Skeleton className="h-32 w-full" />
                    <Skeleton className="h-24 w-full" />
                </div>
            </div>
        </div>
    );
}

if (!productData) {
    return (
        <div className="px-4 sm:px-6 lg:px-8 py-12 text-center">
            <h1 className="text-2xl font-bold">Customization Not Available</h1>
            <p className="text-muted-foreground mt-2">The custom apparel service is currently unavailable. Please check back later.</p>
        </div>
    )
}

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-12 overflow-x-hidden">
      <header className="mb-12">
        <h1 className="text-4xl font-extrabold tracking-tight">Create Your Apparel</h1>
        <p className="mt-2 text-lg text-muted-foreground">Follow the steps to configure and design your custom product.</p>
      </header>

      <div className="grid lg:grid-cols-2 gap-12 items-start">
        {/* Left Column: Preview */}
        <div className="sticky top-24 self-start">
          <Card>
            <CardContent className="p-4">
              <SinglePreview view={currentView} />
              <div className="mt-4 grid grid-cols-2 gap-2">
                <Button variant={currentView === 'front' ? 'default' : 'outline'} onClick={() => setCurrentView('front')}>
                  Front
                </Button>
                <Button variant={currentView === 'back' ? 'default' : 'outline'} onClick={() => setCurrentView('back')}>
                  Back
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Options */}
        <div className="space-y-8">
            {/* Step 1: Configuration */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-3">
                        <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z" /></svg>
                        Step 1: Configure Product
                    </CardTitle>
                    <CardDescription>Get the basics right. Choose your product, color, and fit.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div>
                      <Label className="text-base font-semibold">Product Type</Label>
                       <RadioGroup value={productType} onValueChange={(v: any) => handleProductTypeChange(v)} className="grid grid-cols-2 gap-4 mt-3">
                           {podProductsData && Object.keys(podProductsData).map(type => (
                               <div key={type}>
                                <RadioGroupItem value={type} id={type} className="peer sr-only" />
                                <Label htmlFor={type} className="flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                    <svg className="mb-2 h-7 w-7" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={type === 't-shirt' ? "M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z" : "M12 2C9.23858 2 7 4.23858 7 7V12H5V20H19V12H17V7C17 4.23858 14.7614 2 12 2Z"} /></svg>
                                    {podProductsData[type].name}
                                </Label>
                               </div>
                           ))}
                       </RadioGroup>
                    </div>
                     <div>
                        <Label className="text-base font-semibold">Color: <span className="text-muted-foreground font-normal">{selectedColor}</span></Label>
                        <RadioGroup value={selectedColor} onValueChange={setSelectedColor} className="mt-3 flex flex-wrap gap-4">
                        {productData.colors.map((color) => (
                            <div key={color}>
                            <RadioGroupItem value={color} id={`color-${color}`} className="peer sr-only" />
                            <Label htmlFor={`color-${color}`} className="flex cursor-pointer items-center justify-center rounded-full w-8 h-8 border-2 border-transparent ring-2 ring-transparent ring-offset-2 ring-offset-background peer-data-[state=checked]:ring-primary" style={{ backgroundColor: color.toLowerCase().replace(/\s+/g, '') }} title={color} />
                            </div>
                        ))}
                        </RadioGroup>
                    </div>
                    <div>
                        <Label className="text-base font-semibold">Size: <span className="text-muted-foreground font-normal">{selectedSize}</span></Label>
                        <RadioGroup value={selectedSize} onValueChange={setSelectedSize} className="mt-3 flex flex-wrap gap-3">
                        {productData.sizes.map((size) => (
                            <div key={size}>
                            <RadioGroupItem value={size} id={`size-${size}`} className="peer sr-only" />
                            <Label htmlFor={`size-${size}`} className="flex h-10 w-12 cursor-pointer items-center justify-center rounded-md border-2 border-muted bg-popover text-base font-semibold hover:bg-accent peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary peer-data-[state=checked]:text-primary-foreground">
                                {size}
                            </Label>
                            </div>
                        ))}
                        </RadioGroup>
                    </div>
                    <div>
                        <Label className="text-base font-semibold">Cloth Fiber</Label>
                        <Select value={selectedFiber} onValueChange={setSelectedFiber}>
                            <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                            <SelectContent>{productData.fibers.map(fiber => <SelectItem key={fiber} value={fiber}>{fiber}</SelectItem>)}</SelectContent>
                        </Select>
                    </div>
                    <div>
                        <Label className="text-base font-semibold">Print Location</Label>
                        <Select value={printLocation} onValueChange={(v: 'front' | 'back' | 'both') => setPrintLocation(v)}>
                            <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="front">Front Only</SelectItem>
                                <SelectItem value="back">Back Only</SelectItem>
                                <SelectItem value="both">Front & Back</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* Step 2: Design */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-3">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6"><path d="m9.06 11.9 8.07-8.06a2.85 2.85 0 1 1 4.03 4.03l-8.06 8.08"/><path d="M7.07 14.94c-1.66 0-3 1.35-3 3.02 0 1.33-1.74 1.9-3.21.84A2 2 0 0 1 .96 16.5c0-1.1.9-2 2-2h4.11"/><path d="m15.21 2.09-1.06 1.06"/><path d="M12.38 5.91 11.32 6.97"/><path d="M9.55 8.79 8.5 9.85"/><path d="M6.72 11.67 5.66 12.73"/></svg>
                        Step 2: Design Your Product
                    </CardTitle>
                    <CardDescription>Upload your artwork and place it on the product. You can drag the design to position it.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    {(printLocation === 'front' || printLocation === 'both') && renderPrintOptions('front')}
                    {(printLocation === 'back' || printLocation === 'both') && renderPrintOptions('back')}
                </CardContent>
            </Card>

            {/* Step 3: Checkout */}
            <Card className="sticky bottom-4 shadow-xl">
                <CardHeader>
                    <CardTitle>Total Price</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                    <div className="flex justify-between text-muted-foreground"><span>Base Price ({productData.name}, {selectedSize})</span> <Currency amount={priceCalculation.baseCost} /></div>
                    <div className="flex justify-between text-muted-foreground"><span>Print Cost</span> <span>+ <Currency amount={priceCalculation.printCost} /></span></div>
                    <div className="flex justify-between text-muted-foreground"><span>Shipping</span> <span>+ <Currency amount={shippingCost} /></span></div>
                    <Separator />
                    <div className="flex justify-between text-xl font-bold"><span>Final Price</span> <Currency amount={priceCalculation.finalPrice} /></div>
                </CardContent>
                <CardFooter className="grid grid-cols-2 gap-4">
                    <Button size="lg" variant="outline" className="w-full font-bold" onClick={handleSaveDesign}>
                        <Save className="mr-2 h-5 w-5" /> Save
                    </Button>
                    <Button size="lg" className="w-full font-bold" onClick={handleAddToCart}>
                        <ShoppingCart className="mr-2 h-5 w-5" /> Add to Cart
                    </Button>
                </CardFooter>
            </Card>
        </div>
      </div>
    </div>
  );
}

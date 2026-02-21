'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter
} from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHeader, TableHead, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { Trash2, PlusCircle, Loader2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { useCurrency } from '@/components/shared/Currency';
import { Checkbox } from '@/components/ui/checkbox';
import { getPodPricing, savePodPricing } from '@/lib/api';
import { Skeleton } from '@/components/ui/skeleton';

type SizeCost = {
    size: string;
    cost: number;
};

type PrintSizeCost = {
    size: string;
    cost: number;
};

type MarginType = 'percentage' | 'fixed';

export type PodPricing = {
    sizeCosts: SizeCost[];
    printSizeCosts: PrintSizeCost[];
    shippingCost: number;
    margin: number;
    marginType: MarginType;
    availableColors: string[];
};

const ALL_POSSIBLE_COLORS = ['White', 'Black', 'Gray', 'Navy', 'Red', 'Heather Gray', 'Charcoal', 'Maroon', 'Royal Blue', 'Green', 'Yellow', 'Pink'];

const emptyPricing: PodPricing = {
    sizeCosts: [],
    printSizeCosts: [],
    shippingCost: 0,
    margin: 0,
    marginType: 'percentage',
    availableColors: [],
};

export default function PodPricingPage() {
    const { toast } = useToast();
    const [tshirtPricing, setTshirtPricing] = useState<PodPricing | null>(null);
    const [hoodiePricing, setHoodiePricing] = useState<PodPricing | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            try {
                const [tshirtData, hoodieData] = await Promise.all([
                    getPodPricing('tshirt'),
                    getPodPricing('hoodie')
                ]);
                setTshirtPricing(tshirtData || emptyPricing);
                setHoodiePricing(hoodieData || emptyPricing);
            } catch (error) {
                toast({ variant: 'destructive', title: 'Error', description: 'Failed to load pricing data.'});
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, [toast]);

    const handleSave = async (productType: 'T-Shirt' | 'Hoodie') => {
        const dataToSave = productType === 'T-Shirt' ? tshirtPricing : hoodiePricing;
        if (!dataToSave) return;
        
        await savePodPricing(productType.toLowerCase(), dataToSave);
        toast({
            title: 'Pricing Saved',
            description: `${productType} pricing has been updated.`,
        });
    };
    
    const handlePricingChange = <T extends keyof PodPricing>(
        setter: React.Dispatch<React.SetStateAction<PodPricing | null>>,
        field: T,
        value: PodPricing[T]
    ) => {
        setter(prev => prev ? ({...prev, [field]: value}) : null);
    };

    const handleSizeCostChange = (
        setter: React.Dispatch<React.SetStateAction<PodPricing | null>>,
        index: number,
        key: keyof SizeCost,
        value: string | number
    ) => {
        setter(prev => {
            if (!prev) return null;
            const newSizeCosts = [...prev.sizeCosts];
            // @ts-ignore
            newSizeCosts[index][key] = typeof value === 'string' && key === 'cost' ? Number(value) : value;
            return {...prev, sizeCosts: newSizeCosts};
        });
    };

    const addSizeCost = (setter: React.Dispatch<React.SetStateAction<PodPricing | null>>) => {
        setter(prev => prev ? ({
            ...prev,
            sizeCosts: [...prev.sizeCosts, { size: '', cost: 0 }]
        }) : null);
    };

    const removeSizeCost = (setter: React.Dispatch<React.SetStateAction<PodPricing | null>>, index: number) => {
        setter(prev => prev ? ({
            ...prev,
            sizeCosts: prev.sizeCosts.filter((_, i) => i !== index)
        }) : null);
    };
    
    const handlePrintSizeCostChange = (
        setter: React.Dispatch<React.SetStateAction<PodPricing | null>>,
        index: number,
        key: keyof PrintSizeCost,
        value: string | number
    ) => {
        setter(prev => {
            if (!prev) return null;
            const newPrintSizeCosts = [...prev.printSizeCosts];
            // @ts-ignore
            newPrintSizeCosts[index][key] = typeof value === 'string' && key === 'cost' ? Number(value) : value;
            return {...prev, printSizeCosts: newPrintSizeCosts};
        });
    };
    
    const addPrintSizeCost = (setter: React.Dispatch<React.SetStateAction<PodPricing | null>>) => {
        setter(prev => prev ? ({
            ...prev,
            printSizeCosts: [...prev.printSizeCosts, { size: '', cost: 0 }]
        }) : null);
    };

    const removePrintSizeCost = (setter: React.Dispatch<React.SetStateAction<PodPricing | null>>, index: number) => {
        setter(prev => prev ? ({
            ...prev,
            printSizeCosts: prev.printSizeCosts.filter((_, i) => i !== index)
        }) : null);
    };

    const handleColorToggle = (
        setter: React.Dispatch<React.SetStateAction<PodPricing | null>>,
        color: string,
        checked: boolean
    ) => {
        setter(prev => {
            if (!prev) return null;
            const newColors = checked
                ? [...prev.availableColors, color]
                : prev.availableColors.filter(c => c !== color);
            return { ...prev, availableColors: newColors };
        });
    };


    const renderPricingForm = (
        pricing: PodPricing | null,
        setter: React.Dispatch<React.SetStateAction<PodPricing | null>>,
        productName: 'T-Shirt' | 'Hoodie'
    ) => {
        if (!pricing) {
            return <div className="p-8 text-center">No pricing data available for {productName}.</div>
        }
       return (
       <div className="space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle>{productName} Pricing</CardTitle>
                    <CardDescription>Define the base costs, additions, and margin for POD {productName.toLowerCase()}s.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-8">
                    
                    {/* Raw Cloth Size Cost */}
                    <div>
                        <h3 className="font-medium mb-2">Raw Cloth Cost per Size</h3>
                        <Card className="border">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Size</TableHead>
                                        <TableHead>Cost</TableHead>
                                        <TableHead className="w-[50px]"></TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {pricing.sizeCosts.map((sizeCost, index) => (
                                        <TableRow key={index}>
                                            <TableCell>
                                                <Input value={sizeCost.size} onChange={(e) => handleSizeCostChange(setter, index, 'size', e.target.value)} placeholder="e.g. 4XL" />
                                            </TableCell>
                                            <TableCell>
                                                <div className="relative">
                                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">₹</span>
                                                    <Input type="number" className="pl-6" value={sizeCost.cost} onChange={(e) => handleSizeCostChange(setter, index, 'cost', e.target.value)} />
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Button variant="ghost" size="icon" onClick={() => removeSizeCost(setter, index)}>
                                                    <Trash2 className="h-4 w-4 text-destructive" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                            <CardFooter className="pt-4 justify-end">
                                <Button type="button" variant="outline" size="sm" onClick={() => addSizeCost(setter)}>
                                    <PlusCircle className="mr-2 h-4 w-4" />
                                    Add Size
                                </Button>
                            </CardFooter>
                        </Card>
                    </div>

                    <Card>
                        <CardHeader>
                            <CardTitle>Available Colors</CardTitle>
                            <CardDescription>Select the colors available for this product type.</CardDescription>
                        </CardHeader>
                        <CardContent>
                             <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                {ALL_POSSIBLE_COLORS.map((color) => (
                                    <div key={color} className="flex items-center space-x-2">
                                        <Checkbox
                                            id={`color-${productName}-${color.replace(/\s+/g, '-')}`}
                                            checked={pricing.availableColors.includes(color)}
                                            onCheckedChange={(checked) => handleColorToggle(setter, color, checked as boolean)}
                                        />
                                        <Label htmlFor={`color-${productName}-${color.replace(/\s+/g, '-')}`} className="flex items-center gap-2 cursor-pointer">
                                            <span className="h-4 w-4 rounded-full border" style={{ backgroundColor: color.toLowerCase().replace(/\s+/g, '') }}></span>
                                            {color}
                                        </Label>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                    
                    {/* Other Costs */}
                    <div className="grid md:grid-cols-2 gap-6 border p-4 rounded-lg">
                        <div className="grid gap-3">
                            <Label>Default Shipping Cost</Label>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">₹</span>
                                <Input 
                                    type="number" 
                                    className="pl-6" 
                                    value={pricing.shippingCost}
                                    onChange={e => handlePricingChange(setter, 'shippingCost', Number(e.target.value))}
                                    placeholder="e.g. 60" 
                                />
                            </div>
                        </div>
                    </div>

                    {/* Print Size Costs */}
                    <div>
                        <h3 className="font-medium mb-2">Print Size Costs</h3>
                        <Card className="border">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Print Size</TableHead>
                                        <TableHead>Cost</TableHead>
                                        <TableHead className="w-[50px]"></TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {pricing.printSizeCosts.map((sizeCost, index) => (
                                        <TableRow key={index}>
                                            <TableCell>
                                                <Input value={sizeCost.size} onChange={(e) => handlePrintSizeCostChange(setter, index, 'size', e.target.value)} placeholder="e.g. A4" />
                                            </TableCell>
                                            <TableCell>
                                                <div className="relative">
                                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">₹</span>
                                                    <Input type="number" className="pl-6" value={sizeCost.cost} onChange={(e) => handlePrintSizeCostChange(setter, index, 'cost', e.target.value)} />
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Button variant="ghost" size="icon" onClick={() => removePrintSizeCost(setter, index)}>
                                                    <Trash2 className="h-4 w-4 text-destructive" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                            <CardFooter className="pt-4 justify-end">
                                <Button type="button" variant="outline" size="sm" onClick={() => addPrintSizeCost(setter)}>
                                    <PlusCircle className="mr-2 h-4 w-4" />
                                    Add Print Size
                                </Button>
                            </CardFooter>
                        </Card>
                    </div>

                    {/* Margin */}
                    <div className="grid md:grid-cols-2 gap-6 border p-4 rounded-lg">
                        <div className="grid gap-3">
                            <Label>Profit Margin Type</Label>
                            <Select value={pricing.marginType} onValueChange={(v) => handlePricingChange(setter, 'marginType', v as MarginType)}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="percentage">Percentage (%)</SelectItem>
                                    <SelectItem value="fixed">Fixed Amount (₹)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid gap-3">
                            <Label>Profit Margin Value</Label>
                            <div className="relative">
                                <Input 
                                    type="number" 
                                    className={pricing.marginType === 'percentage' ? 'pr-8' : 'pl-6'}
                                    value={pricing.margin}
                                    onChange={e => handlePricingChange(setter, 'margin', Number(e.target.value))}
                                    placeholder={pricing.marginType === 'percentage' ? 'e.g. 40' : 'e.g. 500'}
                                />
                                <span className="absolute top-1/2 -translate-y-1/2 text-sm text-muted-foreground"
                                    style={pricing.marginType === 'percentage' ? { right: '0.75rem' } : { left: '0.75rem' }}
                                >
                                    {pricing.marginType === 'percentage' ? '%' : '₹'}
                                </span>
                            </div>
                            <p className="text-xs text-muted-foreground">This {pricing.marginType} will be added to the total cost to calculate the final selling price.</p>
                        </div>
                    </div>

                </CardContent>
                <CardFooter>
                    <Button onClick={() => handleSave(productName)}>Save {productName} Pricing</Button>
                </CardFooter>
            </Card>
            <PriceCalculator pricing={pricing} productName={productName} />
       </div>
    )};

    if (isLoading) {
        return (
            <div className="space-y-4">
                <Skeleton className="h-10 w-48" />
                <Skeleton className="h-8 w-full" />
                <div className="pt-4">
                    <Skeleton className="h-64 w-full" />
                </div>
            </div>
        )
    }

    return (
      <div className="space-y-8">
        <div>
            <h1 className="text-2xl font-semibold tracking-tight">POD Pricing</h1>
            <p className="text-muted-foreground mt-1">
                Set up the pricing structure for your Print-on-Demand products.
            </p>
        </div>
        
        <Tabs defaultValue="tshirt" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="tshirt">T-Shirts</TabsTrigger>
                <TabsTrigger value="hoodie">Hoodies</TabsTrigger>
            </TabsList>
            <TabsContent value="tshirt">
                {renderPricingForm(tshirtPricing, setTshirtPricing, 'T-Shirt')}
            </TabsContent>
            <TabsContent value="hoodie">
                {renderPricingForm(hoodiePricing, setHoodiePricing, 'Hoodie')}
            </TabsContent>
        </Tabs>
      </div>
    );
  }

function PriceCalculator({ pricing, productName }: { pricing: PodPricing; productName: string }) {
  const [selectedSize, setSelectedSize] = useState<string>(pricing.sizeCosts[0]?.size || '');
  const [printPosition, setPrintPosition] = useState<'front' | 'back' | 'both'>('front');
  const [frontPrintSize, setFrontPrintSize] = useState<string>(pricing.printSizeCosts[0]?.size || '');
  const [backPrintSize, setBackPrintSize] = useState<string>(pricing.printSizeCosts[0]?.size || '');

  const [calculation, setCalculation] = useState({
    baseCost: 0,
    printCost: 0,
    shippingCost: 0,
    totalCost: 0,
    margin: 0,
    finalPrice: 0,
  });

  const { formatCurrency } = useCurrency();

  useEffect(() => {
    // Reset print sizes if position changes, to avoid using a hidden value
    if (printPosition === 'front') {
        setBackPrintSize(pricing.printSizeCosts[0]?.size || '');
    } else if (printPosition === 'back') {
        setFrontPrintSize(pricing.printSizeCosts[0]?.size || '');
    }
  }, [printPosition, pricing.printSizeCosts]);

  useEffect(() => {
    // Ensure selectedSize is valid
    if (!pricing.sizeCosts.some(s => s.size === selectedSize) && pricing.sizeCosts.length > 0) {
      setSelectedSize(pricing.sizeCosts[0].size || '');
    }
    
    // Ensure selectedPrintSizes are valid
    if (!pricing.printSizeCosts.some(p => p.size === frontPrintSize) && pricing.printSizeCosts.length > 0) {
        setFrontPrintSize(pricing.printSizeCosts[0].size || '');
    }
    if (!pricing.printSizeCosts.some(p => p.size === backPrintSize) && pricing.printSizeCosts.length > 0) {
        setBackPrintSize(pricing.printSizeCosts[0].size || '');
    }

    const sizeCost = pricing.sizeCosts.find(s => s.size === selectedSize)?.cost || 0;
    
    let printCost = 0;
    if (printPosition === 'front') {
        printCost = pricing.printSizeCosts.find(p => p.size === frontPrintSize)?.cost || 0;
    } else if (printPosition === 'back') {
        printCost = pricing.printSizeCosts.find(p => p.size === backPrintSize)?.cost || 0;
    } else if (printPosition === 'both') {
        const frontCost = pricing.printSizeCosts.find(p => p.size === frontPrintSize)?.cost || 0;
        const backCost = pricing.printSizeCosts.find(p => p.size === backPrintSize)?.cost || 0;
        printCost = frontCost + backCost;
    }

    const shippingCost = pricing.shippingCost;
    const totalCost = sizeCost + printCost + shippingCost;

    let marginAmount = 0;
    let finalPrice = 0;

    if (pricing.marginType === 'percentage') {
      marginAmount = totalCost * (pricing.margin / 100);
      finalPrice = totalCost + marginAmount;
    } else { // fixed
      marginAmount = pricing.margin;
      finalPrice = totalCost + marginAmount;
    }

    setCalculation({
      baseCost: sizeCost,
      printCost,
      shippingCost,
      totalCost,
      margin: marginAmount,
      finalPrice,
    });

  }, [selectedSize, printPosition, frontPrintSize, backPrintSize, pricing]);

  const getPrintCostLabel = () => {
    if (printPosition === 'front') return `Print Cost (Front: ${frontPrintSize})`;
    if (printPosition === 'back') return `Print Cost (Back: ${backPrintSize})`;
    if (printPosition === 'both') {
        if(frontPrintSize === backPrintSize) return `Print Cost (Front+Back: ${frontPrintSize})`;
        return `Print Cost (F: ${frontPrintSize}, B: ${backPrintSize})`;
    }
    return 'Print Cost';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{productName} Price Calculator</CardTitle>
        <CardDescription>
          Select options to see a live preview of the final customer price.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label>Size</Label>
            <Select value={selectedSize} onValueChange={setSelectedSize} disabled={pricing.sizeCosts.length === 0}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {pricing.sizeCosts.filter(s => s.size).map(s => <SelectItem key={s.size} value={s.size}>{s.size}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
           <div className="grid gap-2">
            <Label>Print Position</Label>
            <Select value={printPosition} onValueChange={(v) => setPrintPosition(v as any)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                    <SelectItem value="front">Front Only</SelectItem>
                    <SelectItem value="back">Back Only</SelectItem>
                    <SelectItem value="both">Front & Back</SelectItem>
                </SelectContent>
            </Select>
          </div>
        </div>

        {printPosition !== 'both' && (printPosition === 'front' || printPosition === 'back') && (
            <div className="grid gap-2">
                <Label>{printPosition === 'front' ? 'Front' : 'Back'} Print Size</Label>
                <Select
                    value={printPosition === 'front' ? frontPrintSize : backPrintSize}
                    onValueChange={printPosition === 'front' ? setFrontPrintSize : setBackPrintSize}
                    disabled={pricing.printSizeCosts.length === 0}
                    >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                        {pricing.printSizeCosts.filter(p => p.size).map(p => <SelectItem key={p.size} value={p.size}>{p.size}</SelectItem>)}
                    </SelectContent>
                </Select>
            </div>
        )}

        {printPosition === 'both' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="grid gap-2">
                    <Label>Front Print Size</Label>
                    <Select value={frontPrintSize} onValueChange={setFrontPrintSize} disabled={pricing.printSizeCosts.length === 0}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                            {pricing.printSizeCosts.filter(p => p.size).map(p => <SelectItem key={p.size} value={p.size}>{p.size}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
                <div className="grid gap-2">
                    <Label>Back Print Size</Label>
                    <Select value={backPrintSize} onValueChange={setBackPrintSize} disabled={pricing.printSizeCosts.length === 0}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                            {pricing.printSizeCosts.filter(p => p.size).map(p => <SelectItem key={p.size} value={p.size}>{p.size}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
            </div>
        )}

        <Separator />
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Base Cost ({selectedSize})</span>
            <span>{formatCurrency(calculation.baseCost)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground capitalize">{getPrintCostLabel()}</span>
            <span>+ {formatCurrency(calculation.printCost)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Shipping Cost</span>
            <span>+ {formatCurrency(calculation.shippingCost)}</span>
          </div>
          <Separator />
           <div className="flex justify-between font-medium">
            <span className="text-muted-foreground">Total Cost</span>
            <span>{formatCurrency(calculation.totalCost)}</span>
          </div>
           <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Profit Margin ({pricing.margin}{pricing.marginType === 'percentage' ? '%' : '₹'})</span>
            <span>+ {formatCurrency(calculation.margin)}</span>
          </div>
        </div>
      </CardContent>
      <CardFooter className="bg-muted/50 p-4 flex justify-between items-center">
        <span className="text-lg font-bold">Final Selling Price</span>
        <span className="text-2xl font-extrabold text-primary">{formatCurrency(calculation.finalPrice)}</span>
      </CardFooter>
    </Card>
  );
}

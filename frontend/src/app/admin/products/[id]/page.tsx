'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { getAdminProductById, getCategories } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { ChevronLeft, Upload, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import type { Product, Category } from '@/lib/types';
import { Switch } from '@/components/ui/switch';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';

// These are initial values, admin can add more
const INITIAL_SIZES = ['S', 'M', 'L', 'XL', 'XXL', '30', '32', '34', '36', 'One Size'];
const INITIAL_COLORS = ['Black', 'White', 'Gray', 'Navy', 'Heather Gray', 'Red', 'Blue', 'Khaki', 'Olive', 'Charcoal', 'Maroon'];


export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  
  const [categories, setCategories] = useState<Category[]>([]);
  const productId = params.id as string;
  
  const [isLoading, setIsLoading] = useState(true);
  const [product, setProduct] = useState<Product | undefined>(undefined);
  
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState(0);
  const [originalPrice, setOriginalPrice] = useState(0);
  const [discount, setDiscount] = useState('');
  const [cost, setCost] = useState(0);
  const [stock, setStock] = useState(0);
  const [category, setCategory] = useState('');
  const [productType, setProductType] = useState('normal');
  const [sku, setSku] = useState('');
  const [status, setStatus] = useState<'active' | 'inactive'>('active');
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  
  const [allSizes, setAllSizes] = useState(INITIAL_SIZES);
  const [allColors, setAllColors] = useState(INITIAL_COLORS);
  const [isSizeDialogOpen, setIsSizeDialogOpen] = useState(false);
  const [newSize, setNewSize] = useState('');
  const [isColorDialogOpen, setIsColorDialogOpen] = useState(false);
  const [newColor, setNewColor] = useState('');

  const [productImages, setProductImages] = useState<(Product['images'][0] & { file?: File })[]>([]);
  const [viewingImage, setViewingImage] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [fetchedProduct, fetchedCategories] = await Promise.all([
          getAdminProductById(productId),
          getCategories()
        ]);
        
        setCategories(fetchedCategories);

        if (fetchedProduct) {
            setProduct(fetchedProduct);
            setName(fetchedProduct.name || '');
            setDescription(fetchedProduct.description || '');
            setPrice(fetchedProduct.price || 0);
            setOriginalPrice(fetchedProduct.originalPrice || 0);
            setCost(fetchedProduct.cost || 0);
            setStock(fetchedProduct.stock || 0);
            setCategory(fetchedProduct.category?.id || '');
            setProductType(fetchedProduct.productType || 'normal');
            setSku(fetchedProduct.sku || '');
            setStatus(fetchedProduct.status || 'active');
            setSelectedSizes(fetchedProduct.sizes || []);
            setSelectedColors(fetchedProduct.colors || []);
            setProductImages(fetchedProduct.images || []);
        } else {
          // Product not found
          console.error('Product not found:', productId);
        }
      } catch (error) {
        console.error('Error fetching product:', error);
      }
      setIsLoading(false);
    };
    fetchData();
  }, [productId]);

  useEffect(() => {
    if (originalPrice > 0 && price > 0 && originalPrice > price) {
        const discountValue = ((originalPrice - price) / originalPrice) * 100;
        if (discountValue.toFixed(0) !== discount) {
            setDiscount(discountValue.toFixed(0));
        }
    } else if (discount !== '') {
        setDiscount('');
    }
  }, [price, originalPrice, discount]);

  const handleDiscountChange = (newDiscountStr: string) => {
    setDiscount(newDiscountStr);
    const newDiscount = parseFloat(newDiscountStr);
    if (!isNaN(newDiscount) && originalPrice > 0 && newDiscount >= 0 && newDiscount <= 100) {
        const newPrice = originalPrice * (1 - newDiscount / 100);
        setPrice(parseFloat(newPrice.toFixed(2)));
    }
  };

  const handleSizeChange = (size: string) => {
    setSelectedSizes(prev => 
        prev.includes(size) ? prev.filter(s => s !== size) : [...prev, size]
    );
  };

  const handleColorChange = (color: string) => {
    setSelectedColors(prev => 
        prev.includes(color) ? prev.filter(c => c !== color) : [...prev, color]
    );
  };

  const handleAddNewSize = () => {
    if (newSize && !allSizes.includes(newSize.trim())) {
        const trimmedSize = newSize.trim();
        setAllSizes(prev => [...prev, trimmedSize].sort());
        setSelectedSizes(prev => [...prev, trimmedSize]);
        setNewSize('');
        setIsSizeDialogOpen(false);
    } else {
        toast({
            variant: "destructive",
            title: "Invalid Size",
            description: newSize ? "This size already exists." : "Please enter a size name."
        })
    }
  };

  const handleAddNewColor = () => {
    if (newColor && !allColors.includes(newColor.trim())) {
        const trimmedColor = newColor.trim();
        setAllColors(prev => [...prev, trimmedColor].sort());
        setSelectedColors(prev => [...prev, trimmedColor]);
        setNewColor('');
        setIsColorDialogOpen(false);
    } else {
        toast({
            variant: "destructive",
            title: "Invalid Color",
            description: newColor ? "This color already exists." : "Please enter a color name."
        })
    }
  };

  const handleColorImageUpload = (e: React.ChangeEvent<HTMLInputElement>, color: string) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      const newImages = files.map(file => ({
        id: `new-${color}-${file.name}-${Date.now()}`,
        url: URL.createObjectURL(file),
        color: color,
        file: file,
      }));
      setProductImages(prev => [...prev, ...newImages]);
    }
  };

  const handleGeneralImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      const newImages = filesArray.map(file => ({
        id: `new-general-${Date.now()}-${Math.random()}`,
        url: URL.createObjectURL(file),
        file: file,
      }));
      setProductImages(prev => [...prev, ...newImages]);
    }
  };

  const removeImage = (id: string) => {
    setProductImages(prev => {
      const imageToRemove = prev.find(img => img.id === id);
      if (imageToRemove?.file) {
        URL.revokeObjectURL(imageToRemove.url);
      }
      return prev.filter(img => img.id !== id);
    });
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // In a real app, you would make an API call here to update the product.
    toast({
      title: 'Product Updated',
      description: `Product "${name}" has been updated successfully.`,
    });
    router.push('/admin/products');
  };

  useEffect(() => {
    // Cleanup object URLs on component unmount
    return () => {
      productImages.forEach(img => {
        if (img.file) {
          URL.revokeObjectURL(img.url);
        }
      });
    };
  }, [productImages]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-full">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!product) {
    return <div>Product not found.</div>;
  }

  return (
    <>
      <Dialog open={!!viewingImage} onOpenChange={(open) => !open && setViewingImage(null)}>
        <DialogContent className="sm:max-w-lg p-2">
            <DialogHeader>
              <DialogTitle className="sr-only">{name || 'Product Image'}</DialogTitle>
              <DialogDescription className="sr-only">Enlarged product image</DialogDescription>
            </DialogHeader>
            {viewingImage && <Image alt="Product image" src={viewingImage} width={500} height={500} className="rounded-md object-contain w-full h-auto" />}
        </DialogContent>
      </Dialog>
      <form onSubmit={handleSubmit}>
        <div className="flex items-center gap-4 mb-4">
          <Button variant="outline" size="icon" className="h-7 w-7" asChild>
            <Link href="/admin/products">
              <ChevronLeft className="h-4 w-4" />
              <span className="sr-only">Back</span>
            </Link>
          </Button>
          <div className="flex items-baseline gap-2 flex-1 shrink-0 sm:grow-0 overflow-hidden">
              <h1 className="text-xl font-semibold tracking-tight truncate">
                  {product.name}
              </h1>
              <Badge variant="secondary">ID: {product.id}</Badge>
              <Badge variant="outline">SKU: {sku}</Badge>
          </div>
          <Badge variant={status === 'active' ? 'default' : 'secondary'} className="ml-auto sm:ml-0 capitalize">
            {status}
          </Badge>
          <div className="hidden items-center gap-2 md:ml-auto md:flex">
            <Button variant="outline" type="button" onClick={() => router.push('/admin/products')}>Cancel</Button>
            <Button type="submit">Save Product</Button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-[1fr_250px] lg:grid-cols-3 lg:gap-8">
          <div className="grid auto-rows-max items-start gap-4 lg:col-span-2 lg:gap-8">
            <Card>
              <CardHeader>
                <CardTitle>Product Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-6">
                  <div className="grid gap-3">
                    <Label htmlFor="name">Name</Label>
                    <Input id="name" type="text" className="w-full" value={name} onChange={(e) => setName(e.target.value)} />
                  </div>
                  <div className="grid gap-3">
                    <Label htmlFor="description">Description</Label>
                    <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Product Images</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-6">
                <div>
                  <Label className="text-base font-medium">Images by Color</Label>
                  <p className="text-sm text-muted-foreground mb-4">Upload one or more images for each selected color variant.</p>
                  <div className="grid gap-4">
                    {selectedColors.length > 0 ? selectedColors.map(color => {
                      const colorImages = productImages.filter(img => img.color === color);
                      return (
                        <div key={color} className="p-4 border rounded-lg space-y-3">
                          <div className="flex items-center justify-between">
                            <p className="font-semibold">{color}</p>
                            <Label htmlFor={`image-upload-${color}`} className="cursor-pointer text-sm text-primary hover:underline">
                              Upload
                              <Input id={`image-upload-${color}`} type="file" className="sr-only" onChange={(e) => handleColorImageUpload(e, color)} accept="image/*" multiple />
                            </Label>
                          </div>
                          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
                            {colorImages.map(image => (
                              <div key={image.id} className="relative group aspect-square">
                                <Image src={image.url} alt={`${name} - ${color}`} fill className="object-cover rounded-md border cursor-pointer bg-muted" onClick={() => setViewingImage(image.url)} />
                                <Button type="button" variant="destructive" size="icon" className="absolute -top-1 -right-1 h-5 w-5 opacity-0 group-hover:opacity-100 z-10" onClick={() => removeImage(image.id)}>
                                  <X className="h-3 w-3" />
                                </Button>
                              </div>
                            ))}
                             {colorImages.length === 0 && (
                                <div className="aspect-square bg-muted rounded-md flex items-center justify-center text-muted-foreground col-span-full h-24">
                                    <div className="text-center">
                                        <ImageIcon className="mx-auto h-8 w-8" />
                                        <p className="text-xs mt-1">No images for this color</p>
                                    </div>
                                </div>
                            )}
                          </div>
                        </div>
                      );
                    }) : <p className="text-sm text-muted-foreground">Select colors in the 'Variants' card to assign images.</p>}
                  </div>
                </div>
                <Separator />
                <div>
                  <Label className="text-base font-medium">Additional Images</Label>
                  <p className="text-sm text-muted-foreground mb-4">Upload general images that are not specific to a color.</p>
                  <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                    {productImages.filter(img => !img.color).map(image => (
                      <div key={image.id} className="relative group aspect-square">
                        <Image src={image.url} alt="Product image" fill className="object-cover rounded-lg border cursor-pointer bg-muted" onClick={() => setViewingImage(image.url)} />
                        <Button type="button" variant="destructive" size="icon" className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100" onClick={() => removeImage(image.id)}>
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    <Label htmlFor="general-image-upload" className="aspect-square flex items-center justify-center border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted">
                      <div className="text-center">
                        <Upload className="mx-auto h-8 w-8 text-muted-foreground" />
                        <span className="mt-2 text-sm text-muted-foreground">Upload</span>
                      </div>
                      <Input id="general-image-upload" type="file" className="sr-only" multiple onChange={handleGeneralImageUpload} accept="image/*" />
                    </Label>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Variants</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-6">
                  <div className="grid gap-3">
                      <div className="flex items-center justify-between mb-2">
                          <Label>Sizes</Label>
                          <Dialog open={isSizeDialogOpen} onOpenChange={setIsSizeDialogOpen}>
                              <DialogTrigger asChild>
                                  <Button type="button" variant="outline" size="sm">Add New</Button>
                              </DialogTrigger>
                              <DialogContent className="sm:max-w-xs">
                                  <DialogHeader>
                                      <DialogTitle>Add New Size</DialogTitle>
                                  </DialogHeader>
                                  <div className="grid gap-4 py-4">
                                      <Label htmlFor="new-size" className="sr-only">Size Name</Label>
                                      <Input
                                          id="new-size"
                                          value={newSize}
                                          onChange={(e) => setNewSize(e.target.value)}
                                          placeholder="e.g. 42"
                                          autoFocus
                                          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddNewSize(); }}}
                                      />
                                  </div>
                                  <DialogFooter>
                                      <Button type="button" variant="secondary" onClick={() => setIsSizeDialogOpen(false)}>Cancel</Button>
                                      <Button type="button" onClick={handleAddNewSize}>Add Size</Button>
                                  </DialogFooter>
                              </DialogContent>
                          </Dialog>
                      </div>
                      <div className="flex flex-wrap gap-4">
                          {allSizes.map(size => (
                              <div key={size} className="flex items-center space-x-2">
                                  <Checkbox id={`size-${size}`} checked={selectedSizes.includes(size)} onCheckedChange={() => handleSizeChange(size)} />
                                  <Label htmlFor={`size-${size}`} className="font-normal cursor-pointer">{size}</Label>
                              </div>
                          ))}
                      </div>
                  </div>
                  <div className="grid gap-3">
                      <div className="flex items-center justify-between mb-2">
                          <Label>Colors</Label>
                          <Dialog open={isColorDialogOpen} onOpenChange={setIsColorDialogOpen}>
                              <DialogTrigger asChild>
                                  <Button type="button" variant="outline" size="sm">Add New</Button>
                              </DialogTrigger>
                              <DialogContent className="sm:max-w-xs">
                                  <DialogHeader>
                                      <DialogTitle>Add New Color</DialogTitle>
                                  </DialogHeader>
                                  <div className="grid gap-4 py-4">
                                      <Label htmlFor="new-color" className="sr-only">Color Name</Label>
                                      <Input
                                          id="new-color"
                                          value={newColor}
                                          onChange={(e) => setNewColor(e.target.value)}
                                          placeholder="e.g. Royal Blue"
                                          autoFocus
                                          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddNewColor(); }}}
                                      />
                                  </div>
                                  <DialogFooter>
                                      <Button type="button" variant="secondary" onClick={() => setIsColorDialogOpen(false)}>Cancel</Button>
                                      <Button type="button" onClick={handleAddNewColor}>Add Color</Button>
                                  </DialogFooter>
                              </DialogContent>
                          </Dialog>
                      </div>
                      <div className="flex flex-wrap gap-4">
                          {allColors.map(color => (
                              <div key={color} className="flex items-center space-x-2">
                                  <Checkbox id={`color-${color}`} checked={selectedColors.includes(color)} onCheckedChange={() => handleColorChange(color)} />
                                  <Label htmlFor={`color-${color}`} className="font-normal cursor-pointer">{color}</Label>
                              </div>
                          ))}
                      </div>
                  </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid auto-rows-max items-start gap-4 lg:gap-8">
            <Card>
              <CardHeader>
                <CardTitle>Product Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-2">
                  <Switch id="status" checked={status === 'active'} onCheckedChange={(checked) => setStatus(checked ? 'active' : 'inactive')} />
                  <Label htmlFor="status" className="capitalize">{status}</Label>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Organization</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-6">
                  <div className="grid gap-3">
                      <Label htmlFor="productType">Product Type</Label>
                      <Select name="productType" value={productType} onValueChange={(value) => setProductType(value as any)} required>
                          <SelectTrigger><SelectValue placeholder="Select a product type" /></SelectTrigger>
                          <SelectContent>
                              <SelectItem value="normal">Normal</SelectItem>
                              <SelectItem value="pod">Print-on-Demand</SelectItem>
                              <SelectItem value="limited edition">Limited Edition</SelectItem>
                          </SelectContent>
                      </Select>
                  </div>
                  <div className="grid gap-3">
                      <Label htmlFor="category">Category</Label>
                      <Select name="category" value={category} onValueChange={setCategory} required>
                          <SelectTrigger><SelectValue placeholder="Select a category" /></SelectTrigger>
                          <SelectContent>
                          {categories.map(cat => (
                              <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                          ))}
                          </SelectContent>
                      </Select>
                  </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Pricing</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-6">
                <div className="grid gap-3">
                  <Label htmlFor="originalPrice">Original Price (MRP)</Label>
                  <Input id="originalPrice" name="originalPrice" type="number" value={originalPrice || 0} onChange={(e) => setOriginalPrice(Number(e.target.value) || 0)} step="0.01" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-3">
                    <Label htmlFor="discount">Discount (%)</Label>
                    <Input id="discount" name="discount" type="number" value={discount} onChange={(e) => handleDiscountChange(e.target.value)} />
                  </div>
                  <div className="grid gap-3">
                    <Label htmlFor="price">Selling Price</Label>
                    <Input id="price" name="price" type="number" value={price || 0} onChange={(e) => setPrice(Number(e.target.value) || 0)} step="0.01" required />
                  </div>
                </div>
                <div className="grid gap-3">
                  <Label htmlFor="cost">Cost Price</Label>
                  <Input id="cost" name="cost" type="number" value={cost || 0} onChange={(e) => setCost(Number(e.target.value) || 0)} step="0.01" />
                </div>
              </CardContent>
            </Card>

             <Card>
              <CardHeader>
                <CardTitle>Inventory</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-6">
                 <div className="grid gap-3">
                  <Label htmlFor="sku">SKU</Label>
                  <Input id="sku" name="sku" type="text" value={sku} readOnly />
                </div>
                <div className="grid gap-3">
                  <Label htmlFor="stock">Stock</Label>
                  <Input id="stock" name="stock" type="number" value={stock || 0} onChange={(e) => setStock(Number(e.target.value) || 0)} required />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
         <div className="mt-4 flex items-center justify-center gap-2 md:hidden">
            <Button variant="outline" type="button" onClick={() => router.back()}>Cancel</Button>
            <Button type="submit">Save Product</Button>
          </div>
      </form>
    </>
  );
}

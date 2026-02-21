'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Product } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { useCart } from '@/context/CartContext';
import { Plus, Minus, ShoppingCart, Zap } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import Image from 'next/image';

type AddToCartFormProps = {
  product: Product;
};

export function AddToCartForm({ product }: AddToCartFormProps) {
  const router = useRouter();
  const { addToCart } = useCart();
  const { toast } = useToast();
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState<string | null>(product.sizes[0] || null);
  const [selectedColor, setSelectedColor] = useState<string | null>(product.colors[0] || null);
  
  const handleAddToCart = () => {
    if (!selectedSize) {
      toast({ variant: 'destructive', title: 'Please select a size.' });
      return;
    }
    if (!selectedColor) {
        toast({ variant: 'destructive', title: 'Please select a color.' });
        return;
    }
    if (product.stock > 0) {
      addToCart(product, quantity, selectedSize, selectedColor);
      toast({
        title: "Added to Cart!",
        description: `${quantity} x ${product.name} (${selectedSize}, ${selectedColor})`,
      });
    }
  };

  const handleBuyNow = () => {
    if (!selectedSize) {
      toast({ variant: 'destructive', title: 'Please select a size.' });
      return;
    }
    if (!selectedColor) {
      toast({ variant: 'destructive', title: 'Please select a color.' });
      return;
    }
    if (product.stock > 0) {
      addToCart(product, quantity, selectedSize, selectedColor);
      router.push('/checkout');
    }
  };

  return (
    <div className="space-y-8">
      {/* Size Selection */}
      <div>
        <h3 className="text-sm font-semibold tracking-wide">Size: <span className="text-muted-foreground font-normal">{selectedSize}</span></h3>
        <RadioGroup value={selectedSize || ""} onValueChange={setSelectedSize} className="mt-3 flex flex-wrap gap-3">
          {product.sizes.map((size) => (
            <div key={size}>
              <RadioGroupItem value={size} id={`size-${size}`} className="peer sr-only" />
              <Label 
                htmlFor={`size-${size}`} 
                className="flex h-10 w-12 cursor-pointer items-center justify-center rounded-md border-2 border-muted bg-popover text-base font-semibold hover:bg-accent peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary peer-data-[state=checked]:text-primary-foreground"
              >
                {size}
              </Label>
            </div>
          ))}
        </RadioGroup>
      </div>

      {/* Color Selection with Images */}
      <div>
        <h3 className="text-sm font-semibold tracking-wide">Color: <span className="text-muted-foreground font-normal">{selectedColor}</span></h3>
        <RadioGroup value={selectedColor || ''} onValueChange={setSelectedColor} className="mt-3 flex flex-wrap gap-3">
          {product.colors.map((color) => {
            const colorImage = product.images.find(img => img.color === color) ?? product.images[0];
            return (
              <div key={color}>
                <RadioGroupItem value={color} id={`color-${color}`} className="peer sr-only" />
                <Label
                  htmlFor={`color-${color}`}
                  className="relative flex h-16 w-16 cursor-pointer items-center justify-center rounded-md border-2 bg-muted transition-all peer-data-[state=checked]:border-primary"
                >
                  {colorImage && (
                    <Image
                      src={colorImage.url}
                      alt={color}
                      fill
                      className="object-cover rounded-md"
                    />
                  )}
                </Label>
              </div>
            );
          })}
        </RadioGroup>
      </div>

      {/* Quantity Selector */}
      <div className="space-y-3">
        <Label className="text-sm font-semibold tracking-wide">Quantity</Label>
        <div className="flex items-center border border-input rounded-md w-fit">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-11 w-11 rounded-r-none"
            onClick={() => setQuantity(Math.max(1, quantity - 1))}
            disabled={product.stock === 0}
          >
            <Minus className="h-4 w-4" />
          </Button>
          <span className="w-12 text-center font-bold text-lg">{quantity}</span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-11 w-11 rounded-l-none"
            onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
            disabled={product.stock === 0}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Button 
          type="button"
          size="lg" 
          variant="outline"
          className="text-base font-bold"
          onClick={handleAddToCart}
          disabled={product.stock === 0}
        >
          <ShoppingCart className="mr-2 h-5 w-5" />
          Add to Cart
        </Button>
        <Button 
          type="button"
          size="lg" 
          className="text-base font-bold shadow-lg"
          onClick={handleBuyNow}
          disabled={product.stock === 0}
        >
          <Zap className="mr-2 h-5 w-5" />
          {product.stock > 0 ? 'Buy Now' : 'Out of Stock'}
        </Button>
      </div>
    </div>
  );
}

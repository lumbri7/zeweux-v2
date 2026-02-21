'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import type { CartItem } from '@/lib/types';
import { Currency } from '@/components/shared/Currency';
import { useRouter } from 'next/navigation';

export default function CartPage() {
  const { cartItems, updateQuantity, removeFromCart, cartTotal, cartCount } = useCart();
  const router = useRouter();

  const handleCheckout = () => {
    router.push('/checkout');
  };

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight mb-8">
        Your Cart
      </h1>
      
      {cartItems.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed rounded-lg bg-secondary/50">
          <ShoppingBag className="mx-auto h-16 w-16 text-muted-foreground" />
          <h2 className="mt-6 text-2xl font-semibold">Your cart is empty</h2>
          <p className="mt-2 text-muted-foreground">Looks like you haven't added anything to your cart yet.</p>
          <Button asChild className="mt-8 rounded-full font-bold px-8">
            <Link href="/products">Start Shopping</Link>
          </Button>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item) => (
              <CartItemCard key={`${item.product.id}-${item.size}-${item.color}`} item={item} updateQuantity={updateQuantity} removeFromCart={removeFromCart} />
            ))}
          </div>
          
          <div className="lg:col-span-1">
            <Card className="sticky top-24 shadow-sm">
              <CardHeader>
                <CardTitle className="text-xl">Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <Currency amount={cartTotal} />
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span>Free</span>
                </div>
                <Separator />
                <div className="flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <Currency amount={cartTotal} />
                </div>
              </CardContent>
              <CardFooter>
                <Button onClick={handleCheckout} size="lg" className="w-full rounded-full font-bold">
                  Proceed to Checkout
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

type CartItemCardProps = {
    item: CartItem;
    updateQuantity: (productId: string, size: string, color: string, quantity: number) => void;
    removeFromCart: (productId: string, size: string, color: string) => void;
}

function CartItemCard({ item, updateQuantity, removeFromCart }: CartItemCardProps) {
    return (
        <Card className="shadow-sm">
        <CardContent className="flex items-center gap-4 p-4">
          <div className="relative h-28 w-24 rounded-md overflow-hidden bg-muted">
            {item.product.images?.[0]?.url ? (
              <Image src={item.product.images[0].url} alt={item.product.name} fill className="object-cover" data-ai-hint="fashion product" />
            ) : (
              <div className="flex items-center justify-center h-full text-sm text-gray-400">
                No Image Available
              </div>
            )}
          </div>
          <div className="flex-1">
            <Link href={`/products/${item.product.slug}`} className="font-semibold hover:underline">{item.product.name}</Link>
            <p className="text-sm text-muted-foreground">Size: {item.size} / Color: {item.color}</p>
            <Currency amount={item.product.price} className="text-sm font-medium mt-1" />
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className="flex items-center border rounded-full">
                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={() => updateQuantity(item.product.id, item.size, item.color, item.quantity - 1)}>
                    <Minus className="h-4 w-4" />
                </Button>
                <span className="w-8 text-center text-sm font-bold">{item.quantity}</span>
                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={() => updateQuantity(item.product.id, item.size, item.color, item.quantity + 1)}>
                    <Plus className="h-4 w-4" />
                </Button>
            </div>
            <Currency amount={item.product.price * item.quantity} className="font-semibold w-24 text-right" />
          </div>
            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive self-start" onClick={() => removeFromCart(item.product.id, item.size, item.color)}>
                <Trash2 className="h-4 w-4" />
            </Button>
        </CardContent>
      </Card>
    )
}

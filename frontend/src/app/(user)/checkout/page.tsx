'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

import { useCart } from '@/context/CartContext';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Currency } from '@/components/shared/Currency';
import { countries, states } from '@/lib/location-data';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { CreditCard, Banknote, ShoppingCart, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { Logo } from '@/components/shared/Logo';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import type { Address } from '@/lib/types';
import { placeOrder } from '@/lib/api';

const newAddressSchema = z.object({
  fullName: z.string().min(2, { message: 'Full name is required.' }),
  address: z.string().min(5, { message: 'Address is required.' }),
  apartment: z.string().optional(),
  city: z.string().min(2, { message: 'City is required.' }),
  state: z.string().min(1, { message: 'State is required.' }),
  pinCode: z.string().min(6, { message: 'A valid PIN code is required.' }),
  phone: z.string().min(10, { message: 'A valid phone number is required.' }),
  country: z.string().min(1, { message: 'Please select a country.' }),
});

type NewAddressFormValues = z.infer<typeof newAddressSchema>;

function NewAddressForm({ onSave, closeDialog }: { onSave: (address: any) => void; closeDialog: () => void }) {
  const [selectedCountry, setSelectedCountry] = useState('IN');
  
  const form = useForm<NewAddressFormValues>({
    resolver: zodResolver(newAddressSchema),
    defaultValues: {
      fullName: '',
      address: '',
      apartment: '',
      city: '',
      state: '',
      pinCode: '',
      phone: '',
      country: 'IN',
    },
  });

  function onSubmit(data: NewAddressFormValues) {
    onSave({
        name: data.fullName,
        street: [data.address, data.apartment].filter(Boolean).join(', '),
        city: data.city,
        state: data.state,
        zip: data.pinCode,
        country: data.country,
        phone: data.phone,
    });
  }

  return (
    <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField control={form.control} name="fullName" render={({ field }) => (<FormItem><FormLabel>Full name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
            <FormField control={form.control} name="address" render={({ field }) => (<FormItem><FormLabel>Address</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
            <FormField control={form.control} name="apartment" render={({ field }) => (<FormItem><FormLabel>Apartment, suite, etc. (optional)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
            <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="city" render={({ field }) => (<FormItem><FormLabel>City</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="pinCode" render={({ field }) => (<FormItem><FormLabel>PIN code</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="country" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Country</FormLabel>
                        <Select onValueChange={(value) => { field.onChange(value); setSelectedCountry(value); }} defaultValue={field.value}>
                            <FormControl><SelectTrigger><SelectValue placeholder="Select a country" /></SelectTrigger></FormControl>
                            <SelectContent>{countries.map(country => (<SelectItem key={country.code} value={country.code}>{country.name}</SelectItem>))}</SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                )} />
                <FormField control={form.control} name="state" render={({ field }) => (
                    <FormItem>
                        <FormLabel>State</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl><SelectTrigger><SelectValue placeholder="Select a state" /></SelectTrigger></FormControl>
                            <SelectContent>{(states[selectedCountry] || []).map(state => (<SelectItem key={state.code} value={state.name}>{state.name}</SelectItem>))}</SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                )} />
            </div>
            <FormField control={form.control} name="phone" render={({ field }) => (<FormItem><FormLabel>Phone</FormLabel><FormControl><Input type="tel" {...field} /></FormControl><FormMessage /></FormItem>)} />
            
            <DialogFooter>
                <DialogClose asChild><Button type="button" variant="secondary">Cancel</Button></DialogClose>
                <Button type="submit">Save Address</Button>
            </DialogFooter>
        </form>
    </Form>
  )
}

function OrderSummaryItems() {
    const { cartItems } = useCart();
    return (
        <ul role="list" className="divide-y divide-border">
            {cartItems.map((item) => (
                <li key={`${item.product.id}-${item.size}-${item.color}`} className="flex py-4">
                    <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-md border bg-muted">
                        <Image
                        src={item.product.images[0]?.url || ''}
                        alt={item.product.name}
                        fill
                        className="object-cover object-center"
                        />
                         <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                            {item.quantity}
                         </span>
                    </div>

                    <div className="ml-4 flex flex-1 flex-col">
                        <div>
                            <div className="flex justify-between text-base font-medium">
                                <h3>
                                <Link href={`/products/${item.product.slug}`}>{item.product.name}</Link>
                                </h3>
                                <Currency amount={item.product.price * item.quantity} className="ml-4" />
                            </div>
                            <p className="mt-1 text-sm text-muted-foreground">{item.color}, {item.size}</p>
                        </div>
                    </div>
                </li>
            ))}
        </ul>
    )
}

function OrderSummaryTotals() {
    const { cartTotal } = useCart();
    const shippingCost = 0;
    const totalAmount = cartTotal + shippingCost;
    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <p className="text-muted-foreground">Subtotal</p>
                <Currency amount={cartTotal} className="font-medium" />
            </div>
             <div className="flex items-center justify-between">
                <p className="text-muted-foreground">Shipping</p>
                <p className="font-medium">{shippingCost === 0 ? 'Free' : <Currency amount={shippingCost} />}</p>
            </div>
            <Separator className="my-2" />
            <div className="flex items-center justify-between text-lg font-bold">
                <p>Total</p>
                <Currency amount={totalAmount} />
            </div>
        </div>
    )
}

export default function CheckoutPage() {
  const { cartItems, cartTotal, clearCart } = useCart();
  const { toast } = useToast();
  const router = useRouter();
  
  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [isAddressDialogOpen, setIsAddressDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  // In a real app, you would fetch saved addresses for the logged-in user.
  useEffect(() => {
    // Example: getMyAddresses().then(setSavedAddresses);
  }, []);

  const handleSaveAddress = (newAddressData: any) => {
    // In a real app, you'd save this to the backend
    const newAddress: Address = { 
        ...newAddressData, 
        id: `addr-${Date.now()}`,
        isDefault: savedAddresses.length === 0,
    };
    setSavedAddresses(prev => [...prev, newAddress]);
    setSelectedAddress(newAddress.id);
    setIsAddressDialogOpen(false);
    toast({ title: "Address Saved", description: "Your new address has been saved and selected." });
  }

  const onSubmit = async () => {
    if (!selectedAddress) {
        toast({
            variant: "destructive",
            title: "No Address Selected",
            description: "Please select or add a shipping address.",
        });
        return;
    }
    const selectedAddr = savedAddresses.find((a) => a.id === selectedAddress);
    if (!selectedAddr) {
        toast({
            variant: "destructive",
            title: "Invalid Address",
            description: "Please select a valid shipping address.",
        });
        return;
    }
    setIsProcessing(true);
    const result = await placeOrder({
        address: selectedAddr,
        paymentMode: paymentMethod === 'card' ? 'Online' : 'COD',
        totalAmount: Math.round(cartTotal),
        items: cartItems,
    });
    setIsProcessing(false);
    
    if (result.success) {
      toast({
          title: 'Order Placed!',
          description: 'Thank you for your purchase. Your order has been successfully placed.',
      });
      clearCart();
      router.push('/account/orders');
    } else {
        toast({
            variant: 'destructive',
            title: 'Order Failed',
            description: result.message || 'There was an issue placing your order.',
        });
    }
  };

  const totalAmount = cartTotal;

  if (cartItems.length === 0) {
      return (
          <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)] text-center">
              <h1 className="text-2xl font-semibold">Your cart is empty</h1>
              <p className="mt-2 text-muted-foreground">You can't checkout without any items.</p>
              <Button asChild className="mt-6">
                  <Link href="/products">Continue Shopping</Link>
              </Button>
          </div>
      )
  }

  return (
    <div className="min-h-screen bg-muted/20">
        <header className="border-b bg-background sticky top-0 z-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex h-16 items-center justify-between">
                <Logo />
                <Link href="/cart" className="text-sm font-medium text-primary hover:underline">
                    Back to cart
                </Link>
            </div>
        </header>

        {/* Mobile Order Summary */}
        <div className="lg:hidden">
            <Accordion type="single" collapsible className="w-full bg-background border-b">
            <AccordionItem value="order-summary">
                <AccordionTrigger className="p-4">
                <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-2">
                    <ShoppingCart className="h-5 w-5 text-primary" />
                    <span className="font-medium text-primary">Show order summary</span>
                    </div>
                    <Currency amount={totalAmount} className="font-bold text-lg" />
                </div>
                </AccordionTrigger>
                <AccordionContent className="p-4 pt-0">
                    <div className="space-y-6">
                        <OrderSummaryItems />
                        <Separator/>
                        <div className="flex gap-2">
                            <Input placeholder="Discount code" />
                            <Button variant="outline">Apply</Button>
                        </div>
                        <Separator />
                        <OrderSummaryTotals />
                    </div>
                </AccordionContent>
            </AccordionItem>
            </Accordion>
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="relative grid grid-cols-1 gap-x-16 lg:grid-cols-2">
                <main className="py-8 space-y-8">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle>Shipping Address</CardTitle>
                            <Dialog open={isAddressDialogOpen} onOpenChange={setIsAddressDialogOpen}>
                                <DialogTrigger asChild>
                                    <Button variant="outline" size="sm">Add New Address</Button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-[625px]">
                                    <DialogHeader>
                                        <DialogTitle>Add a new shipping address</DialogTitle>
                                        <DialogDescription>
                                            Enter your details below. This address will be saved to your account.
                                        </DialogDescription>
                                    </DialogHeader>
                                    <NewAddressForm onSave={handleSaveAddress} closeDialog={() => setIsAddressDialogOpen(false)} />
                                </DialogContent>
                            </Dialog>
                        </CardHeader>
                        <CardContent>
                           {savedAddresses.length > 0 ? (
                                <RadioGroup value={selectedAddress} onValueChange={setSelectedAddress} className="space-y-4">
                                    {savedAddresses.map(address => (
                                        <Label key={address.id} htmlFor={address.id} className="flex items-start gap-4 rounded-lg border p-4 cursor-pointer has-[:checked]:border-primary">
                                            <RadioGroupItem value={address.id} id={address.id} />
                                            <div className="text-sm">
                                                <p className="font-semibold">{/* This should come from user data */ 'Zeweux User'}</p>
                                                <p className="text-muted-foreground">{address.street}</p>
                                                <p className="text-muted-foreground">{`${address.city}, ${address.state} - ${address.zip}`}</p>
                                                <p className="text-muted-foreground">Phone: {/* This should come from user data */ '9876543210'}</p>
                                            </div>
                                        </Label>
                                    ))}
                                </RadioGroup>
                           ) : (
                             <div className="text-center py-10 border-2 border-dashed rounded-lg">
                                <p className="text-sm text-muted-foreground">No saved addresses.</p>
                                <Button type="button" variant="link" onClick={() => setIsAddressDialogOpen(true)}>Add a new address to get started</Button>
                            </div>
                           )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Payment</CardTitle>
                            <CardDescription>All transactions are secure and encrypted.</CardDescription>
                        </CardHeader>
                        <CardContent>
                           <RadioGroup value={paymentMethod} onValueChange={(value) => setPaymentMethod(value)} className="grid grid-cols-1 gap-4 mt-4">
                                <Label className="flex items-start gap-4 rounded-lg border p-4 cursor-pointer has-[:checked]:border-primary">
                                    <RadioGroupItem value="card" />
                                    <div className="flex-1">
                                        <p className="font-medium">Pay Online</p>
                                        <p className="text-sm text-muted-foreground">Use any credit/debit card, UPI, or net banking.</p>
                                    </div>
                                    <CreditCard className="h-6 w-6 text-muted-foreground" />
                                </Label>
                                <Label className="flex items-start gap-4 rounded-lg border p-4 cursor-pointer has-[:checked]:border-primary">
                                    <RadioGroupItem value="cod" />
                                    <div className="flex-1">
                                        <p className="font-medium">Cash on Delivery</p>
                                        <p className="text-sm text-muted-foreground">Pay with cash when your order arrives.</p>
                                    </div>
                                    <Banknote className="h-6 w-6 text-muted-foreground" />
                                </Label>
                            </RadioGroup>
                        </CardContent>
                    </Card>
                    
                    <Button onClick={onSubmit} size="lg" className="w-full" disabled={isProcessing}>
                        {isProcessing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {paymentMethod === 'card' ? `Proceed to Pay` : 'Confirm Order'}
                    </Button>
                </main>

                <aside className="hidden lg:block sticky top-16 h-[calc(100vh-64px)] border-l bg-background/50">
                    <div className="h-full overflow-y-auto py-8 px-8">
                    <div className="space-y-6">
                        <h2 className="text-xl font-medium">Order summary</h2>
                        <OrderSummaryItems />
                        <Separator/>
                        <div className="flex gap-2">
                            <Input placeholder="Discount code" />
                            <Button variant="outline">Apply</Button>
                        </div>
                        <Separator />
                        <OrderSummaryTotals />
                    </div>
                    </div>
                </aside>
            </div>
        </div>
    </div>
  );
}

'use client';
import { notFound, useParams } from 'next/navigation';
import Link from 'next/link';
import { getOrderById } from '@/lib/api';
import { format, parseISO } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ChevronLeft, User, Home, CreditCard, ShoppingBag, Hash } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Currency } from '@/components/shared/Currency';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import type { OrderStatus, Address, Customer, Order } from '@/lib/types';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const orderStatuses: OrderStatus[] = [
    'Pending',
    'Confirmed',
    'Shipped',
    'Out for delivery',
    'Delivered',
    'Cancelled',
    'Cancel Requested',
    'Return requested',
    'Returned',
    'Refunded',
];

export default function OrderDetailPage() {
  const params = useParams();
  const orderId = params.id as string;
  const [order, setOrder] = useState<Order | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    async function loadOrder() {
      try {
        const orderData = await getOrderById(orderId);
        if (orderData) {
          setOrder(orderData);
        }
      } catch (error) {
        console.error('Failed to load order:', error);
      } finally {
        setLoading(false);
      }
    }
    
    loadOrder();
  }, [orderId]);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!order) {
    notFound();
  }
  
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [shippingAddress, setShippingAddress] = useState<Address>(order.shippingAddress);
  const [isAddressDialogOpen, setIsAddressDialogOpen] = useState(false);
  const [addressFormData, setAddressFormData] = useState({
    name: '',
    phone: '',
    flat: '',
    area: '',
    zip: '',
  });

  useEffect(() => {
    if (isAddressDialogOpen) {
      const streetParts = shippingAddress.street.split(',').map(s => s.trim());
      setAddressFormData({
        name: order.customer.name,
        phone: (order.customer as Customer).phone || '',
        flat: streetParts[0] || '',
        area: streetParts.slice(1).join(', ') || '',
        zip: shippingAddress.zip,
      });
    }
  }, [isAddressDialogOpen, shippingAddress, order.customer]);

  const handleAddressFormChange = (field: string, value: string) => {
    setAddressFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleUpdateStatus = () => {
    // In a real app, you would make an API call to update the order status
    toast({
        title: "Order Status Updated",
        description: `Order #${order.id} status has been updated to ${status}.`,
    });
  }

  const handleUpdateAddress = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const newStreet = [addressFormData.flat, addressFormData.area].filter(Boolean).join(', ');
    setShippingAddress(prev => ({
        ...prev,
        street: newStreet,
        zip: addressFormData.zip,
    }));

    // This is a mock update for the UI only
    order.customer.name = addressFormData.name;
    (order.customer as Customer).phone = addressFormData.phone;

    toast({
        title: "Address Updated",
        description: "The shipping address has been successfully updated.",
    });
    setIsAddressDialogOpen(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
         <Button variant="outline" size="icon" className="h-7 w-7" asChild>
          <Link href="/admin/orders">
            <ChevronLeft className="h-4 w-4" />
            <span className="sr-only">Back to orders</span>
          </Link>
        </Button>
        <div className="flex items-baseline gap-2">
            <h1 className="text-xl font-semibold tracking-tight">
                Order Details
            </h1>
            <Badge variant="outline">#{order.id}</Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                        <ShoppingBag className="h-5 w-5" />
                        Order Summary
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[80px]">Image</TableHead>
                                <TableHead>Product</TableHead>
                                <TableHead>SKU</TableHead>
                                <TableHead>Quantity</TableHead>
                                <TableHead className="text-right">Price</TableHead>
                                <TableHead className="text-right">Total</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {order?.items?.length > 0 ? (
                              order.items.map((item: any) => (
                                  <TableRow key={`${item.product.id}-${item.size}-${item.color}`}>
                                      <TableCell>
                                        <Dialog>
                                          <DialogTrigger asChild>
                                            <Image
                                              src={item.product.images.find((img: any) => img.color?.toLowerCase() === item.color.toLowerCase())?.url || item.product.images[0]?.url || ''}
                                              alt={item.product.name}
                                              width={64}
                                              height={64}
                                              className="rounded-md object-cover cursor-pointer"
                                            />
                                          </DialogTrigger>
                                          <DialogContent className="sm:max-w-md p-2">
                                            <DialogHeader>
                                                <DialogTitle className="sr-only">{item.product.name}</DialogTitle>
                                                <DialogDescription className="sr-only">Product image</DialogDescription>
                                            </DialogHeader>
                                            <Image
                                              src={item.product.images.find((img: any) => img.color?.toLowerCase() === item.color.toLowerCase())?.url || item.product.images[0]?.url || ''}
                                              alt={item.product.name}
                                              width={400}
                                              height={400}
                                              className="rounded-md object-contain w-full h-auto"
                                            />
                                          </DialogContent>
                                        </Dialog>
                                      </TableCell>
                                      <TableCell>
                                          <p className="font-medium">{item.product.name}</p>
                                          <p className="text-sm text-muted-foreground">ID: {item.product.id}</p>
                                          <p className="text-sm text-muted-foreground">Size: {item.size}, Color: {item.color}</p>
                                      </TableCell>
                                      <TableCell>{item.product.sku}</TableCell>
                                      <TableCell>{item.quantity}</TableCell>
                                      <TableCell className="text-right"><Currency amount={item.product.price} /></TableCell>
                                      <TableCell className="text-right"><Currency amount={item.product.price * item.quantity} /></TableCell>
                                  </TableRow>
                              ))
                            ) : (
                              <TableRow>
                                <TableCell colSpan={6} className="text-center">
                                  No items found in this order.
                                </TableCell>
                              </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>

        <div className="space-y-6">
             <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                        <Hash className="h-5 w-5" />
                        Order Information
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Order ID</span>
                        <span>#{order.id}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Date</span>
                        <span>{format(parseISO(order.createdAt), 'PPP')}</span>
                    </div>
                     <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Status</span>
                        <Select value={status} onValueChange={(value) => setStatus(value as OrderStatus)}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Update status" />
                            </SelectTrigger>
                            <SelectContent>
                                {orderStatuses.map(s => (
                                    <SelectItem key={s} value={s}>{s}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
                <CardFooter>
                    <Button className="w-full" onClick={handleUpdateStatus}>Update Status</Button>
                </CardFooter>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                        <User className="h-5 w-5" />
                        Customer
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-1 text-sm">
                    <p className="font-medium">{order.customer.name}</p>
                    <p className="text-muted-foreground">{order.customer.email}</p>
                    <p className="text-muted-foreground">{(order.customer as Customer).phone}</p>
                </CardContent>
            </Card>

             <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                        <CreditCard className="h-5 w-5" />
                        Payment
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                     <div className="flex justify-between">
                        <span className="text-muted-foreground">Method</span>
                        <span className="font-medium">{order.paymentMode}</span>
                    </div>
                     <Separator />
                     <div className="flex justify-between font-semibold">
                        <span>Total</span>
                        <Currency amount={order.total} />
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-lg">
                        <Home className="h-5 w-5" />
                        Shipping Address
                    </CardTitle>
                     <Dialog open={isAddressDialogOpen} onOpenChange={setIsAddressDialogOpen}>
                        <DialogTrigger asChild>
                            <Button variant="outline" size="sm">Edit</Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Update Shipping Address</DialogTitle>
                            </DialogHeader>
                            <form onSubmit={handleUpdateAddress} className="space-y-4 py-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="name">Full name</Label>
                                    <Input id="name" name="name" value={addressFormData.name} onChange={(e) => handleAddressFormChange('name', e.target.value)} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="flat">Flat/House/Building name</Label>
                                    <Input id="flat" name="flat" value={addressFormData.flat} onChange={(e) => handleAddressFormChange('flat', e.target.value)} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="area">Area/Sector/Locality</Label>
                                    <Input id="area" name="area" value={addressFormData.area} onChange={(e) => handleAddressFormChange('area', e.target.value)} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="pincode">Pincode</Label>
                                    <Input id="pincode" name="pincode" value={addressFormData.zip} onChange={(e) => handleAddressFormChange('zip', e.target.value)} />
                                </div>
                                 <div className="grid gap-2">
                                    <Label htmlFor="phone">Mobile number</Label>
                                    <Input id="phone" name="phone" value={addressFormData.phone} onChange={(e) => handleAddressFormChange('phone', e.target.value)} />
                                </div>
                                <DialogFooter>
                                    <DialogClose asChild><Button type="button" variant="secondary">Cancel</Button></DialogClose>
                                    <Button type="submit">Save Address</Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                    <p>{shippingAddress.street}</p>
                    <p>{shippingAddress.city}, {shippingAddress.state} {shippingAddress.zip}</p>
                    <p>{shippingAddress.country}</p>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}

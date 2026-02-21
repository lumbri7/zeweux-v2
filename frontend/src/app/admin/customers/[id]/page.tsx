'use client'

import { notFound, useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { getCustomerById, getOrdersByCustomerId } from '@/lib/api';
import { format, parseISO } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ChevronLeft, User, Home, CreditCard, ShoppingBag, Mail, Phone, Calendar } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Currency } from '@/components/shared/Currency';
import type { Customer, Order } from '@/lib/types';

export default function CustomerDetailPage() {
    const params = useParams();
    const router = useRouter();
    const customerId = params.id as string;
    const [customer, setCustomer] = useState<Customer | undefined>(undefined);
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadData() {
            try {
                const customerData = await getCustomerById(customerId);
                const ordersData = await getOrdersByCustomerId(customerId);
                setCustomer(customerData);
                setOrders(ordersData);
            } catch (error) {
                console.error('Failed to load customer data:', error);
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, [customerId]);

    if (loading) {
        return <div>Loading...</div>;
    }

    if (!customer) {
        notFound();
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="outline" size="icon" className="h-7 w-7" asChild>
                    <Link href="/admin/customers">
                        <ChevronLeft className="h-4 w-4" />
                        <span className="sr-only">Back to customers</span>
                    </Link>
                </Button>
                <h1 className="text-xl font-semibold tracking-tight">
                    Customer Details
                </h1>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-lg">
                                <User className="h-5 w-5" />
                                {customer.name}
                            </CardTitle>
                            <CardDescription>
                                <Badge variant={customer.isGuest ? 'secondary' : 'default'}>
                                    {customer.isGuest ? 'Guest' : 'Registered'}
                                </Badge>
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3 text-sm">
                             <div className="flex items-center gap-2">
                                <Mail className="h-4 w-4 text-muted-foreground" />
                                <span>{customer.email}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Phone className="h-4 w-4 text-muted-foreground" />
                                <span>{customer.phone}</span>
                            </div>
                             {customer.lastLogin && (
                                <div className="flex items-center gap-2">
                                    <Calendar className="h-4 w-4 text-muted-foreground" />
                                    <span>Last login: {format(parseISO(customer.lastLogin), 'PPP')}</span>
                                </div>
                             )}
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                             <CardTitle className="flex items-center gap-2 text-lg">
                                <Home className="h-5 w-5" />
                                Default Address
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-sm text-muted-foreground">
                            {customer.addresses.filter((a: any) => a.isDefault).map((address: any) => (
                                <div key={address.id}>
                                    <p>{address.street}</p>
                                    <p>{address.city}, {address.state} {address.zip}</p>
                                    <p>{address.country}</p>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                     <Card>
                        <CardHeader>
                             <CardTitle className="flex items-center gap-2 text-lg">
                                <ShoppingBag className="h-5 w-5" />
                                Purchase History
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3 text-sm">
                             <div className="flex justify-between">
                                <span className="text-muted-foreground">Total Orders</span>
                                <span className="font-medium">{customer.totalOrders}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Total Spend</span>
                                <Currency amount={customer.totalSpend} className="font-medium" />
                            </div>
                        </CardContent>
                    </Card>
                </div>
                <div className="lg:col-span-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Recent Orders</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Order</TableHead>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Total</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {orders.length > 0 ? orders.map((order: any) => (
                                        <TableRow key={order.id} onClick={() => router.push(`/admin/orders/${order.id}`)} className="cursor-pointer">
                                            <TableCell className="font-medium">#{order.id}</TableCell>
                                            <TableCell>{format(parseISO(order.createdAt), 'PPP')}</TableCell>
                                            <TableCell>
                                                <Badge variant="outline">{order.status}</Badge>
                                            </TableCell>
                                            <TableCell className="text-right"><Currency amount={order.total} /></TableCell>
                                        </TableRow>
                                    )) : (
                                        <TableRow>
                                            <TableCell colSpan={4} className="text-center h-24">
                                                No orders found for this customer.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}

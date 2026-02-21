'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Package, Eye, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { Currency } from '@/components/shared/Currency';
import { format, parseISO } from 'date-fns';
import { useEffect, useState } from 'react';
import { getMyOrders } from '@/lib/api';
import type { Order } from '@/lib/types';


export default function AccountOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      setIsLoading(true);
      const response = await getMyOrders();
      if (response.success) {
        setOrders(response.data);
      }
      setIsLoading(false);
    };
    fetchOrders();
  }, []);
    
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Package /> Order History</CardTitle>
        <CardDescription>View your recent orders and their status.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {orders.length > 0 ? orders.map(order => (
                    <TableRow key={order.id}>
                        <TableCell className="font-medium">#{order.id}</TableCell>
                        <TableCell>{format(parseISO(order.createdAt), 'PPP')}</TableCell>
                        <TableCell>
                            <Badge variant={order.status === 'Delivered' ? 'default' : (order.status === 'Cancelled' ? 'destructive' : 'secondary')}>{order.status}</Badge>
                        </TableCell>
                        <TableCell className="text-right"><Currency amount={order.total} /></TableCell>
                        <TableCell className="text-right">
                             <Button asChild variant="outline" size="sm">
                                <Link href={`/account/orders/${order.id}`}>
                                    <Eye className="mr-2 h-4 w-4" /> View
                                </Link>
                            </Button>
                        </TableCell>
                    </TableRow>
                )) : (
                    <TableRow>
                        <TableCell colSpan={5} className="h-24 text-center">
                            You have no orders yet.
                        </TableCell>
                    </TableRow>
                )}
            </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

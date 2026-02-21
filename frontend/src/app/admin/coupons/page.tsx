'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuPortal,
  DropdownMenuSubContent
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { PlusCircle, MoreHorizontal } from 'lucide-react';
import { getCoupons as fetchCoupons } from '@/lib/api';
import { Currency } from '@/components/shared/Currency';
import type { Coupon } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

export default function CouponsPage() {
  const router = useRouter();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      const data = await fetchCoupons();
      setCoupons(data);
      setIsLoading(false);
    };
    loadData();
  }, []);

  const getStatusVariant = (status: Coupon['status']) => {
    switch (status) {
        case 'active': return 'default';
        case 'scheduled': return 'secondary';
        case 'expired': return 'outline';
        case 'disabled': return 'destructive';
        default: return 'secondary';
    }
  }

  const handleStatusChange = (couponId: string, newStatus: Coupon['status']) => {
    setCoupons(prevCoupons => 
        prevCoupons.map(c => 
            c.id === couponId ? { ...c, status: newStatus } : c
        )
    );
    // In a real app, you'd also make an API call here.
  };

  const possibleStatuses: Coupon['status'][] = ['active', 'scheduled', 'disabled', 'expired'];

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Coupons</CardTitle>
        <Button size="sm" className="gap-1" asChild>
            <Link href="/admin/coupons/new">
                <PlusCircle className="h-4 w-4" />
                Create Coupon
            </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Code</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Value</TableHead>
              <TableHead>Usage</TableHead>
              <TableHead>Expires At</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-12" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-28" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                </TableRow>
              ))
            ) : coupons.length > 0 ? coupons.map((coupon) => (
              <TableRow key={coupon.id}>
                <TableCell className="font-medium">{coupon.code}</TableCell>
                <TableCell className="capitalize">{coupon.type}</TableCell>
                <TableCell>
                  {coupon.type === 'percentage' ? `${coupon.value}%` : <Currency amount={coupon.value} />}
                </TableCell>
                <TableCell>
                  {coupon.usageCount} / {coupon.usageLimit ?? '∞'}
                </TableCell>
                <TableCell>{format(coupon.expiresAt, 'PPP')}</TableCell>
                <TableCell>
                  <Badge variant={getStatusVariant(coupon.status)} className="capitalize">
                    {coupon.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button aria-haspopup="true" size="icon" variant="ghost">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Toggle menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuItem onClick={() => router.push(`/admin/coupons/${coupon.id}`)}>Edit</DropdownMenuItem>
                      <DropdownMenuItem>Delete</DropdownMenuItem>
                      <DropdownMenuSub>
                          <DropdownMenuSubTrigger>Update Status</DropdownMenuSubTrigger>
                          <DropdownMenuPortal>
                              <DropdownMenuSubContent>
                                  {possibleStatuses.map((status) => (
                                      <DropdownMenuItem 
                                          key={status} 
                                          onClick={() => handleStatusChange(coupon.id, status)}
                                          disabled={coupon.status === status}
                                          className="capitalize"
                                      >
                                          {status}
                                      </DropdownMenuItem>
                                  ))}
                              </DropdownMenuSubContent>
                          </DropdownMenuPortal>
                      </DropdownMenuSub>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            )) : (
                <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center">
                        No coupons found.
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

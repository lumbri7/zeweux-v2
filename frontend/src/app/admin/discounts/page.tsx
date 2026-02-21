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
import { getDiscounts as fetchDiscounts } from '@/lib/api';
import { Currency } from '@/components/shared/Currency';
import type { Discount } from '@/lib/types';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Skeleton } from '@/components/ui/skeleton';

export default function DiscountsPage() {
  const router = useRouter();
  const [discounts, setDiscounts] = useState<(Discount & { categoryName?: string; productNames?: string[] })[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      const data = await fetchDiscounts();
      setDiscounts(data);
      setIsLoading(false);
    };
    loadData();
  }, []);

  const getStatusVariant = (status: Discount['status']) => {
    switch (status) {
        case 'active': return 'default';
        case 'scheduled': return 'secondary';
        case 'expired': return 'outline';
        case 'disabled': return 'destructive';
        default: return 'secondary';
    }
  }

  const handleStatusChange = (discountId: string, newStatus: Discount['status']) => {
    setDiscounts(prevDiscounts => 
        prevDiscounts.map(d => 
            d.id === discountId ? { ...d, status: newStatus } : d
        )
    );
  };

  const possibleStatuses: Discount['status'][] = ['active', 'scheduled', 'disabled', 'expired'];


  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Discounts</CardTitle>
        <Button size="sm" className="gap-1" asChild>
            <Link href="/admin/discounts/new">
                <PlusCircle className="h-4 w-4" />
                Create Discount
            </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Value</TableHead>
              <TableHead>Applies To</TableHead>
              <TableHead>Starts At</TableHead>
              <TableHead>Ends At</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TooltipProvider>
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-28" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-28" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                    <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                  </TableRow>
                ))
              ) : discounts.length > 0 ? discounts.map((discount) => (
                <TableRow key={discount.id}>
                  <TableCell className="font-medium">{discount.name}</TableCell>
                  <TableCell>
                    {discount.type === 'percentage'
                      ? `${discount.value}%`
                      : <Currency amount={discount.value} />}
                  </TableCell>
                  <TableCell className="capitalize">
                      {discount.appliesTo === 'all' && 'All Products'}
                      {discount.appliesTo === 'category' && `Category: ${discount.categoryName}`}
                      {discount.appliesTo === 'product' && (
                          <Tooltip>
                              <TooltipTrigger>
                                  <span className="underline decoration-dashed">{discount.productNames?.length} Products</span>
                              </TooltipTrigger>
                              <TooltipContent>
                                  <ul className="list-disc pl-4">
                                      {discount.productNames?.map(name => <li key={name}>{name}</li>)}
                                  </ul>
                              </TooltipContent>
                          </Tooltip>
                      )}
                  </TableCell>
                  <TableCell>{format(discount.startsAt, 'PPP')}</TableCell>
                  <TableCell>{format(discount.endsAt, 'PPP')}</TableCell>
                  <TableCell>
                    <Badge variant={getStatusVariant(discount.status)} className="capitalize">
                      {discount.status}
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
                        <DropdownMenuItem onClick={() => router.push(`/admin/discounts/${discount.id}`)}>Edit</DropdownMenuItem>
                        <DropdownMenuItem>Delete</DropdownMenuItem>
                        <DropdownMenuSub>
                            <DropdownMenuSubTrigger>Update Status</DropdownMenuSubTrigger>
                            <DropdownMenuPortal>
                                <DropdownMenuSubContent>
                                    {possibleStatuses.map((status) => (
                                        <DropdownMenuItem 
                                            key={status} 
                                            onClick={() => handleStatusChange(discount.id, status)}
                                            disabled={discount.status === status}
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
                        No discounts found.
                    </TableCell>
                </TableRow>
              )}
            </TooltipProvider>
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

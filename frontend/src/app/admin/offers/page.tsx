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
import { PlusCircle, MoreHorizontal, Gift } from 'lucide-react';
import { getOffers as fetchOffers } from '@/lib/api';
import type { Offer } from '@/lib/types';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Skeleton } from '@/components/ui/skeleton';

export default function OffersPage() {
  const router = useRouter();
  const [offers, setOffers] = useState<(Offer & { categoryNames?: string[]; productNames?: string[] })[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      const data = await fetchOffers();
      setOffers(data);
      setIsLoading(false);
    };
    loadData();
  }, []);

  const getStatusVariant = (status: Offer['status']) => {
    switch (status) {
        case 'active': return 'default';
        case 'scheduled': return 'secondary';
        case 'expired': return 'outline';
        case 'disabled': return 'destructive';
        default: return 'secondary';
    }
  }

  const handleStatusChange = (offerId: string, newStatus: Offer['status']) => {
    setOffers(prevOffers => 
        prevOffers.map(d => 
            d.id === offerId ? { ...d, status: newStatus } : d
        )
    );
  };

  const possibleStatuses: Offer['status'][] = ['active', 'scheduled', 'disabled', 'expired'];


  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2"><Gift /> Buy X Get Y Offers</CardTitle>
        <Button size="sm" className="gap-1" asChild>
            <Link href="/admin/offers/new">
                <PlusCircle className="h-4 w-4" />
                Create Offer
            </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Offer</TableHead>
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
                    <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-28" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-28" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                    <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                  </TableRow>
                ))
              ) : offers.length > 0 ? offers.map((offer) => (
                <TableRow key={offer.id}>
                  <TableCell className="font-medium">{offer.name}</TableCell>
                  <TableCell>
                    Buy {offer.buyQuantity} Get {offer.getQuantity} Free
                  </TableCell>
                  <TableCell className="capitalize">
                      {offer.appliesTo === 'all' && 'All Products'}
                      {offer.appliesTo === 'categories' && (
                          <Tooltip>
                              <TooltipTrigger>
                                  <span className="underline decoration-dashed">{offer.categoryNames?.length} Categories</span>
                              </TooltipTrigger>
                              <TooltipContent>
                                  <ul className="list-disc pl-4">
                                      {offer.categoryNames?.map(name => <li key={name}>{name}</li>)}
                                  </ul>
                              </TooltipContent>
                          </Tooltip>
                      )}
                      {offer.appliesTo === 'products' && (
                          <Tooltip>
                              <TooltipTrigger>
                                  <span className="underline decoration-dashed">{offer.productNames?.length} Products</span>
                              </TooltipTrigger>
                              <TooltipContent>
                                  <ul className="list-disc pl-4">
                                      {offer.productNames?.map(name => <li key={name}>{name}</li>)}
                                  </ul>
                              </TooltipContent>
                          </Tooltip>
                      )}
                  </TableCell>
                  <TableCell>{format(offer.startsAt, 'PPP')}</TableCell>
                  <TableCell>{format(offer.endsAt, 'PPP')}</TableCell>
                  <TableCell>
                    <Badge variant={getStatusVariant(offer.status)} className="capitalize">
                      {offer.status}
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
                        <DropdownMenuItem onClick={() => router.push(`/admin/offers/${offer.id}`)}>Edit</DropdownMenuItem>
                        <DropdownMenuItem>Delete</DropdownMenuItem>
                        <DropdownMenuSub>
                            <DropdownMenuSubTrigger>Update Status</DropdownMenuSubTrigger>
                            <DropdownMenuPortal>
                                <DropdownMenuSubContent>
                                    {possibleStatuses.map((status) => (
                                        <DropdownMenuItem 
                                            key={status} 
                                            onClick={() => handleStatusChange(offer.id, status)}
                                            disabled={offer.status === status}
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
                        No offers found.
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

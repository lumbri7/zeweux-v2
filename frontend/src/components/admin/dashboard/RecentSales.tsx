'use client';

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getOrders } from "@/lib/api";
import { useEffect, useState } from "react";
import { Currency } from "@/components/shared/Currency";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { Order } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";

export function RecentSales() {
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      setIsLoading(true);
      const orders = await getOrders();
      setRecentOrders(orders.slice(0, 5));
      setIsLoading(false);
    };
    fetchOrders();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center">
            <Skeleton className="h-9 w-9 rounded-full" />
            <div className="ml-4 space-y-2">
              <Skeleton className="h-4 w-[100px]" />
              <Skeleton className="h-4 w-[150px]" />
            </div>
            <Skeleton className="ml-auto h-5 w-[60px]" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {recentOrders.map(order => (
        <div key={order.id} className="flex items-center">
          <Avatar className="h-9 w-9 hidden sm:flex">
            <AvatarFallback>{order.customer.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
          </Avatar>
          <div className="ml-4 space-y-1">
            <p className="text-sm font-medium leading-none">{order.customer.name}</p>
            <p className="text-sm text-muted-foreground">{order.customer.email}</p>
          </div>
          <div className="ml-auto font-medium text-right">
            <Currency amount={order.total} />
            <div className="text-xs">
              <Link href={`/admin/orders/${order.id}`} className="text-muted-foreground hover:underline">
                View Order
              </Link>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

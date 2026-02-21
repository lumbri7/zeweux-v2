'use client';
import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { format, subDays, parseISO } from 'date-fns';
import { Calendar as CalendarIcon, PackageCheck, Undo2, XCircle, FileWarning, Banknote, CreditCard, CheckCircle, Clock, ShoppingCart, Truck, CheckCheck, Search, Download } from 'lucide-react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import DateFilter, { type DateFilterValue } from '@/components/admin/dashboard/DateFilter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { StatCard } from '@/components/admin/dashboard/StatCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Currency } from '@/components/shared/Currency';
import { getOrders } from '@/lib/api';
import type { Order } from '@/lib/types';
import { exportToXLSX } from '@/lib/xlsx';

const stats = [
    { title: 'Total Orders', valueKey: 'Orders', icon: ShoppingCart, color: 'text-blue-600', filterType: 'status' },
    { title: 'Pending', valueKey: 'Pending', icon: Clock, color: 'text-yellow-600', filterType: 'status' },
    { title: 'Confirmed', valueKey: 'Confirmed', icon: CheckCircle, color: 'text-green-600', filterType: 'status' },
    { title: 'Prepaid', valueKey: 'Online', icon: CreditCard, color: 'text-green-600', filterType: 'paymentMode' },
    { title: 'COD', valueKey: 'COD', icon: Banknote, color: 'text-yellow-600', filterType: 'paymentMode' },
    { title: 'Out for Delivery', valueKey: 'Out for delivery', icon: Truck, color: 'text-blue-600', filterType: 'status' },
    { title: 'Delivered', valueKey: 'Delivered', icon: CheckCheck, color: 'text-green-600', filterType: 'status' },
    { title: 'Cancel Request', valueKey: 'Cancel Requested', icon: FileWarning, color: 'text-orange-600', filterType: 'status' },
    { title: 'Canceled', valueKey: 'Cancelled', icon: XCircle, color: 'text-red-600', filterType: 'status' },
    { title: 'Return Request', valueKey: 'Return requested', icon: Undo2, color: 'text-orange-600', filterType: 'status' },
    { title: 'Returned', valueKey: 'Returned', icon: PackageCheck, color: 'text-red-600', filterType: 'status' },
];


export default function OrdersPage() {
  const router = useRouter();
  const [dateFilter, setDateFilter] = useState<DateFilterValue>({
    mode: 'ALL_TIME',
  });
  
  const [isClient, setIsClient] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('Total Orders');

  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadOrders = async () => {
      setIsLoading(true);
      const orders = await getOrders();
      setAllOrders(orders);
      setIsLoading(false);
    };
    loadOrders();
    setIsClient(true);
  }, []);


  const filteredOrders = useMemo(() => {
    if (selectedFilter === 'Total Orders') return allOrders;
    
    const filterConfig = stats.find(s => s.title === selectedFilter);
    if (!filterConfig) return allOrders;

    if (filterConfig.filterType === 'status') {
      return allOrders.filter(o => o.status === filterConfig.valueKey);
    }
    if (filterConfig.filterType === 'paymentMode') {
      return allOrders.filter(o => o.paymentMode === filterConfig.valueKey);
    }
    return allOrders;
  }, [allOrders, selectedFilter]);

  const statCounts = useMemo(() => {
    const counts: { [key: string]: number } = {
        'Total Orders': allOrders.length
    };
    stats.forEach(stat => {
        if(stat.title === 'Total Orders') return;
        if (stat.filterType === 'status') {
            counts[stat.title] = allOrders.filter(o => o.status === stat.valueKey).length;
        } else if (stat.filterType === 'paymentMode') {
            counts[stat.title] = allOrders.filter(o => o.paymentMode === stat.valueKey).length;
        }
    });
    return counts;
  }, [allOrders]);


  const getButtonLabel = () => {
    if (dateFilter.mode === 'ALL_TIME') {
        return 'All time';
    }
    if (dateFilter.mode === 'RANGE') {
      const fromDate = format(parseISO(dateFilter.from), 'LLL d, y');
      const toDate = format(parseISO(dateFilter.to), 'LLL d, y');
      if (fromDate === toDate) {
        return fromDate;
      }
      return `${fromDate} - ${toDate}`;
    }
    if (dateFilter.mode === 'DAY') {
        return format(parseISO(dateFilter.day), 'LLL d, y');
    }
    if (dateFilter.mode === 'MONTH') {
        return format(new Date(dateFilter.year, dateFilter.month - 1), 'MMMM yyyy');
    }
    if (dateFilter.mode === 'YEAR') {
        return dateFilter.year.toString();
    }
    return 'Select Date';
  }

  const handleExport = () => {
    const dataToExport = filteredOrders.map(o => ({
        'Order ID': o.id,
        'Customer Name': o.customer.name,
        'Customer Email': o.customer.email,
        'SKU': o.sku,
        'Product Type': o.productType,
        'Created At': format(parseISO(o.createdAt), 'yyyy-MM-dd HH:mm'),
        'Status': o.status,
        'Payment Mode': o.paymentMode,
        'Total Amount': o.total,
    }));
    exportToXLSX(dataToExport, `orders_${new Date().toISOString().split('T')[0]}`);
  };

  return (
    <div className="space-y-6">
       <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">Orders</h1>
        <div className="flex items-center gap-2 ml-auto">
            <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                    type="search"
                    placeholder="Search orders..."
                    className="w-full rounded-lg bg-background pl-8 md:w-[200px] lg:w-[320px]"
                />
            </div>
            <Popover>
                <PopoverTrigger asChild>
                    <Button
                        id="date"
                        variant={"outline"}
                        className={cn(
                        "w-[280px] justify-start text-left font-normal",
                        !dateFilter && "text-muted-foreground"
                        )}
                    >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        <span>{getButtonLabel()}</span>
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-4" align="end">
                    <DateFilter value={dateFilter} onChange={setDateFilter} />
                </PopoverContent>
            </Popover>
            <Button onClick={handleExport} variant="outline" size="sm" className="gap-1">
                <Download className="h-4 w-4" />
                <span className="hidden sm:inline">Export</span>
            </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {stats.map((stat) => (
            <button
              key={stat.title}
              onClick={() => setSelectedFilter(stat.title)}
              className={cn(
                  "rounded-lg text-left transition-all",
                  selectedFilter === stat.title ? "ring-2 ring-primary shadow-lg" : "hover:shadow-md"
              )}
            >
              <StatCard
                  title={stat.title}
                  value={statCounts[stat.title]?.toString() ?? '0'}
                  icon={stat.icon}
                  colorClassName={stat.color}
              />
            </button>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{selectedFilter === 'Total Orders' ? 'Recent' : selectedFilter} Orders</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Product ID</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Created At</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-28" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                    <TableCell className="text-right"><Skeleton className="h-5 w-16 ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : filteredOrders.length > 0 ? filteredOrders.map(order => (
                 <TableRow key={order.id} onClick={() => router.push(`/admin/orders/${order.id}`)} className="cursor-pointer">
                    <TableCell>#{order.id}</TableCell>
                    <TableCell>
                      <div className="font-medium">{order.customer.name}</div>
                      <div className="hidden text-sm text-muted-foreground md:inline">
                        {order.customer.email}
                      </div>
                    </TableCell>
                    <TableCell>{order.items[0]?.product.id}</TableCell>
                    <TableCell>{order.sku}</TableCell>
                    <TableCell>
                      <Badge 
                        variant={order.productType === 'limited edition' ? 'default' : 'secondary'} 
                        className="capitalize"
                      >
                        {order.productType}
                      </Badge>
                    </TableCell>
                    <TableCell>{isClient ? format(parseISO(order.createdAt), 'PPpp') : <Skeleton className="h-4 w-40" />}</TableCell>
                    <TableCell>
                      <Badge className="text-xs" variant="outline">
                        {order.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right"><Currency amount={order.total} /></TableCell>
                  </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={8} className="text-center h-24">
                    No orders found for this filter.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

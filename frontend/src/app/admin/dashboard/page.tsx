'use client';
import { useState, useEffect } from 'react';
import { format, parseISO } from 'date-fns';
import { Calendar as CalendarIcon, DollarSign, Users, ShoppingCart, Package } from 'lucide-react';

import { RevenueAnalyticsChart } from '@/components/admin/dashboard/RevenueAnalyticsChart';
import { OrderAnalyticsChart } from '@/components/admin/dashboard/OrderAnalyticsChart';
import { TopCategoriesChart } from '@/components/admin/dashboard/TopCategoriesChart';
import { ActiveUsersChart } from '@/components/admin/dashboard/ActiveUsersChart';
import { ConversionRateChart } from '@/components/admin/dashboard/ConversionRateChart';
import { TrafficSourcesChart } from '@/components/admin/dashboard/TrafficSourcesChart';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import DateFilter, { type DateFilterValue } from '@/components/admin/dashboard/DateFilter';
import { TopSkuChart } from '@/components/admin/dashboard/TopSkuChart';
import { StatCard } from '@/components/admin/dashboard/StatCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RecentSales } from '@/components/admin/dashboard/RecentSales';
import { getDashboardStats } from '@/lib/api';
import { Skeleton } from '@/components/ui/skeleton';

export default function DashboardPage() {
  const [dateFilter, setDateFilter] = useState<DateFilterValue>({
    mode: 'ALL_TIME',
  });
  const [stats, setStats] = useState({ totalRevenue: '₹0', customers: '+0', totalOrders: '0', activeProducts: '0' });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      setIsLoading(true);
      const data = await getDashboardStats();
      setStats(data);
      setIsLoading(false);
    };
    fetchStats();
  }, [dateFilter]); // Refetch when date changes

  const dashboardStats = [
      { title: 'Total Revenue', value: stats.totalRevenue, icon: DollarSign, color: 'text-green-600' },
      { title: 'Customers', value: stats.customers, icon: Users, color: 'text-orange-600' },
      { title: 'Total Orders', value: stats.totalOrders, icon: ShoppingCart, color: 'text-blue-600' },
      { title: 'Active Products', value: stats.activeProducts, icon: Package, color: 'text-purple-600' },
  ];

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

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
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
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 p-3 pb-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-4" />
                </CardHeader>
                <CardContent className="p-3 pt-0">
                    <Skeleton className="h-8 w-32" />
                </CardContent>
            </Card>
          ))
        ) : (
          dashboardStats.map((stat) => (
              <StatCard
              key={stat.title}
              title={stat.title}
              value={stat.value}
              icon={stat.icon}
              colorClassName={stat.color}
              />
          ))
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RevenueAnalyticsChart dateFilter={dateFilter} />
        <OrderAnalyticsChart dateFilter={dateFilter} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent Sales</CardTitle>
            <CardDescription>
              Your 5 most recent sales.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RecentSales />
          </CardContent>
        </Card>
        <ActiveUsersChart dateFilter={dateFilter} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TopCategoriesChart dateFilter={dateFilter} />
        <TopSkuChart dateFilter={dateFilter} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ConversionRateChart dateFilter={dateFilter} />
        <TrafficSourcesChart dateFilter={dateFilter} />
      </div>
    </div>
  );
}

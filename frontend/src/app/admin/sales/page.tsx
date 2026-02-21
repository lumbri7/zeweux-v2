'use client';
import { useState, useEffect } from 'react';
import { DollarSign, Coins } from 'lucide-react';
import { StatCard } from '@/components/admin/dashboard/StatCard';
import { SalesAnalyticsChart } from '@/components/admin/sales/SalesAnalyticsChart';
import { ProfitAnalyticsChart } from '@/components/admin/sales/ProfitAnalyticsChart';
import { getSalesStats } from '@/lib/api';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export default function SalesPage() {
    const [stats, setStats] = useState({ totalSales: '₹0', totalCost: '₹0' });
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            setIsLoading(true);
            const data = await getSalesStats();
            setStats(data);
            setIsLoading(false);
        };
        fetchStats();
    }, []);

    const salesStats = [
        { title: 'Total Sales', value: stats.totalSales, icon: DollarSign, color: 'text-green-600' },
        { title: 'Total Cost', value: stats.totalCost, icon: Coins, color: 'text-orange-600' },
    ];

    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold tracking-tight">Sales Overview</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {isLoading ? (
                Array.from({ length: 2 }).map((_, i) => (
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
                salesStats.map((stat) => (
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
            <SalesAnalyticsChart />
            <ProfitAnalyticsChart />
        </div>
      </div>
    )
}

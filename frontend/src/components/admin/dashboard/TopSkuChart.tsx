'use client';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { getChartData } from '@/lib/api';
import type { DateFilterValue } from './DateFilter';
import { Skeleton } from '@/components/ui/skeleton';

type TopSkuData = { name: string; value: number; color: string; };

export function TopSkuChart({ dateFilter }: { dateFilter: DateFilterValue }) {
    const [data, setData] = useState<TopSkuData[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
        setIsLoading(true);
        const chartData = await getChartData('topSkus');
        // @ts-ignore
        setData(chartData);
        setIsLoading(false);
        };
        fetchData();
    }, [dateFilter]);

    const totalUnits = data.reduce((acc, curr) => acc + curr.value, 0);

    return (
        <Card>
            <CardHeader>
                <div className="flex justify-between items-center">
                    <CardTitle>Top SKUs</CardTitle>
                    <Button variant="link" asChild>
                        <Link href="/admin/products">See All</Link>
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <div className="flex items-center justify-center h-[300px]">
                        <Skeleton className="h-48 w-48 rounded-full" />
                    </div>
                ) : data.length === 0 ? (
                    <div className="flex h-[300px] items-center justify-center text-muted-foreground">
                        No data available.
                    </div>
                ) : (
                    <>
                        <div className="h-[300px] w-full relative">
                            <ResponsiveContainer>
                                <PieChart>
                                    <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={90} outerRadius={120} fill="#8884d8" paddingAngle={2} labelLine={false}>
                                        {data.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} stroke={entry.color} />
                                        ))}
                                    </Pie>
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                <p className="text-xs text-muted-foreground">Total Units</p>
                                <p className="text-3xl font-bold">{totalUnits.toLocaleString()}</p>
                            </div>
                        </div>
                        <ul className="mt-4 space-y-2">
                        {data.map(item => (
                            <li key={item.name} className="grid grid-cols-2 items-center text-sm">
                                <div className="flex items-center gap-2">
                                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
                                <span>{item.name}</span>
                                </div>
                                <span className="font-medium justify-self-end">{item.value.toLocaleString()} units</span>
                            </li>
                        ))}
                        </ul>
                    </>
                )}
            </CardContent>
        </Card>
    );
}

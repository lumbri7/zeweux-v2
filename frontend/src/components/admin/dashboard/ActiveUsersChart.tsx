'use client';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { getChartData } from '@/lib/api';
import type { DateFilterValue } from './DateFilter';
import { Skeleton } from '@/components/ui/skeleton';

type ActiveUserData = { country: string; percentage: number; color: string; };

export function ActiveUsersChart({ dateFilter }: { dateFilter: DateFilterValue }) {
    const [data, setData] = useState<ActiveUserData[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
        setIsLoading(true);
        const chartData = await getChartData('activeUsers');
        // @ts-ignore
        setData(chartData);
        setIsLoading(false);
        };
        fetchData();
    }, [dateFilter]);

    return (
        <Card>
            <CardHeader>
                <div className="flex justify-between items-center">
                    <div>
                        <CardTitle>Active User</CardTitle>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <div className="space-y-4">
                        <Skeleton className="h-8 w-24" />
                        {Array.from({ length: 4 }).map((_, i) => (
                            <div key={i} className="space-y-2">
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-2 w-full" />
                            </div>
                        ))}
                    </div>
                ) : data.length === 0 ? (
                    <div className="flex h-[200px] items-center justify-center text-muted-foreground">
                        No data available.
                    </div>
                ) : (
                    <>
                        <div className="flex items-baseline gap-2">
                            <p className="text-3xl font-bold">2,758</p>
                            <p className="text-sm font-medium text-green-600">+8.02%</p>
                        </div>
                        <div className="space-y-4 mt-4">
                            {data.map(d => (
                                <div key={d.country}>
                                    <div className="flex justify-between text-sm text-muted-foreground">
                                        <span>{d.country}</span>
                                        <span>{d.percentage}%</span>
                                    </div>
                                    <Progress value={d.percentage} className="h-2 mt-1" indicatorClassName={d.color} />
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </CardContent>
        </Card>
    )
}

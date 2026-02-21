'use client';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getChartData } from '@/lib/api';
import type { DateFilterValue } from './DateFilter';
import { Skeleton } from '@/components/ui/skeleton';

type TrafficData = { source: string; percentage: number; color: string; };

export function TrafficSourcesChart({ dateFilter }: { dateFilter: DateFilterValue }) {
    const [data, setData] = useState<TrafficData[]>([]);
    const [isLoading, setIsLoading] = useState(true);
  
    useEffect(() => {
      const fetchData = async () => {
        setIsLoading(true);
        const chartData = await getChartData('traffic');
        // @ts-ignore
        setData(chartData);
        setIsLoading(false);
      };
      fetchData();
    }, [dateFilter]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Traffic Sources</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
            <Skeleton className="h-[200px] w-full" />
        ) : data.length === 0 ? (
            <div className="flex h-[200px] items-center justify-center text-muted-foreground">
                No data available.
            </div>
        ) : (
            <>
                <div className="flex items-end h-24 gap-2">
                {data.map((item) => (
                    <div
                    key={item.source}
                    className="flex-1"
                    style={{ height: `${item.percentage * 2}px` }}
                    >
                    <div
                        className={`w-full h-full rounded-t-md ${item.color}`}
                        title={`${item.source}: ${item.percentage}%`}
                    ></div>
                    </div>
                ))}
                </div>
                <ul className="mt-4 space-y-2">
                {data.map((item) => (
                    <li key={item.source} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                        <span className={`h-2 w-2 rounded-full ${item.color.replace('bg-', 'bg-')}`} />
                        <span className="text-muted-foreground">{item.source}</span>
                    </div>
                    <span className="font-medium">{item.percentage}%</span>
                    </li>
                ))}
                </ul>
            </>
        )}
      </CardContent>
    </Card>
  );
}

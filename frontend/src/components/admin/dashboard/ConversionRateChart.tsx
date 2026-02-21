'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { getChartData } from '@/lib/api';
import type { DateFilterValue } from './DateFilter';
import { Skeleton } from '@/components/ui/skeleton';

type ConversionData = {
    stage: string;
    value: string;
    change: string;
    changeType: 'positive' | 'negative';
    color: string;
    height: string;
};

export function ConversionRateChart({ dateFilter }: { dateFilter: DateFilterValue }) {
  const [data, setData] = useState<ConversionData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      const chartData = await getChartData('conversion');
      // @ts-ignore
      setData(chartData);
      setIsLoading(false);
    };
    fetchData();
  }, [dateFilter]);
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Conversion Rate</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-[150px] w-full" />
        ) : data.length === 0 ? (
           <div className="flex h-[150px] items-center justify-center text-muted-foreground">
              No data available.
            </div>
        ) : (
          <div className="grid grid-cols-5 items-end gap-2 text-center h-[150px]">
            {data.map((item) => (
              <div key={item.stage} className="flex flex-col items-center gap-1">
                <div
                  className={cn(
                    'w-full rounded-t-md',
                    item.color,
                    item.height
                  )}
                />
                <p className="text-xs font-bold">{item.value}</p>
                <p className="text-xs text-muted-foreground">{item.stage}</p>
                <p
                  className={cn(
                    'text-xs',
                    item.changeType === 'positive'
                      ? 'text-green-600'
                      : 'text-red-600'
                  )}
                >
                  {item.change}
                </p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

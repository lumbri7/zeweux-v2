'use client';
import { useState, useEffect } from 'react';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartTooltip } from '@/components/ui/chart';
import { useCurrency } from '@/components/shared/Currency';
import { getChartData } from '@/lib/api';
import { Skeleton } from '@/components/ui/skeleton';

export function ProfitAnalyticsChart() {
  const { formatCurrency } = useCurrency();
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      const chartData = await getChartData('profit');
      // @ts-ignore
      setData(chartData);
      setIsLoading(false);
    };
    fetchData();
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profit Analytics</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          {isLoading ? (
            <Skeleton className="h-full w-full" />
          ) : data.length === 0 ? (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              No data available for this period.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 5, right: 20, left: -15, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border) / 0.5)" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} tickMargin={10} fontSize={12} />
                <YAxis tickLine={false} axisLine={false} tickMargin={10} fontSize={12} tickFormatter={(value) => `₹${value / 1000}K`} />
                <ChartTooltip
                  cursor={{ fill: 'hsl(var(--background))' }}
                  content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                          return (
                              <div className="rounded-lg border bg-background p-2 shadow-sm">
                                  <p className="font-bold">{label}</p>
                                  {payload.map(p => (
                                      <div key={p.dataKey} className="flex items-center gap-2">
                                          <div className="h-2 w-2 rounded-full" style={{ backgroundColor: (p as any).fill || '#888' }}></div>
                                          <span className="capitalize text-muted-foreground">{p.name}:</span>
                                          <span className="font-medium">{formatCurrency(p.value as number)}</span>
                                      </div>
                                  ))}
                              </div>
                          );
                      }
                      return null;
                  }}
                />
                <Bar dataKey="profit" name="Profit" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

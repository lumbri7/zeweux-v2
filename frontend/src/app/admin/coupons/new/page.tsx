'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { ChevronLeft } from 'lucide-react';
import { addDays, format } from 'date-fns';
import { Switch } from '@/components/ui/switch';

export default function NewCouponPage() {
  const router = useRouter();
  const { toast } = useToast();

  const [code, setCode] = useState('');
  const [type, setType] = useState<'percentage' | 'fixed'>('percentage');
  const [value, setValue] = useState(0);
  const [expiresAt, setExpiresAt] = useState<Date | undefined>(addDays(new Date(), 7));
  const [usageLimit, setUsageLimit] = useState<number | undefined>(undefined);
  const [status, setStatus] = useState<'active' | 'disabled'>('active');

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!code || !value || !expiresAt) {
      toast({
        variant: 'destructive',
        title: 'Validation Error',
        description: 'Please fill out all required fields.',
      });
      return;
    }
    
    console.log({
      code,
      type,
      value,
      expiresAt,
      usageLimit,
      status,
    });

    toast({
      title: 'Coupon Created',
      description: `Coupon "${code}" has been created successfully.`,
    });
    router.push('/admin/coupons');
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="flex items-center gap-4 mb-4">
        <Button variant="outline" size="icon" className="h-7 w-7" asChild>
          <Link href="/admin/coupons">
            <ChevronLeft className="h-4 w-4" />
            <span className="sr-only">Back</span>
          </Link>
        </Button>
        <h1 className="flex-1 shrink-0 whitespace-nowrap text-xl font-semibold tracking-tight sm:grow-0">
          Create New Coupon
        </h1>
        <div className="hidden items-center gap-2 md:ml-auto md:flex">
          <Button variant="outline" type="button" onClick={() => router.push('/admin/coupons')}>Cancel</Button>
          <Button type="submit">Save Coupon</Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-[1fr_250px] lg:grid-cols-3 lg:gap-8">
        <div className="grid auto-rows-max items-start gap-4 lg:col-span-2 lg:gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Coupon Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6">
                <div className="grid gap-3">
                  <Label htmlFor="code">Coupon Code</Label>
                  <Input id="code" type="text" className="w-full" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} required placeholder="e.g. SUMMER25" />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-3">
                        <Label htmlFor="type">Discount Type</Label>
                        <Select value={type} onValueChange={(v) => setType(v as 'percentage' | 'fixed')}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="percentage">Percentage (%)</SelectItem>
                                <SelectItem value="fixed">Fixed Amount (₹)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid gap-3">
                        <Label htmlFor="value">Value</Label>
                        <Input id="value" type="number" value={value} onChange={(e) => setValue(Number(e.target.value))} required min="0" />
                    </div>
                </div>

                 <div className="grid gap-3">
                    <Label htmlFor="usageLimit">Usage Limit</Label>
                    <Input id="usageLimit" type="number" min="0" className="w-full" placeholder="Optional (e.g. 100)" value={usageLimit ?? ''} onChange={(e) => setUsageLimit(e.target.value ? Number(e.target.value) : undefined)} />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="grid auto-rows-max items-start gap-4 lg:gap-8">
            <Card>
                <CardHeader>
                    <CardTitle>Activation</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-6">
                    <div className="grid gap-3">
                        <Label>Status</Label>
                        <div className="flex items-center space-x-2">
                            <Switch id="status" checked={status === 'active'} onCheckedChange={(checked) => setStatus(checked ? 'active' : 'disabled')} />
                            <Label htmlFor="status" className="capitalize">{status}</Label>
                        </div>
                    </div>
                    <div className="grid gap-3">
                        <Label htmlFor="expiresAt">Expiry Date</Label>
                        <Input
                            id="expiresAt"
                            type="date"
                            value={expiresAt ? format(expiresAt, 'yyyy-MM-dd') : ''}
                            onChange={(e) => {
                                if (!e.target.value) {
                                    setExpiresAt(undefined);
                                    return;
                                }
                                const newDate = new Date(e.target.value + 'T00:00:00');
                                setExpiresAt(newDate);
                            }}
                            className="w-full"
                        />
                    </div>
                </CardContent>
            </Card>
        </div>
      </div>
       <div className="mt-4 flex items-center justify-center gap-2 md:hidden">
          <Button variant="outline" type="button" onClick={() => router.back()}>Cancel</Button>
          <Button type="submit">Save Coupon</Button>
        </div>
    </form>
  );
}

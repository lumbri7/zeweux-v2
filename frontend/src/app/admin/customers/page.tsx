'use client';
import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { format, parseISO } from 'date-fns';
import { Calendar as CalendarIcon, Search, Users, UserCheck, User, Download, Signal } from 'lucide-react';
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
  } from "@/components/ui/card"
import DateFilter, { type DateFilterValue } from '@/components/admin/dashboard/DateFilter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Currency } from '@/components/shared/Currency';
import { StatCard } from '@/components/admin/dashboard/StatCard';
import { getCustomers as fetchCustomers, getOnlineUsersCount } from '@/lib/api';
import { Badge } from '@/components/ui/badge';
import { exportToXLSX } from '@/lib/xlsx';
import { Skeleton } from '@/components/ui/skeleton';
import type { Customer } from '@/lib/types';

const customerStats = [
    { title: 'Total Customers', icon: Users, color: 'text-blue-600' },
    { title: 'Registered', icon: UserCheck, color: 'text-purple-600' },
    { title: 'Guest', icon: User, color: 'text-yellow-600' },
    { title: 'Online', icon: Signal, color: 'text-green-600' },
];

export default function CustomersPage() {
    const router = useRouter();
    const [dateFilter, setDateFilter] = useState<DateFilterValue>({
        mode: 'ALL_TIME',
    });
    const [selectedFilter, setSelectedFilter] = useState('Total Customers');
    const [allCustomers, setAllCustomers] = useState<Customer[]>([]);
    const [onlineCount, setOnlineCount] = useState(0);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            setIsLoading(true);
            const [customersData, onlineUsersData] = await Promise.all([
                fetchCustomers(),
                getOnlineUsersCount()
            ]);
            setAllCustomers(customersData);
            setOnlineCount(onlineUsersData);
            setIsLoading(false);
        }
        loadData();
    }, []);

    const filteredCustomers = useMemo(() => {
        if (selectedFilter === 'Total Customers' || selectedFilter === 'Online') return allCustomers;
        if (selectedFilter === 'Registered') return allCustomers.filter(c => !c.isGuest);
        if (selectedFilter === 'Guest') return allCustomers.filter(c => c.isGuest);
        return allCustomers;
    }, [allCustomers, selectedFilter]);

    const statCounts = useMemo(() => {
        return {
            'Total Customers': allCustomers.length,
            'Registered': allCustomers.filter(c => !c.isGuest).length,
            'Guest': allCustomers.filter(c => c.isGuest).length,
            'Online': onlineCount,
        };
    }, [allCustomers, onlineCount]);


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
        const dataToExport = filteredCustomers.map(c => ({
            'Customer ID': c.id,
            'Name': c.name,
            'Email': c.email,
            'Phone': c.phone,
            'Type': c.isGuest ? 'Guest' : 'Registered',
            'Total Orders': c.totalOrders,
            'Total Spend': c.totalSpend,
            'Last Login': c.lastLogin ? format(parseISO(c.lastLogin), 'PPP p') : 'N/A',
        }));
        exportToXLSX(dataToExport, `customers_${new Date().toISOString().split('T')[0]}`);
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between gap-4">
                <h1 className="text-2xl font-semibold tracking-tight">Customers</h1>
                <div className="flex items-center gap-2 ml-auto">
                    <div className="relative">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            type="search"
                            placeholder="Search customers..."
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

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {isLoading ? (
                    Array.from({ length: 4 }).map((_, i) => (
                        <Card key={i}>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 p-3 pb-2">
                                <Skeleton className="h-4 w-24" />
                                <Skeleton className="h-4 w-4" />
                            </CardHeader>
                            <CardContent className="p-3 pt-0">
                                <Skeleton className="h-8 w-16" />
                            </CardContent>
                        </Card>
                    ))
                ) : customerStats.map((stat) => {
                    const value = (statCounts[stat.title as keyof typeof statCounts] ?? 0).toString();
                    
                    return (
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
                                value={value}
                                icon={stat.icon}
                                colorClassName={stat.color}
                            />
                        </button>
                    )
                })}
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>{selectedFilter === 'Total Customers' ? 'Recent' : selectedFilter} Customers</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Total Orders</TableHead>
                                <TableHead className="text-right">Total Spend</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                           {isLoading ? (
                                Array.from({ length: 5 }).map((_, i) => (
                                    <TableRow key={i}>
                                        <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                                        <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                                        <TableCell><Skeleton className="h-6 w-24 rounded-full" /></TableCell>
                                        <TableCell><Skeleton className="h-5 w-12" /></TableCell>
                                        <TableCell className="text-right"><Skeleton className="h-5 w-20 ml-auto" /></TableCell>
                                    </TableRow>
                                ))
                           ) : filteredCustomers.length > 0 ? filteredCustomers.map(customer => (
                                <TableRow key={customer.id} onClick={() => router.push(`/admin/customers/${customer.id}`)} className="cursor-pointer">
                                    <TableCell>{customer.name}</TableCell>
                                    <TableCell>{customer.email}</TableCell>
                                    <TableCell>
                                        <Badge variant={customer.isGuest ? 'secondary' : 'default'}>
                                            {customer.isGuest ? 'Guest' : 'Registered'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>{customer.totalOrders}</TableCell>
                                    <TableCell className="text-right"><Currency amount={customer.totalSpend} /></TableCell>
                                </TableRow>
                           )) : (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-24 text-center">
                                        No customers found.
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

'use client';
import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { format, parseISO, formatDistanceToNow } from 'date-fns';
import { 
    Calendar as CalendarIcon, 
    Search,
    Ticket as TicketIcon,
    MailOpen,
    Hourglass,
    CircleCheck,
    ShieldAlert,
    PlusCircle,
    MoreHorizontal
} from 'lucide-react';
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
import { Badge } from '@/components/ui/badge';
import { StatCard } from '@/components/admin/dashboard/StatCard';
import { getTickets as fetchTickets } from '@/lib/api';
import type { Ticket, TicketPriority, TicketStatus } from '@/lib/types';
import Link from 'next/link';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuPortal,
  DropdownMenuSubContent
} from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';

type TicketFilter = 'Total Tickets' | Ticket['status'] | Ticket['priority'];

const ticketPriorities: TicketPriority[] = ['Low', 'Medium', 'High', 'Urgent'];
const ticketStatuses: TicketStatus[] = ['Open', 'In Progress', 'On Hold', 'Closed'];

export default function TicketsPage() {
    const router = useRouter();
    const [dateFilter, setDateFilter] = useState<DateFilterValue>({
        mode: 'ALL_TIME',
    });
    const [tickets, setTickets] = useState<Ticket[]>([]);
    const [selectedFilter, setSelectedFilter] = useState<TicketFilter>('Total Tickets');
    const [isClient, setIsClient] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            setIsLoading(true);
            const data = await fetchTickets();
            setTickets(data);
            setIsLoading(false);
        }
        loadData();
        setIsClient(true);
    }, []);

    const filteredTickets = useMemo(() => {
        if (selectedFilter === 'Total Tickets') return tickets;
        
        if (ticketStatuses.includes(selectedFilter as any)) {
            return tickets.filter(t => t.status === selectedFilter);
        }
        if (ticketPriorities.includes(selectedFilter as any)) {
            return tickets.filter(t => t.priority === selectedFilter);
        }

        return tickets;
    }, [tickets, selectedFilter]);

    const statCounts = useMemo(() => {
        return {
            'Total Tickets': tickets.length,
            'Open': tickets.filter(t => t.status === 'Open').length,
            'In Progress': tickets.filter(t => t.status === 'In Progress').length,
            'Closed': tickets.filter(t => t.status === 'Closed').length,
            'Urgent': tickets.filter(t => t.priority === 'Urgent').length,
        }
    }, [tickets]);

    const stats = [
        { title: 'Total Tickets', icon: TicketIcon, color: 'text-blue-600' },
        { title: 'Open', icon: MailOpen, color: 'text-green-600' },
        { title: 'In Progress', icon: Hourglass, color: 'text-yellow-600' },
        { title: 'Closed', icon: CircleCheck, color: 'text-gray-500' },
        { title: 'Urgent', icon: ShieldAlert, color: 'text-red-600' },
    ];

    const getButtonLabel = () => {
        if (dateFilter.mode === 'ALL_TIME') return 'All time';
        if (dateFilter.mode === 'RANGE') {
            const fromDate = format(parseISO(dateFilter.from), 'LLL d, y');
            const toDate = format(parseISO(dateFilter.to), 'LLL d, y');
            return fromDate === toDate ? fromDate : `${fromDate} - ${toDate}`;
        }
        if (dateFilter.mode === 'DAY') return format(parseISO(dateFilter.day), 'LLL d, y');
        if (dateFilter.mode === 'MONTH') return format(new Date(dateFilter.year, dateFilter.month - 1), 'MMMM yyyy');
        if (dateFilter.mode === 'YEAR') return dateFilter.year.toString();
        return 'Select Date';
    };

    const getPriorityBadgeVariant = (priority: Ticket['priority']) => {
        switch (priority) {
            case 'Urgent': return 'destructive';
            case 'High': return 'default';
            case 'Medium': return 'secondary';
            case 'Low': return 'outline';
            default: return 'secondary';
        }
    };

    const getStatusBadgeVariant = (status: Ticket['status']) => {
         switch (status) {
            case 'Open': return 'default';
            case 'In Progress': return 'secondary';
            case 'Closed': return 'outline';
            case 'On Hold': return 'secondary';
            default: return 'secondary';
        }
    }

    const handleStatusChange = (ticketId: string, newStatus: TicketStatus) => {
        setTickets(prev => prev.map(t => t.id === ticketId ? { ...t, status: newStatus, updatedAt: new Date().toISOString() } : t));
    };
    
    const handlePriorityChange = (ticketId: string, newPriority: TicketPriority) => {
        setTickets(prev => prev.map(t => t.id === ticketId ? { ...t, priority: newPriority, updatedAt: new Date().toISOString() } : t));
    };

    return (
    <div className="space-y-6">
      <div className="flex flex-row items-center justify-between gap-4">
          <h1 className="text-2xl font-semibold tracking-tight">Support Tickets</h1>
          <div className="flex items-center gap-2 ml-auto">
            <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                    type="search"
                    placeholder="Search tickets..."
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
            <Button asChild size="sm" className="gap-1">
                <Link href="/admin/tickets/new">
                    <PlusCircle className="h-4 w-4" />
                    New Ticket
                </Link>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {stats.map((stat) => (
                <button
                    key={stat.title}
                    onClick={() => setSelectedFilter(stat.title as TicketFilter)}
                    className={cn(
                        "rounded-lg text-left transition-all",
                        selectedFilter === stat.title ? "ring-2 ring-primary shadow-lg" : "hover:shadow-md"
                    )}
                >
                    <StatCard
                        title={stat.title}
                        value={(statCounts[stat.title as keyof typeof statCounts] ?? 0).toString()}
                        icon={stat.icon}
                        colorClassName={stat.color}
                    />
                </button>
            ))}
        </div>

      <Card>
        <CardHeader>
            <CardTitle>{selectedFilter} Tickets</CardTitle>
        </CardHeader>
        <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Ticket ID</TableHead>
                        <TableHead>Order ID</TableHead>
                        <TableHead>Subject</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Priority</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Last Updated</TableHead>
                        <TableHead>Assigned To</TableHead>
                        <TableHead>Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {isLoading ? (
                         Array.from({ length: 5 }).map((_, i) => (
                            <TableRow key={i}>
                                <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-40" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                                <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                                <TableCell><Skeleton className="h-6 w-24 rounded-full" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-28" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                                <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                            </TableRow>
                        ))
                    ) : filteredTickets.length > 0 ? filteredTickets.map((ticket) => (
                        <TableRow key={ticket.id} className="cursor-pointer" onClick={() => router.push(`/admin/tickets/${ticket.id}`)}>
                            <TableCell className="font-medium">{ticket.id}</TableCell>
                            <TableCell>
                                {ticket.orderId ? (
                                    <Link href={`/admin/orders/${ticket.orderId}`} className="text-primary hover:underline" onClick={(e) => e.stopPropagation()}>
                                        #{ticket.orderId}
                                    </Link>
                                ) : (
                                    <span className="text-muted-foreground">N/A</span>
                                )}
                            </TableCell>
                            <TableCell>{ticket.subject}</TableCell>
                            <TableCell>
                                <Link href={`/admin/customers/${ticket.customer.id}`} className="text-primary hover:underline" onClick={(e) => e.stopPropagation()}>
                                    {ticket.customer.name}
                                </Link>
                            </TableCell>
                            <TableCell>
                                <Badge variant={getPriorityBadgeVariant(ticket.priority)}>{ticket.priority}</Badge>
                            </TableCell>
                            <TableCell>
                                <Badge variant={getStatusBadgeVariant(ticket.status)}>{ticket.status}</Badge>
                            </TableCell>
                            <TableCell>
                                {isClient ? formatDistanceToNow(parseISO(ticket.updatedAt), { addSuffix: true }) : '...'}
                            </TableCell>
                            <TableCell>{ticket.agent?.name || 'Unassigned'}</TableCell>
                            <TableCell onClick={(e) => e.stopPropagation()}>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                    <Button aria-haspopup="true" size="icon" variant="ghost">
                                        <MoreHorizontal className="h-4 w-4" />
                                        <span className="sr-only">Toggle menu</span>
                                    </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                    <DropdownMenuItem onClick={() => router.push(`/admin/tickets/${ticket.id}`)}>View Ticket</DropdownMenuItem>
                                    <DropdownMenuSub>
                                        <DropdownMenuSubTrigger>Update Status</DropdownMenuSubTrigger>
                                        <DropdownMenuPortal>
                                            <DropdownMenuSubContent>
                                                {ticketStatuses.map((status) => (
                                                    <DropdownMenuItem 
                                                        key={status} 
                                                        onClick={() => handleStatusChange(ticket.id, status)}
                                                        disabled={ticket.status === status}
                                                    >
                                                        {status}
                                                    </DropdownMenuItem>
                                                ))}
                                            </DropdownMenuSubContent>
                                        </DropdownMenuPortal>
                                    </DropdownMenuSub>
                                     <DropdownMenuSub>
                                        <DropdownMenuSubTrigger>Update Priority</DropdownMenuSubTrigger>
                                        <DropdownMenuPortal>
                                            <DropdownMenuSubContent>
                                                {ticketPriorities.map((priority) => (
                                                    <DropdownMenuItem 
                                                        key={priority} 
                                                        onClick={() => handlePriorityChange(ticket.id, priority)}
                                                        disabled={ticket.priority === priority}
                                                    >
                                                        {priority}
                                                    </DropdownMenuItem>
                                                ))}
                                            </DropdownMenuSubContent>
                                        </DropdownMenuPortal>
                                    </DropdownMenuSub>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </TableCell>
                        </TableRow>
                    )) : (
                         <TableRow>
                            <TableCell colSpan={9} className="h-24 text-center">
                                No tickets found for this filter.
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

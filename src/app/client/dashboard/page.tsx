import Link from 'next/link';
import { ArrowUpRight, PlusCircle } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { mockOrders } from '@/lib/data';

export default function ClientDashboard() {
  const recentOrders = mockOrders.slice(0, 5);

  return (
    <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-2">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle>Welcome, Client!</CardTitle>
          <Button asChild size="sm" className="gap-1">
            <Link href="/client/new-request">
              New Translation
              <PlusCircle className="h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          <CardDescription>
            Here&apos;s an overview of your recent translation orders. You can start a new translation request at any time.
          </CardDescription>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Recent Orders</CardTitle>
          <CardDescription>
            A list of your most recent translation requests.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Document</TableHead>
                <TableHead className="hidden sm:table-cell">Status</TableHead>
                <TableHead className="hidden md:table-cell">Languages</TableHead>
                <TableHead className="text-right">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentOrders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell>
                    <div className="font-medium">{order.documentName}</div>
                    <div className="hidden text-sm text-muted-foreground md:inline">
                      ID: {order.id}
                    </div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <Badge
                      variant={
                        order.status === 'Completed' ? 'default' : 'secondary'
                      }
                      className={
                        order.status === 'Completed'
                          ? 'bg-green-600'
                          : order.status === 'In Progress'
                          ? 'bg-blue-600'
                          : ''
                      }
                    >
                      {order.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {order.sourceLang} to {order.targetLang}
                  </TableCell>
                  <TableCell className="text-right">{order.date}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

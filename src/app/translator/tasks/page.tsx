'use client';

import Link from 'next/link';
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

export default function TranslatorTasksPage() {
  const assignedTasks = mockOrders.filter(
    (order) => order.status === 'In Progress' || order.status === 'Pending'
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>My Tasks</CardTitle>
        <CardDescription>
          All translation jobs assigned to you.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order ID</TableHead>
              <TableHead>Document</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden md:table-cell">Languages</TableHead>
              <TableHead className="hidden md:table-cell">Due Date</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {assignedTasks.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="font-medium">{order.id}</TableCell>
                <TableCell>{order.documentName}</TableCell>
                <TableCell>
                  <Badge variant={order.status === 'Pending' ? 'destructive' : 'secondary'}>{order.status}</Badge>
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  {order.sourceLang} to {order.targetLang}
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  2023-11-20
                </TableCell>
                <TableCell className="text-right">
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/translator/tasks/${order.id}`}>
                      View Task
                    </Link>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

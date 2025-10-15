'use client';

import Link from 'next/link';
import { useState } from 'react';
import { MoreHorizontal } from 'lucide-react';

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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  mockOrders,
  mockTranslators,
  type TranslationOrder,
  type Translator,
} from '@/lib/data';
import { AssignTranslatorDialog } from '@/components/assign-translator-dialog';

export default function AdminProjectsPage() {
  const [orders, setOrders] = useState(mockOrders);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<TranslationOrder | null>(
    null
  );
  const [validTranslators, setValidTranslators] = useState<Translator[]>([]);

  const handleAssignClick = (order: TranslationOrder) => {
    const requiredLanguagePair = `${order.sourceLang} to ${order.targetLang}`;
    const filteredTranslators = mockTranslators.filter(
      (t) =>
        t.status === 'Verified' && t.languages.includes(requiredLanguagePair)
    );
    
    setValidTranslators(filteredTranslators);
    setSelectedOrder(order);
    setIsDialogOpen(true);
  };

  const handleAssignConfirm = (orderId: string, translatorName: string) => {
    setOrders((prevOrders) =>
      prevOrders.map((o) =>
        o.id === orderId
          ? { ...o, translator: translatorName, status: 'In Progress' }
          : o
      )
    );
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>All Projects</CardTitle>
          <CardDescription>
            Monitor and manage all translation projects on the platform.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden md:table-cell">Price</TableHead>
                <TableHead className="hidden md:table-cell">
                  Translator
                </TableHead>
                <TableHead className="hidden md:table-cell">
                  Created at
                </TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-medium">{order.id}</TableCell>
                  <TableCell>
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
                    {order.price ? `$${order.price.toFixed(2)}` : 'N/A'}
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {order.translator || 'Unassigned'}
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {order.date}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          aria-haspopup="true"
                          size="icon"
                          variant="ghost"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Toggle menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <Link href={`/order/${order.id}`} passHref>
                          <DropdownMenuItem>View Details</DropdownMenuItem>
                        </Link>
                        {order.status === 'Pending' && (
                          <DropdownMenuItem
                            onClick={() => handleAssignClick(order)}
                          >
                            Assign Translator
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem className="text-destructive">
                          Cancel Order
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      {selectedOrder && (
        <AssignTranslatorDialog
          isOpen={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          order={selectedOrder}
          translators={validTranslators}
          onAssign={handleAssignConfirm}
        />
      )}
    </>
  );
}

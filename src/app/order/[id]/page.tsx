'use client';

import { use } from 'react';
import {
  FileText,
  Languages,
  User,
  Calendar,
  CircleDollarSign,
  BadgeCheck,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { mockOrders, mockTranslators, mockSourceText } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { ContactSupportDialog } from '@/components/contact-support-dialog';

export default function OrderDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const order = mockOrders.find((o) => o.id === id) ?? mockOrders[0];
  const translator = mockTranslators.find((t) => t.name === order.translator);

  return (
    <div className="grid gap-8 md:grid-cols-3">
      <div className="md:col-span-2 space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>Order Details</CardTitle>
            <CardDescription>
              Complete information for order #{order.id}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <h3 className="font-semibold flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" />
                Document
              </h3>
              <p className="text-muted-foreground">{order.documentName}</p>
            </div>
            <Separator />
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <h3 className="font-semibold flex items-center gap-2">
                  <Languages className="w-5 h-5 text-primary" />
                  Languages
                </h3>
                <p className="text-muted-foreground">
                  {order.sourceLang} to {order.targetLang}
                </p>
              </div>
              <div className="space-y-2">
                <h3 className="font-semibold flex items-center gap-2">
                  <BadgeCheck className="w-5 h-5 text-primary" />
                  Status
                </h3>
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
              </div>
              <div className="space-y-2">
                <h3 className="font-semibold flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-primary" />
                  Date
                </h3>
                <p className="text-muted-foreground">{order.date}</p>
              </div>
              <div className="space-y-2">
                <h3 className="font-semibold flex items-center gap-2">
                  <CircleDollarSign className="w-5 h-5 text-primary" />
                  Price
                </h3>
                <p className="text-muted-foreground">
                  {order.price ? `$${order.price.toFixed(2)}` : 'Not quoted yet'}
                </p>
              </div>
            </div>

            {translator && (
              <>
                <Separator />
                <div className="space-y-2">
                  <h3 className="font-semibold flex items-center gap-2">
                    <User className="w-5 h-5 text-primary" />
                    Assigned Translator
                  </h3>
                  <p className="text-muted-foreground">{translator.name}</p>
                </div>
              </>
            )}
          </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle>Document Preview</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="prose prose-sm dark:prose-invert max-h-96 overflow-y-auto rounded-md border bg-muted p-4">
                    <pre className="whitespace-pre-wrap">{mockSourceText}</pre>
                </div>
            </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
          <Card>
              <CardHeader>
                  <CardTitle>Actions</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                {order.status === 'Completed' && <Button>Download Final Document</Button>}
                <ContactSupportDialog>
                    <Button variant="outline">Contact Support</Button>
                </ContactSupportDialog>
              </CardContent>
          </Card>
      </div>
    </div>
  );
}

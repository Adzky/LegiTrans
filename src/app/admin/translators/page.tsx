import Image from 'next/image';
import Link from 'next/link';
import { MoreHorizontal, CheckCircle, XCircle, Clock } from 'lucide-react';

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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { mockTranslators } from '@/lib/data';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const statusIcons = {
  Verified: <CheckCircle className="h-4 w-4 text-green-500" />,
  Pending: <Clock className="h-4 w-4 text-yellow-500" />,
  Rejected: <XCircle className="h-4 w-4 text-red-500" />,
};

export default function AdminTranslatorsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Translators</CardTitle>
        <CardDescription>
          Manage translator applications and profiles.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="hidden w-[100px] sm:table-cell">
                <span className="sr-only">Image</span>
              </TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden md:table-cell">
                Completed Jobs
              </TableHead>
              <TableHead className="hidden md:table-cell">Rating</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockTranslators.map((translator) => {
              const avatar = PlaceHolderImages.find(
                (img) => img.id === translator.avatar
              );
              return (
                <TableRow key={translator.id}>
                  <TableCell className="hidden sm:table-cell">
                    {avatar && (
                      <Image
                        alt="Translator avatar"
                        className="aspect-square rounded-full object-cover"
                        height="48"
                        src={avatar.imageUrl}
                        width="48"
                      />
                    )}
                  </TableCell>
                  <TableCell className="font-medium">{translator.name}</TableCell>
                  <TableCell>
                    <Badge variant={translator.status === 'Verified' ? 'default' : 'secondary'}
                        className={translator.status === 'Verified' ? 'bg-green-600' : ''}>
                      <div className="flex items-center gap-2">
                        {statusIcons[translator.status]}
                        {translator.status}
                      </div>
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {translator.completedJobs}
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {translator.avgRating.toFixed(1)} / 5.0
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button aria-haspopup="true" size="icon" variant="ghost">
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Toggle menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <Link href={`/translator/profile`} passHref>
                            <DropdownMenuItem>View Profile</DropdownMenuItem>
                        </Link>
                        {translator.status === 'Pending' && (
                          <>
                            <DropdownMenuItem>Approve</DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive">
                              Reject
                            </DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

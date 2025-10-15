import Link from 'next/link';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Logo } from '@/components/logo';
import { Separator } from '@/components/ui/separator';

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40">
      <div className="w-full max-w-md p-4">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>
        <Card>
          <CardHeader className="space-y-1 text-center">
            <CardTitle className="text-2xl">Select a Role to Log In</CardTitle>
            <CardDescription>
              This is a mock login for demonstration purposes.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <Button asChild>
              <Link href="/admin/dashboard">Log in as Admin</Link>
            </Button>
            <Button asChild>
              <Link href="/translator/dashboard">Log in as Translator</Link>
            </Button>
            <Button asChild>
              <Link href="/client/dashboard">Log in as Client</Link>
            </Button>
            <Separator className="my-2" />
            <Button asChild variant="outline">
              <Link href="/">Back to Homepage</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

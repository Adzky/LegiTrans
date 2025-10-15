'use client';

import Link from 'next/link';
import {
  Bell,
  Home,
  User,
  LogOut,
  Settings,
  ChevronRight,
  PanelLeft,
  LifeBuoy,
  FileCheck2,
} from 'lucide-react';
import { usePathname } from 'next/navigation';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { useSidebar } from '@/components/ui/sidebar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Separator } from './ui/separator';

export function DashboardHeader() {
  const { toggleSidebar } = useSidebar();
  const pathname = usePathname();
  const segments = pathname.split('/').filter(Boolean);
  const role = segments[0];

  const avatar = PlaceHolderImages.find((img) => img.id === 'avatar-1');
  
  const profileLink = role === 'translator' ? `/${role}/profile` : '#';

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
      <Button
        size="icon"
        variant="outline"
        className="sm:hidden"
        onClick={toggleSidebar}
      >
        <PanelLeft className="h-5 w-5" />
        <span className="sr-only">Toggle Menu</span>
      </Button>
      <div className="hidden items-center gap-1 text-sm font-medium sm:flex">
        <Link href="/" className="text-muted-foreground hover:text-foreground">
          <Home className="h-4 w-4" />
        </Link>
        {segments.map((segment, index) => {
          const href = '/' + segments.slice(0, index + 1).join('/');
          const isLast = index === segments.length - 1;
          return (
            <div key={segment} className="flex items-center gap-1">
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
              <Link
                href={href}
                className={
                  isLast
                    ? 'font-medium text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }
              >
                {segment.charAt(0).toUpperCase() + segment.slice(1)}
              </Link>
            </div>
          );
        })}
      </div>
      <div className="ml-auto flex items-center gap-2">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-full">
              <Bell className="h-5 w-5" />
              <span className="sr-only">Toggle notifications</span>
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-80">
            <div className="space-y-2">
                <h4 className="font-medium leading-none">Notifications</h4>
                <p className="text-sm text-muted-foreground">
                    You have 2 unread messages.
                </p>
            </div>
            <Separator className="my-4" />
             <div className="space-y-4">
                <div className="flex items-start gap-3">
                    <FileCheck2 className="h-5 w-5 text-green-500 mt-1 flex-shrink-0" />
                    <div>
                        <p className="font-medium text-sm">Order TRN-001 Completed</p>
                        <p className="text-xs text-muted-foreground">Your translation for 'Birth_Certificate.pdf' is ready for download.</p>
                    </div>
                </div>
                 <div className="flex items-start gap-3">
                    <LifeBuoy className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                    <div>
                        <p className="font-medium text-sm">Welcome to LegiTrans!</p>
                        <p className="text-xs text-muted-foreground">Check out our FAQ if you have any questions.</p>
                    </div>
                </div>
             </div>
          </PopoverContent>
        </Popover>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-full">
              <Avatar className="h-8 w-8">
                {avatar && <AvatarImage src={avatar.imageUrl} alt="User" />}
                <AvatarFallback>
                  <User className="h-5 w-5" />
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {role === 'translator' && (
               <Link href={profileLink}>
                <DropdownMenuItem>
                    <User className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                </DropdownMenuItem>
              </Link>
            )}
            <Link href="/account">
              <DropdownMenuItem>
                <Settings className="mr-2 h-4 w-4" />
                <span>Settings</span>
              </DropdownMenuItem>
            </Link>
            <DropdownMenuSeparator />
            <Link href="/login">
              <DropdownMenuItem>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Logout</span>
              </DropdownMenuItem>
            </Link>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

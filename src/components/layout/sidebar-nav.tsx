'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import {
  BrainCircuit,
  Combine,
  LayoutDashboard,
  ListChecks,
  Star,
  User,
} from 'lucide-react';
import { Logo } from '@/components/logo';

const links = [
  {
    href: '/',
    label: 'Dashboard',
    icon: LayoutDashboard,
  },
  {
    href: '/predictions',
    label: 'AI Predictions',
    icon: BrainCircuit,
  },
  {
    href: '/combinations',
    label: 'Combinations',
    icon: Combine,
  },
  {
    href: '/tracking',
    label: 'Bet Tracking',
    icon: ListChecks,
  },
  {
    href: '/favorites',
    label: 'Favorites',
    icon: Star,
  },
];

export function SidebarNav() {
  const pathname = usePathname();

  return (
    <>
      <SidebarHeader>
        <div className="flex items-center gap-2">
          <Logo />
          <div className="flex flex-col">
            <h2 className="font-semibold text-lg text-sidebar-foreground">
              BetWise AI
            </h2>
            <p className="text-xs text-sidebar-foreground/70">
              Smart Betting
            </p>
          </div>
          <div className="flex-1" />
          <SidebarTrigger className="hidden md:flex text-sidebar-foreground hover:bg-sidebar-accent" />
        </div>
      </SidebarHeader>

      <SidebarContent className="p-2">
        <SidebarMenu>
          {links.map((link) => (
            <SidebarMenuItem key={link.href}>
              <Link href={link.href} legacyBehavior passHref>
                <SidebarMenuButton
                  isActive={pathname === link.href}
                  tooltip={link.label}
                  className="justify-start"
                >
                  <link.icon />
                  <span>{link.label}</span>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
             <SidebarMenuButton className="justify-start" tooltip="Account">
                <User />
                <span>Account</span>
              </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </>
  );
}

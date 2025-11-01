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
  Sparkles,
} from 'lucide-react';
import { Logo } from '@/components/logo';

const links = [
  {
    href: '/',
    label: 'Panel',
    icon: LayoutDashboard,
  },
  {
    href: '/predictions',
    label: 'Predicciones IA',
    icon: BrainCircuit,
  },
  {
    href: '/combinations',
    label: 'Combinaciones',
    icon: Combine,
  },
  {
    href: '/opportunities',
    label: 'Oportunidades',
    icon: Sparkles,
  },
  {
    href: '/tracking',
    label: 'Seguimiento',
    icon: ListChecks,
  },
  {
    href: '/favorites',
    label: 'Favoritos',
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
              Apuestas Inteligentes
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
              <SidebarMenuButton
                asChild
                isActive={pathname === link.href}
                tooltip={link.label}
                className="justify-start"
              >
                <Link href={link.href}>
                  <link.icon />
                  <span>{link.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
             <SidebarMenuButton className="justify-start" tooltip="Cuenta">
                <User />
                <span>Cuenta</span>
              </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </>
  );
}

'use client';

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
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, Trash2 } from 'lucide-react';
import type { Bet, BetStatus } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Skeleton } from '@/components/ui/skeleton';

interface BetTableProps {
  bets: Bet[];
  onUpdateStatus: (betId: string, status: BetStatus) => void;
  onRemoveBet: (betId: string) => void;
  isInitialized: boolean;
}

const statusTranslations: Record<BetStatus, string> = {
  pending: 'Pendiente',
  won: 'Ganada',
  lost: 'Perdida',
};

export function BetTable({ bets, onUpdateStatus, onRemoveBet, isInitialized }: BetTableProps) {
  if (!isInitialized) {
    return (
      <div className="space-y-2">
        {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}
      </div>
    );
  }

  if (bets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-md border border-dashed p-12 text-center">
        <h3 className="text-lg font-semibold">Aún no hay apuestas seguidas</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Haz clic en "Añadir Apuesta" para empezar a seguir tu rendimiento.
        </p>
      </div>
    );
  }
  
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Descripción</TableHead>
            <TableHead className="text-right">Cantidad</TableHead>
            <TableHead className="text-right">Cuota</TableHead>
            <TableHead className="text-center">Estado</TableHead>
            <TableHead className="text-right">Ganancia/Pérdida</TableHead>
            <TableHead>Fecha</TableHead>
            <TableHead className="w-[50px]"><span className="sr-only">Acciones</span></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {bets.map((bet) => (
            <TableRow key={bet.id}>
              <TableCell className="font-medium">{bet.description}</TableCell>
              <TableCell className="text-right">${bet.stake.toFixed(2)}</TableCell>
              <TableCell className="text-right">{bet.odds.toFixed(2)}</TableCell>
              <TableCell className="text-center">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Badge
                      className={cn('cursor-pointer capitalize', {
                        'bg-yellow-500 text-yellow-950 hover:bg-yellow-500/80': bet.status === 'pending',
                        'bg-green-500 text-green-950 hover:bg-green-500/80': bet.status === 'won',
                        'bg-red-500 text-red-950 hover:bg-red-500/80': bet.status === 'lost',
                      })}
                    >
                      {statusTranslations[bet.status]}
                    </Badge>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {(['pending', 'won', 'lost'] as BetStatus[]).map((status) => (
                      <DropdownMenuItem key={status} onSelect={() => onUpdateStatus(bet.id, status)}>
                        Marcar como {statusTranslations[status].toLowerCase()}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
              <TableCell className={cn("text-right font-semibold", {
                  'text-green-600': bet.profit && bet.profit > 0,
                  'text-destructive': bet.profit && bet.profit < 0,
                  'text-muted-foreground': bet.status === 'pending' || !bet.profit
              })}>
                {bet.status === 'pending' ? '-' : (bet.profit ? `${bet.profit > 0 ? '+' : ''}${bet.profit.toFixed(2)}` : 'N/A')}
              </TableCell>
              <TableCell>{format(new Date(bet.createdAt), 'd MMM, yyyy', { locale: es })}</TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                      <span className="sr-only">Abrir menú</span>
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onSelect={() => onRemoveBet(bet.id)} className="text-destructive">
                      <Trash2 className="mr-2 h-4 w-4" />
                      Eliminar
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

'use client';

import { PageHeader } from '@/components/layout/page-header';
import { useTrackedBets } from '@/hooks/use-tracked-bets';
import { BetTable } from '@/app/tracking/components/bet-table';
import { AddBetDialog } from '@/app/tracking/components/add-bet-dialog';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Sigma, Percent, Scale } from 'lucide-react';

export default function DashboardPage() {
  const { bets, addBet, updateBetStatus, removeBet, isInitialized } = useTrackedBets();

  const stats = {
    totalBets: bets.length,
    won: bets.filter((b) => b.status === 'won').length,
    lost: bets.filter((b) => b.status === 'lost').length,
    pending: bets.filter((b) => b.status === 'pending').length,
  };

  const winRate =
    stats.won + stats.lost > 0
      ? (stats.won / (stats.won + stats.lost)) * 100
      : 0;
      
  const totalProfit = bets
    .filter(b => b.status === 'won' || b.status === 'lost')
    .reduce((acc, bet) => acc + (bet.profit ?? 0), 0);

  return (
    <div className="container mx-auto px-4 py-8">
      <PageHeader
        title="Panel de Rendimiento"
        description="Supervisa el rendimiento y la rentabilidad de tus apuestas."
      >
        <AddBetDialog onAddBet={addBet} />
      </PageHeader>
      
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Apuestas Totales</CardTitle>
            <Sigma className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isInitialized ? <div className="text-2xl font-bold">{stats.totalBets}</div> : <Skeleton className="h-8 w-16" />}
            {isInitialized ? <p className="text-xs text-muted-foreground">{stats.pending} apuestas pendientes</p> : <Skeleton className="h-4 w-24 mt-1" />}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tasa de Victorias</CardTitle>
            <Percent className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isInitialized ? <div className="text-2xl font-bold">{winRate.toFixed(1)}%</div> : <Skeleton className="h-8 w-20" />}
            {isInitialized ? <p className="text-xs text-muted-foreground">{stats.won} ganadas / {stats.lost} perdidas</p> : <Skeleton className="h-4 w-28 mt-1" />}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ganancias / Pérdidas</CardTitle>
            <Scale className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isInitialized ? 
              <div className={`text-2xl font-bold ${totalProfit >= 0 ? 'text-green-600' : 'text-destructive'}`}>
                {new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(totalProfit)}
              </div>
             : <Skeleton className="h-8 w-28" />}
            {isInitialized ? <p className="text-xs text-muted-foreground">Resultado neto de todas las apuestas resueltas</p> : <Skeleton className="h-4 w-40 mt-1" />}
          </CardContent>
        </Card>
      </div>

      <div className="mt-8">
        <Card>
          <CardHeader>
            <CardTitle>Historial de Apuestas Recientes</CardTitle>
            <CardDescription>Un registro de tus últimas apuestas seguidas. Para ver el historial completo, ve a la sección de seguimiento.</CardDescription>
          </CardHeader>
          <CardContent>
            <BetTable
              bets={bets.slice(0, 10)} // Show latest 10 bets
              onUpdateStatus={updateBetStatus}
              onRemoveBet={removeBet}
              isInitialized={isInitialized}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

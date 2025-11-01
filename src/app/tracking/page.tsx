'use client';

import { PageHeader } from '@/components/layout/page-header';
import { useTrackedBets } from '@/hooks/use-tracked-bets';
import { BetTable } from './components/bet-table';
import { AddBetDialog } from './components/add-bet-dialog';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Sigma, Percent, Scale } from 'lucide-react';

export default function TrackingPage() {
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
        title="Seguimiento de Apuestas"
        description="Supervisa el rendimiento y la rentabilidad de tus apuestas."
      >
        <AddBetDialog onAddBet={addBet} />
      </PageHeader>
      
      <div className="mt-8">
        <Card>
          <CardHeader>
            <CardTitle>Historial de Apuestas</CardTitle>
            <CardDescription>Un registro completo de todas tus apuestas seguidas.</CardDescription>
          </CardHeader>
          <CardContent>
            <BetTable
              bets={bets}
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

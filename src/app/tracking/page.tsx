'use client';

import { PageHeader } from '@/components/layout/page-header';
import { useTrackedBets } from '@/hooks/use-tracked-bets';
import { BetTable } from './components/bet-table';
import { AddBetDialog } from './components/add-bet-dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
        title="Bet Tracking"
        description="Monitor your betting performance and profitability."
      >
        <AddBetDialog onAddBet={addBet} />
      </PageHeader>
      
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Bets</CardTitle>
            <Sigma className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isInitialized ? <div className="text-2xl font-bold">{stats.totalBets}</div> : <Skeleton className="h-8 w-16" />}
            {isInitialized ? <p className="text-xs text-muted-foreground">{stats.pending} pending bets</p> : <Skeleton className="h-4 w-24 mt-1" />}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Win Rate</CardTitle>
            <Percent className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isInitialized ? <div className="text-2xl font-bold">{winRate.toFixed(1)}%</div> : <Skeleton className="h-8 w-20" />}
            {isInitialized ? <p className="text-xs text-muted-foreground">{stats.won} won / {stats.lost} lost</p> : <Skeleton className="h-4 w-28 mt-1" />}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Profit / Loss</CardTitle>
            <Scale className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isInitialized ? 
              <div className={`text-2xl font-bold ${totalProfit >= 0 ? 'text-green-600' : 'text-destructive'}`}>
                {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(totalProfit)}
              </div>
             : <Skeleton className="h-8 w-28" />}
            {isInitialized ? <p className="text-xs text-muted-foreground">Net result of all settled bets</p> : <Skeleton className="h-4 w-40 mt-1" />}
          </CardContent>
        </Card>
      </div>

      <div className="mt-8">
        <Card>
          <CardHeader>
            <CardTitle>Bet History</CardTitle>
            <CardDescription>A complete log of all your tracked bets.</CardDescription>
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

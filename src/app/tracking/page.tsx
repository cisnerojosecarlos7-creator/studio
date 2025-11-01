'use client';

import { PageHeader } from '@/components/layout/page-header';
import { useTrackedBets } from '@/hooks/use-tracked-bets';
import { BetTable } from './components/bet-table';
import { AddBetDialog } from './components/add-bet-dialog';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export default function TrackingPage() {
  const { bets, addBet, updateBetStatus, removeBet, isInitialized } = useTrackedBets();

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

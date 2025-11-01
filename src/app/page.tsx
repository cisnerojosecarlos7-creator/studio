'use client';

import Link from 'next/link';
import {
  ArrowRight,
  BrainCircuit,
  Combine,
  ListChecks,
  Percent,
  Scale,
  Sigma,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { PageHeader } from '@/components/layout/page-header';
import { useTrackedBets } from '@/hooks/use-tracked-bets';
import { Skeleton } from '@/components/ui/skeleton';

export default function DashboardPage() {
  const { bets, isInitialized } = useTrackedBets();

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
    .filter((b) => b.status === 'won' || b.status === 'lost')
    .reduce((acc, bet) => acc + (bet.profit ?? 0), 0);

  const StatCard = ({
    title,
    value,
    icon: Icon,
    description,
  }: {
    title: string;
    value: string | number;
    icon: React.ElementType;
    description: string;
  }) => (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        {isInitialized ? (
          <>
            <div className="text-2xl font-bold">{value}</div>
            <p className="text-xs text-muted-foreground">{description}</p>
          </>
        ) : (
          <>
            <Skeleton className="h-8 w-24 mb-2" />
            <Skeleton className="h-4 w-40" />
          </>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="container mx-auto px-4 py-8">
      <PageHeader
        title="Bienvenido a BetWise AI"
        description="Tu asistente inteligente para apuestas deportivas más astutas."
      />

      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Ganancias / Pérdidas"
          value={new Intl.NumberFormat('es-ES', {
            style: 'currency',
            currency: 'EUR',
          }).format(totalProfit)}
          icon={Scale}
          description="Beneficio neto total de todas las apuestas resueltas"
        />
        <StatCard
          title="Tasa de Victorias"
          value={`${winRate.toFixed(1)}%`}
          icon={Percent}
          description={`${stats.won} ganadas / ${stats.lost} perdidas`}
        />
        <StatCard
          title="Total de Apuestas Seguimiento"
          value={stats.totalBets}
          icon={Sigma}
          description={`${stats.pending} apuestas aún están pendientes`}
        />
      </div>

      <div className="mt-12">
        <h2 className="text-2xl font-bold tracking-tight text-foreground mb-4">
          Comenzar
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="hover:bg-muted/50 transition-colors">
            <Link href="/opportunities" className="block p-6">
              <CardHeader className="p-0">
                <div className="flex items-center gap-4">
                  <Sparkles className="h-8 w-8 text-primary" />
                  <CardTitle>Oportunidades de Apuesta</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-0 pt-4">
                <CardDescription>
                  Encuentra partidos con alta probabilidad para un tipo de apuesta específico.
                </CardDescription>
              </CardContent>
            </Link>
          </Card>
          <Card className="hover:bg-muted/50 transition-colors">
            <Link href="/predictions" className="block p-6">
              <CardHeader className="p-0">
                <div className="flex items-center gap-4">
                  <BrainCircuit className="h-8 w-8 text-primary" />
                  <CardTitle>Predicciones de IA</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-0 pt-4">
                <CardDescription>
                  Obtén predicciones de resultados para los próximos partidos con nuestra IA.
                </CardDescription>
              </CardContent>
            </Link>
          </Card>
        </div>
      </div>
    </div>
  );
}

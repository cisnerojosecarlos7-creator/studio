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
        title="Welcome to BetWise AI"
        description="Your intelligent assistant for smarter sports betting."
      />

      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Profit / Loss"
          value={new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
          }).format(totalProfit)}
          icon={Scale}
          description="Total net profit from all settled bets"
        />
        <StatCard
          title="Win Rate"
          value={`${winRate.toFixed(1)}%`}
          icon={Percent}
          description={`${stats.won} won / ${stats.lost} lost`}
        />
        <StatCard
          title="Total Bets Tracked"
          value={stats.totalBets}
          icon={Sigma}
          description={`${stats.pending} bets are still pending`}
        />
      </div>

      <div className="mt-12">
        <h2 className="text-2xl font-bold tracking-tight text-foreground mb-4">
          Get Started
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="hover:bg-muted/50 transition-colors">
            <Link href="/predictions" className="block p-6">
              <CardHeader className="p-0">
                <div className="flex items-center gap-4">
                  <BrainCircuit className="h-8 w-8 text-primary" />
                  <CardTitle>AI Predictions</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-0 pt-4">
                <CardDescription>
                  Get AI-powered outcome predictions for upcoming matches.
                </CardDescription>
              </CardContent>
            </Link>
          </Card>
          <Card className="hover:bg-muted/50 transition-colors">
            <Link href="/combinations" className="block p-6">
              <CardHeader className="p-0">
                <div className="flex items-center gap-4">
                  <Combine className="h-8 w-8 text-primary" />
                  <CardTitle>Bet Combinations</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-0 pt-4">
                <CardDescription>
                  Let our AI generate optimized bet combinations for you.
                </CardDescription>
              </CardContent>
            </Link>
          </Card>
        </div>
      </div>
    </div>
  );
}

'use client';

import Link from 'next/link';
import {
  BrainCircuit,
  Combine,
  Sparkles,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { PageHeader } from '@/components/layout/page-header';

export default function DashboardPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <PageHeader
        title="Bienvenido a BetWise AI"
        description="Tu asistente inteligente para apuestas deportivas más astutas."
      />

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
           <Card className="hover:bg-muted/50 transition-colors">
            <Link href="/combinations" className="block p-6">
              <CardHeader className="p-0">
                <div className="flex items-center gap-4">
                  <Combine className="h-8 w-8 text-primary" />
                  <CardTitle>Generador de Combinadas</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-0 pt-4">
                <CardDescription>
                  Crea y optimiza tus apuestas combinadas con la ayuda de la IA.
                </CardDescription>
              </CardContent>
            </Link>
          </Card>
        </div>
      </div>
    </div>
  );
}

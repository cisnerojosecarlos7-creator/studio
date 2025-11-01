'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { findBettingOpportunities, FindBettingOpportunitiesOutput } from '@/ai/flows/find-betting-opportunities';
import { Bot, Loader2, Search, Sparkles, Trophy, Tv, DollarSign } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const opportunityFormSchema = z.object({
  betType: z.string().min(3, { message: 'Por favor, describe un tipo de apuesta.' }),
  minOdds: z.coerce.number().min(1, { message: 'La cuota mínima debe ser al menos 1.' }).optional().or(z.literal('')),
});

type OpportunityFormValues = z.infer<typeof opportunityFormSchema>;

export function OpportunityFinder() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<FindBettingOpportunitiesOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<OpportunityFormValues>({
    resolver: zodResolver(opportunityFormSchema),
    defaultValues: {
      betType: 'Ambos equipos marcan',
      minOdds: 1.4,
    },
  });

  async function onSubmit(data: OpportunityFormValues) {
    setIsLoading(true);
    setResult(null);
    try {
      const opportunities = await findBettingOpportunities({
        betType: data.betType,
        minOdds: data.minOdds ? Number(data.minOdds) : undefined,
      });
      setResult(opportunities);
    } catch (error) {
      console.error('La búsqueda de oportunidades falló:', error);
      toast({
        variant: 'destructive',
        title: 'Error en la Búsqueda',
        description: 'No se pudieron encontrar oportunidades. Por favor, inténtalo de nuevo.',
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="grid gap-12 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Buscar Oportunidad</CardTitle>
          <CardDescription>Introduce tus criterios para que la IA busque partidos con alta probabilidad.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="betType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo de Apuesta</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="p.ej., Ambos equipos marcan, Más de 2.5 goles..."
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      La IA buscará partidos del día con &gt;70% de probabilidad para esta apuesta.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="minOdds"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cuota Mínima (Opcional)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.1"
                        placeholder="p.ej., 1.4"
                        {...field}
                      />
                    </FormControl>
                     <FormDescription>
                      Filtra por una cuota mínima para encontrar más valor.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Buscando...
                  </>
                ) : (
                  <>
                    <Search className="mr-2 h-4 w-4" />
                    Buscar Oportunidades
                  </>
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
      
      <div className="space-y-6">
        <Card className="sticky top-24">
          <CardHeader>
             <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Bot className="h-6 w-6 text-primary" />
              </div>
              <div>
                <CardTitle>Resultados de la IA</CardTitle>
                <CardDescription>Las oportunidades de apuesta aparecerán aquí.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading && (
              <div className="flex flex-col items-center justify-center space-y-4 p-8 text-center">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="font-semibold">Analizando partidos del día...</p>
                <p className="text-sm text-muted-foreground">Nuestra IA está buscando las mejores probabilidades.</p>
              </div>
            )}
            {result && !isLoading && (
              result.opportunities.length > 0 ? (
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Se encontraron {result.opportunities.length} {result.opportunities.length === 1 ? 'partido' : 'partidos'} con alta probabilidad para "{form.getValues('betType')}"
                    {form.getValues('minOdds') && ` y cuota >= ${form.getValues('minOdds')}`}.
                  </p>
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Partido</TableHead>
                          <TableHead className="text-center">Cuota</TableHead>
                          <TableHead className="text-right">Probabilidad</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {result.opportunities.map((op, index) => (
                          <TableRow key={index}>
                            <TableCell>
                              <div className="font-medium">{op.teams}</div>
                              <div className="text-xs text-muted-foreground flex items-center gap-2">
                               <span>{op.league}</span>
                               <Badge variant={op.status === 'live' ? 'destructive' : 'secondary'} className="text-[10px] px-1.5 py-0">
                                {op.status === 'live' ? 'En Vivo' : 'Prepartido'}
                               </Badge>
                              </div>
                            </TableCell>
                            <TableCell className="text-center font-mono font-semibold">
                              {op.odds.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="font-bold text-primary">
                                {`${(op.probability * 100).toFixed(0)}%`}
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center space-y-4 p-8 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                    <Trophy className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <p className="font-semibold">No se encontraron oportunidades claras</p>
                  <p className="text-sm text-muted-foreground">La IA no encontró partidos que cumplan tus criterios. Intenta con otra apuesta o ajusta la cuota mínima.</p>
                </div>
              )
            )}
            {!result && !isLoading && (
              <div className="flex flex-col items-center justify-center space-y-4 p-8 text-center">
                 <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                    <Sparkles className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="font-semibold">Listo para buscar</p>
                <p className="text-sm text-muted-foreground">Introduce un tipo de apuesta para empezar.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

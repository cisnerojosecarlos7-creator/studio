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
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { predictBetOutcomes, PredictBetOutcomesOutput } from '@/ai/flows/predict-bet-outcomes';
import { useToast } from '@/hooks/use-toast';
import { Bot, BrainCircuit, Lightbulb, Loader2 } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

const predictionFormSchema = z.object({
  sport: z.string().min(2, { message: 'El deporte debe tener al menos 2 caracteres.' }),
  league: z.string().min(2, { message: 'La liga debe tener al menos 2 caracteres.' }),
  team1: z.string().min(2, { message: 'Se requiere el nombre del equipo 1.' }),
  team2: z.string().min(2, { message: 'Se requiere el nombre del equipo 2.' }),
  historicalData: z.string().optional(),
  teamStatistics: z.string().optional(),
  realTimeInformation: z.string().optional(),
});

type PredictionFormValues = z.infer<typeof predictionFormSchema>;

export function PredictionForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<PredictBetOutcomesOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<PredictionFormValues>({
    resolver: zodResolver(predictionFormSchema),
    defaultValues: {
      sport: '',
      league: '',
      team1: '',
      team2: '',
      historicalData: '',
      teamStatistics: '',
      realTimeInformation: '',
    },
  });

  async function onSubmit(data: PredictionFormValues) {
    setIsLoading(true);
    setResult(null);
    try {
      const prediction = await predictBetOutcomes(data);
      setResult(prediction);
    } catch (error) {
      console.error('La predicción falló:', error);
      toast({
        variant: 'destructive',
        title: 'Error de Predicción',
        description: 'No se pudo generar la predicción. Por favor, inténtalo de nuevo.',
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="grid gap-12 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Detalles del Partido</CardTitle>
          <CardDescription>Introduce la información del partido que quieres predecir.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="sport"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Deporte</FormLabel>
                      <FormControl>
                        <Input placeholder="p.ej., Fútbol" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="league"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Liga</FormLabel>
                      <FormControl>
                        <Input placeholder="p.ej., La Liga" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="team1"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Equipo 1 (Local)</FormLabel>
                      <FormControl>
                        <Input placeholder="p.ej., Real Madrid" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="team2"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Equipo 2 (Visitante)</FormLabel>
                      <FormControl>
                        <Input placeholder="p.ej., FC Barcelona" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="historicalData"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Datos Históricos (Opcional)</FormLabel>
                    <FormControl>
                      <Textarea placeholder="p.ej., Resultados de los últimos 5 partidos..." {...field} />
                    </FormControl>
                    <FormDescription>Cualquier dato relevante de rendimiento pasado.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Analizando...
                  </>
                ) : (
                  'Predecir Resultado'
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
                <CardTitle>Predicción de IA</CardTitle>
                <CardDescription>Los resultados aparecerán aquí después del análisis.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading && (
              <div className="flex flex-col items-center justify-center space-y-4 p-8 text-center">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="font-semibold">La IA está pensando...</p>
                <p className="text-sm text-muted-foreground">Esto puede tardar un momento. Por favor espera.</p>
              </div>
            )}
            {result && !isLoading && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold">Resultado Previsto</h3>
                  <Badge variant="default" className="mt-1 text-base">{result.predictedOutcome}</Badge>
                </div>
                
                <div>
                    <h3 className="text-lg font-semibold mb-2">Nivel de Confianza</h3>
                    <div className="flex items-center gap-4">
                        <Progress value={result.confidenceLevel * 100} className="w-full" />
                        <span className="font-bold text-primary">{`${(result.confidenceLevel * 100).toFixed(0)}%`}</span>
                    </div>
                </div>

                <Separator />
                
                <div>
                    <h3 className="text-lg font-semibold">Apuestas Sugeridas</h3>
                    <div className="flex flex-wrap gap-2 mt-2">
                        {result.suggestedBets.map((bet, index) => (
                            <Badge key={index} variant="secondary" className="text-sm">{bet}</Badge>
                        ))}
                    </div>
                </div>

                <Separator />

                <div>
                    <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                        <Lightbulb className="h-5 w-5 text-yellow-500" />
                        Justificación
                    </h3>
                    <p className="text-sm text-muted-foreground bg-muted/50 p-4 rounded-md border">{result.rationale}</p>
                </div>
              </div>
            )}
            {!result && !isLoading && (
              <div className="flex flex-col items-center justify-center space-y-4 p-8 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                    <BrainCircuit className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="font-semibold">Esperando Datos del Partido</p>
                <p className="text-sm text-muted-foreground">Rellena el formulario para obtener tu predicción de IA.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

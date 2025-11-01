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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { generateBetCombinations, GenerateBetCombinationsOutput } from '@/ai/flows/generate-bet-combinations';
import { Bot, Combine, DollarSign, Loader2, Shield } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

const combinationFormSchema = z.object({
  sportsEvents: z.string().min(10, { message: 'Por favor, describe al menos un evento deportivo.' }),
  betAmount: z.coerce.number().positive({ message: 'El importe de la apuesta debe ser positivo.' }),
  riskLevel: z.enum(['low', 'medium', 'high']),
});

type CombinationFormValues = z.infer<typeof combinationFormSchema>;

export function CombinationForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<GenerateBetCombinationsOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<CombinationFormValues>({
    resolver: zodResolver(combinationFormSchema),
    defaultValues: {
      sportsEvents: '',
      betAmount: 100,
      riskLevel: 'medium',
    },
  });

  async function onSubmit(data: CombinationFormValues) {
    setIsLoading(true);
    setResult(null);
    try {
      const combination = await generateBetCombinations(data);
      setResult(combination);
    } catch (error) {
      console.error('La generación de combinaciones falló:', error);
      toast({
        variant: 'destructive',
        title: 'Error de Generación',
        description: 'No se pudieron generar las combinaciones. Por favor, inténtalo de nuevo.',
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="grid gap-12 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Parámetros de Apuesta</CardTitle>
          <CardDescription>Proporciona eventos y define tu estrategia de apuestas.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="sportsEvents"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Eventos Deportivos</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="p.ej., Man City vs Arsenal, cuota 1.8 para la victoria del Man City.
Lakers vs Celtics, Más de 220.5 puntos a cuota 1.9."
                        rows={6}
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Enumera los eventos que te interesan, incluyendo equipos, cuotas y resultados.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="betAmount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Importe Total de la Apuesta</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="100" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="riskLevel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nivel de Riesgo</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecciona un nivel de riesgo" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="low">Bajo</SelectItem>
                          <SelectItem value="medium">Medio</SelectItem>
                          <SelectItem value="high">Alto</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generando...
                  </>
                ) : (
                  'Generar Combinaciones'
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
                <CardTitle>Apuestas Generadas por IA</CardTitle>
                <CardDescription>Las combinaciones de apuestas optimizadas aparecerán aquí.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading && (
              <div className="flex flex-col items-center justify-center space-y-4 p-8 text-center">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="font-semibold">Buscando las mejores combinaciones...</p>
                <p className="text-sm text-muted-foreground">Nuestra IA está procesando los números por ti.</p>
              </div>
            )}
            {result && !isLoading && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-2">Combinaciones Optimizadas</h3>
                  <div className="text-sm text-muted-foreground bg-muted/50 p-4 rounded-md border whitespace-pre-wrap font-mono">
                    {result.combinations}
                  </div>
                </div>

                <Separator />
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-500/10 shrink-0 mt-1">
                        <DollarSign className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                        <h4 className="font-semibold">Retorno Esperado</h4>
                        <p className="text-xl font-bold text-green-600">{new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(result.expectedReturn)}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-yellow-500/10 shrink-0 mt-1">
                        <Shield className="h-5 w-5 text-yellow-600" />
                    </div>
                    <div>
                        <h4 className="font-semibold">Evaluación de Riesgo</h4>
                        <p className="text-sm text-muted-foreground">{result.riskAssessment}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
            {!result && !isLoading && (
              <div className="flex flex-col items-center justify-center space-y-4 p-8 text-center">
                 <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                    <Combine className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="font-semibold">Esperando Parámetros de Apuesta</p>
                <p className="text-sm text-muted-foreground">Rellena el formulario para obtener tus apuestas generadas por IA.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

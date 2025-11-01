'use client';

import { useState, useEffect } from 'react';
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { generateBetCombinations, GenerateBetCombinationsOutput } from '@/ai/flows/generate-bet-combinations';
import { findBettingOpportunities, FindBettingOpportunitiesOutput } from '@/ai/flows/find-betting-opportunities';
import { predictBetOutcomes } from '@/ai/flows/predict-bet-outcomes';
import { Bot, Combine, DollarSign, Loader2, PlusCircle, Shield, Trash2, Wand2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Checkbox } from '@/components/ui/checkbox';

const combinationFormSchema = z.object({
  betAmount: z.coerce.number().positive({ message: 'El importe de la apuesta debe ser positivo.' }).default(10),
  riskLevel: z.enum(['low', 'medium', 'high']),
});

type CombinationFormValues = z.infer<typeof combinationFormSchema>;

type MatchWithSuggestions = (FindBettingOpportunitiesOutput['opportunities'][0] & {
  suggestions: { market: string; outcome: string; odds: number }[];
});

type BetSelection = {
  match: string;
  market: string;
  outcome: string;
  odds: number;
};

export function CombinationForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingMatches, setIsFetchingMatches] = useState(true);
  const [matches, setMatches] = useState<MatchWithSuggestions[]>([]);
  const [selectedBets, setSelectedBets] = useState<BetSelection[]>([]);
  const [result, setResult] = useState<GenerateBetCombinationsOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<CombinationFormValues>({
    resolver: zodResolver(combinationFormSchema),
    defaultValues: {
      betAmount: 10,
      riskLevel: 'medium',
    },
  });

  const totalOdds = selectedBets.reduce((acc, bet) => acc * bet.odds, 1);
  const betAmount = form.watch('betAmount');
  const potentialReturn = totalOdds * (betAmount || 0);

  useEffect(() => {
    async function fetchMatchesAndSuggestions() {
      setIsFetchingMatches(true);
      try {
        const opportunities = await findBettingOpportunities({ betType: 'Cualquier partido disponible hoy' });
        
        const matchesWithSuggestions = await Promise.all(
          opportunities.opportunities.map(async (match) => {
            const [team1, team2] = match.teams.split(' vs ');
            try {
                const prediction = await predictBetOutcomes({
                    sport: 'Fútbol',
                    league: match.league,
                    team1: team1,
                    team2: team2,
                });
                
                const suggestions = prediction.suggestedBets.map(bet => {
                    const parts = bet.split('@');
                    const outcome = parts[0].trim();
                    const odds = parts.length > 1 ? parseFloat(parts[1]) : 1.5 + Math.random(); // Fallback odds
                    return { market: 'Sugerencia IA', outcome, odds };
                });

                 // Add standard markets
                suggestions.push({ market: 'Resultado Final', outcome: `Gana ${team1}`, odds: 1.8 + Math.random() });
                suggestions.push({ market: 'Resultado Final', outcome: 'Empate', odds: 3.2 + Math.random() });
                suggestions.push({ market: 'Resultado Final', outcome: `Gana ${team2}`, odds: 2.5 + Math.random() });
                suggestions.push({ market: 'Total de Goles', outcome: 'Más de 2.5', odds: 1.9 + Math.random() });
                suggestions.push({ market: 'Total de Goles', outcome: 'Menos de 2.5', odds: 1.7 + Math.random() });


                return { ...match, suggestions: suggestions.slice(0, 5) }; // Limit suggestions
            } catch (e) {
                console.error(`Failed to get prediction for ${match.teams}`, e);
                // Return match with some basic suggestions if prediction fails
                return { ...match, suggestions: [
                    { market: 'Resultado Final', outcome: `Gana ${team1}`, odds: 1.8 + Math.random() },
                    { market: 'Resultado Final', outcome: `Gana ${team2}`, odds: 2.5 + Math.random() },
                    { market: 'Total de Goles', outcome: 'Más de 2.5', odds: 1.9 + Math.random() },
                ] };
            }
          })
        );
        setMatches(matchesWithSuggestions.filter(m => m.suggestions.length > 0));
      } catch (error) {
        console.error('Error fetching matches:', error);
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'No se pudieron cargar los partidos del día.',
        });
      } finally {
        setIsFetchingMatches(false);
      }
    }
    fetchMatchesAndSuggestions();
  }, [toast]);

  const handleBetSelection = (match: string, suggestion: MatchWithSuggestions['suggestions'][0], isSelected: boolean) => {
    const bet: BetSelection = {
      match,
      market: suggestion.market,
      outcome: suggestion.outcome,
      odds: suggestion.odds,
    };
    if (isSelected) {
      setSelectedBets(prev => [...prev, bet]);
    } else {
      setSelectedBets(prev => prev.filter(b => !(b.match === bet.match && b.outcome === bet.outcome)));
    }
  };

  async function onSubmit(data: CombinationFormValues) {
    if (selectedBets.length < 2) {
      toast({
        variant: 'destructive',
        title: 'Selección Incompleta',
        description: 'Por favor, selecciona al menos dos apuestas para generar una combinada.',
      });
      return;
    }
    setIsLoading(true);
    setResult(null);
    try {
      const combination = await generateBetCombinations({
        ...data,
        selections: selectedBets,
      });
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
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle>1. Selecciona Partidos y Apuestas</CardTitle>
            <CardDescription>Elige los partidos y las apuestas que quieres combinar de la lista de hoy. La IA te sugerirá las mejores opciones.</CardDescription>
          </CardHeader>
          <CardContent>
            {isFetchingMatches ? (
              <div className="flex items-center justify-center p-8">
                <Loader2 className="mr-2 h-8 w-8 animate-spin" /> Cargando partidos del día...
              </div>
            ) : (
              <Accordion type="multiple" className="space-y-4">
                {matches.map((match, index) => (
                  <AccordionItem value={`match-${index}`} key={index} className="border rounded-lg px-4">
                    <AccordionTrigger className="text-left hover:no-underline">
                      <div>
                        <p className="font-semibold">{match.teams}</p>
                        <p className="text-sm text-muted-foreground">{match.league}</p>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-2 pt-2">
                        {match.suggestions.map((s, sIndex) => {
                            const isSelected = selectedBets.some(b => b.match === match.teams && b.outcome === s.outcome);
                            return (
                                <div key={sIndex} className="flex items-center justify-between p-2 rounded-md hover:bg-muted/50">
                                    <div className="flex items-center gap-3">
                                        <Checkbox
                                            id={`check-${index}-${sIndex}`}
                                            checked={isSelected}
                                            onCheckedChange={(checked) => handleBetSelection(match.teams, s, !!checked)}
                                        />
                                        <label htmlFor={`check-${index}-${sIndex}`} className="text-sm cursor-pointer">
                                            {s.market === 'Sugerencia IA' && <Wand2 className="inline-block h-4 w-4 mr-2 text-primary" />}
                                            <span className="font-medium">{s.outcome}</span>
                                            <span className="text-muted-foreground ml-2">({s.market})</span>
                                        </label>
                                    </div>
                                    <Badge variant="outline" className="font-mono text-sm">{s.odds.toFixed(2)}</Badge>
                                </div>
                            )
                        })}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            )}
          </CardContent>
        </Card>
      </div>
      
      <div className="space-y-6 lg:col-span-1">
        <Card className="sticky top-24">
          <CardHeader>
            <CardTitle>2. Boleto de Apuesta</CardTitle>
            <CardDescription>Revisa tus selecciones y genera tu combinada.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
              {selectedBets.length > 0 ? (
                <div className="space-y-2">
                    {selectedBets.map((bet, index) => (
                        <div key={index} className="flex justify-between items-center text-sm p-2 bg-muted/30 rounded-md">
                            <div>
                                <p className="font-semibold">{bet.outcome}</p>
                                <p className="text-xs text-muted-foreground">{bet.match}</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="font-mono">{bet.odds.toFixed(2)}</span>
                                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleBetSelection(bet.match, bet, false)}>
                                    <Trash2 className="h-3 w-3 text-destructive" />
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">Selecciona apuestas de la lista de partidos.</p>
              )}
            
            <Separator />
            
             <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="font-bold">
                                    <p className="text-xs text-muted-foreground">Cuota Total</p>
                                    <p className="font-mono text-lg">{totalOdds.toFixed(2)}</p>
                                </div>
                                <div className="font-bold">
                                    <p className="text-xs text-muted-foreground">Ganancia Potencial</p>
                                    <p className="font-mono text-lg text-green-600">{new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(potentialReturn)}</p>
                                </div>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                             <FormField
                              control={form.control}
                              name="betAmount"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Importe</FormLabel>
                                  <FormControl>
                                    <Input type="number" placeholder="10" {...field} />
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
                                  <FormLabel>Riesgo</FormLabel>
                                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                      <SelectTrigger>
                                        <SelectValue />
                                      </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                      <SelectItem value="low">Bajo</SelectItem>
                                      <SelectItem value="medium">Medio</SelectItem>
                                      <SelectItem value="high">Alto</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </FormItem>
                              )}
                            />
                        </div>
                         <Button type="submit" disabled={isLoading || selectedBets.length < 2} className="w-full">
                            {isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Optimizando...</> : <><Wand2 className="mr-2 h-4 w-4" /> Optimizar Combinada IA</>}
                        </Button>
                    </form>
                </Form>
          </CardContent>
        </Card>

         {isLoading && (
              <div className="flex flex-col items-center justify-center space-y-4 p-8 text-center">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                <p className="font-semibold">La IA está optimizando tu combinada...</p>
              </div>
        )}

        {result && !isLoading && (
             <Card>
                <CardHeader>
                    <CardTitle>3. Combinada Final Optimizada</CardTitle>
                    <CardDescription>{result.rationale}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        {result.combinations.map((combo, index) => (
                             <div key={index} className="flex justify-between items-center text-sm p-2 bg-muted/30 rounded-md">
                                <div>
                                    <p className="font-semibold">{combo.outcome}</p>
                                    <p className="text-xs text-muted-foreground">{combo.match}</p>
                                </div>
                                <span className="font-mono">{combo.odds.toFixed(2)}</span>
                            </div>
                        ))}
                    </div>
                    <Separator />
                     <div className="grid grid-cols-2 gap-4 text-center">
                        <div>
                            <p className="text-xs text-muted-foreground">Cuota Final</p>
                            <p className="text-lg font-bold font-mono">{result.totalOdds.toFixed(2)}</p>
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground">Retorno Potencial</p>
                            <p className="text-lg font-bold text-green-600 font-mono">{new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(result.expectedReturn)}</p>
                        </div>
                     </div>
                     <div className="flex items-center gap-3 p-2 bg-yellow-500/10 rounded-md">
                        <Shield className="h-5 w-5 text-yellow-600 shrink-0" />
                        <div>
                            <h4 className="font-semibold text-sm">Evaluación de Riesgo</h4>
                            <p className="text-xs text-muted-foreground">{result.riskAssessment}</p>
                        </div>
                    </div>
                </CardContent>
             </Card>
        )}
      </div>
    </div>
  );
}

'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { predictBetOutcomes, PredictBetOutcomesOutput } from '@/ai/flows/predict-bet-outcomes';
import { findBettingOpportunities, FindBettingOpportunitiesOutput } from '@/ai/flows/find-betting-opportunities';
import { useToast } from '@/hooks/use-toast';
import { Bot, BrainCircuit, Lightbulb, Loader2, Trophy } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

type Match = FindBettingOpportunitiesOutput['opportunities'][0];

export function PredictionForm() {
  const [isFetchingMatches, setIsFetchingMatches] = useState(true);
  const [matches, setMatches] = useState<Match[]>([]);
  const [isPredicting, setIsPredicting] = useState<string | null>(null); // Store ID of match being predicted
  const [predictionResults, setPredictionResults] = useState<Record<string, PredictBetOutcomesOutput | null>>({});
  const { toast } = useToast();

  useEffect(() => {
    async function fetchMatches() {
      setIsFetchingMatches(true);
      try {
        const opportunities = await findBettingOpportunities({ betType: 'Cualquier partido disponible hoy' });
        setMatches(opportunities.opportunities);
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
    fetchMatches();
  }, [toast]);

  async function handleGetPrediction(match: Match) {
    const matchId = match.teams;
    setIsPredicting(matchId);
    setPredictionResults(prev => ({ ...prev, [matchId]: null }));

    try {
      const [team1, team2] = match.teams.split(' vs ');
      const prediction = await predictBetOutcomes({
        sport: 'Fútbol',
        league: match.league,
        team1,
        team2,
      });
      setPredictionResults(prev => ({ ...prev, [matchId]: prediction }));
    } catch (error) {
      console.error('La predicción falló:', error);
      toast({
        variant: 'destructive',
        title: 'Error de Predicción',
        description: 'No se pudo generar la predicción. Por favor, inténtalo de nuevo.',
      });
      setPredictionResults(prev => ({ ...prev, [matchId]: null }));
    } finally {
      setIsPredicting(null);
    }
  }

  return (
    <div className="grid gap-12 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Partidos del Día</CardTitle>
          <CardDescription>Selecciona un partido para obtener una predicción detallada de la IA.</CardDescription>
        </CardHeader>
        <CardContent>
          {isFetchingMatches ? (
            <div className="flex items-center justify-center p-8">
              <Loader2 className="mr-2 h-8 w-8 animate-spin" /> Cargando partidos...
            </div>
          ) : matches.length > 0 ? (
            <Accordion type="single" collapsible className="space-y-4">
              {matches.map((match, index) => {
                 const matchId = match.teams;
                 const result = predictionResults[matchId];
                 const isGettingPrediction = isPredicting === matchId;

                return (
                  <AccordionItem value={`match-${index}`} key={index} className="border rounded-lg">
                    <AccordionTrigger 
                      onClick={() => !result && !isPredicting && handleGetPrediction(match)} 
                      className="text-left hover:no-underline p-4"
                    >
                      <div className="flex-1">
                        <p className="font-semibold">{match.teams}</p>
                        <p className="text-sm text-muted-foreground">{match.league}</p>
                      </div>
                       {isGettingPrediction && <Loader2 className="h-5 w-5 animate-spin mr-2" />}
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="p-4 pt-0">
                         {result && (
                            <PredictionResultDisplay result={result} />
                         )}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                )
              })}
            </Accordion>
          ) : (
            <div className="flex flex-col items-center justify-center space-y-4 p-8 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                <Trophy className="h-8 w-8 text-muted-foreground" />
              </div>
              <p className="font-semibold">No hay partidos disponibles</p>
              <p className="text-sm text-muted-foreground">La IA no encontró partidos para hoy. Vuelve a intentarlo más tarde.</p>
            </div>
          )}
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
                <CardDescription>El resultado de la predicción aparecerá aquí.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {isPredicting && (
              <div className="flex flex-col items-center justify-center space-y-4 p-8 text-center">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="font-semibold">La IA está pensando...</p>
                <p className="text-sm text-muted-foreground">Analizando datos para el partido seleccionado.</p>
              </div>
            )}
            
            {!isPredicting && Object.values(predictionResults).every(r => !r) && (
                 <div className="flex flex-col items-center justify-center space-y-4 p-8 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                        <BrainCircuit className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <p className="font-semibold">Esperando selección</p>
                    <p className="text-sm text-muted-foreground">Elige un partido de la lista para obtener una predicción.</p>
                </div>
            )}
            
            {/* The prediction is now shown inside the accordion */}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


function PredictionResultDisplay({ result }: { result: PredictBetOutcomesOutput }) {
    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-md font-semibold">Resultado Previsto</h3>
                <Badge variant="default" className="mt-1 text-base">{result.predictedOutcome}</Badge>
            </div>
            
            <div>
                <h3 className="text-md font-semibold mb-2">Nivel de Confianza</h3>
                <div className="flex items-center gap-4">
                    <Progress value={result.confidenceLevel * 100} className="w-full" />
                    <span className="font-bold text-primary">{`${(result.confidenceLevel * 100).toFixed(0)}%`}</span>
                </div>
            </div>

            <Separator />
            
            <div>
                <h3 className="text-md font-semibold">Apuestas Sugeridas</h3>
                <div className="flex flex-wrap gap-2 mt-2">
                    {result.suggestedBets.map((bet, index) => (
                        <Badge key={index} variant="secondary" className="text-sm">{bet}</Badge>
                    ))}
                </div>
            </div>

            <Separator />

            <div>
                <h3 className="text-md font-semibold mb-2 flex items-center gap-2">
                    <Lightbulb className="h-5 w-5 text-yellow-500" />
                    Justificación
                </h3>
                <p className="text-sm text-muted-foreground bg-muted/50 p-4 rounded-md border">{result.rationale}</p>
            </div>
        </div>
    );
}
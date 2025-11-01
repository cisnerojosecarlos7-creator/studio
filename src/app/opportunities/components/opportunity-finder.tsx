'use client';

import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { findBettingOpportunities, FindBettingOpportunitiesOutput } from '@/ai/flows/find-betting-opportunities';
import { predictBetOutcomes, PredictBetOutcomesOutput } from '@/ai/flows/predict-bet-outcomes';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { Bot, BrainCircuit, Lightbulb, Loader2, Trophy } from 'lucide-react';

type Match = FindBettingOpportunitiesOutput['opportunities'][0];

export function OpportunityFinder() {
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
    if (isPredicting || predictionResults[matchId]) return; // Don't re-fetch if already loading or exists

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
        title: 'Error de Oportunidad',
        description: 'No se pudieron generar oportunidades para este partido.',
      });
      setPredictionResults(prev => ({ ...prev, [matchId]: null }));
    } finally {
      setIsPredicting(null);
    }
  }

  return (
    <div>
       <Card>
        <CardHeader>
          <CardTitle>Partidos del Día</CardTitle>
          <CardDescription>Selecciona un partido y la IA buscará las mejores oportunidades de apuesta para él.</CardDescription>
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
                      onClick={() => handleGetPrediction(match)} 
                      className="text-left hover:no-underline p-4"
                    >
                      <div className="flex-1">
                        <p className="font-semibold">{match.teams}</p>
                        <p className="text-sm text-muted-foreground">{match.league}</p>
                      </div>
                       {isGettingPrediction && <Loader2 className="h-5 w-5 animate-spin mr-2" />}
                       {result && <span className="text-sm text-primary font-semibold mr-2">Analizado</span>}
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="p-4 pt-0">
                         {isGettingPrediction && (
                            <div className="flex flex-col items-center justify-center space-y-4 p-8 text-center">
                                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                                <p className="font-semibold">La IA está buscando oportunidades...</p>
                             </div>
                         )}
                         {result && (
                            <OpportunityResultDisplay result={result} />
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
    </div>
  );
}


function OpportunityResultDisplay({ result }: { result: PredictBetOutcomesOutput }) {
    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-md font-semibold flex items-center gap-2">
                  <Bot className="h-5 w-5 text-primary" />
                  Mejores Oportunidades Encontradas
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                    La IA ha analizado el partido y sugiere las siguientes apuestas basadas en su alta probabilidad de acierto.
                </p>
            </div>
            
            <Separator />
            
            <div>
                <div className="flex flex-wrap gap-2 mt-2">
                    {result.suggestedBets.map((bet, index) => (
                        <Badge key={index} variant="default" className="text-sm py-1 px-3">{bet}</Badge>
                    ))}
                </div>
            </div>

            <Separator />

             <div>
                <h3 className="text-md font-semibold mb-2">Resultado Más Probable</h3>
                <Badge variant="secondary" className="mt-1 text-base">{result.predictedOutcome}</Badge>
            </div>
            
            <div>
                <h3 className="text-md font-semibold mb-2">Nivel de Confianza General</h3>
                <div className="flex items-center gap-4">
                    <Progress value={result.confidenceLevel * 100} className="w-full" />
                    <span className="font-bold text-primary">{`${(result.confidenceLevel * 100).toFixed(0)}%`}</span>
                </div>
            </div>
        </div>
    );
}

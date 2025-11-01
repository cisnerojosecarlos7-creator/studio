'use server';

/**
 * @fileOverview Finds sports betting opportunities based on user-defined criteria.
 *
 * - findBettingOpportunities - A function that finds matches with high probability for a given bet type.
 * - FindBettingOpportunitiesInput - The input type for the findBettingOpportunities function.
 * - FindBettingOpportunitiesOutput - The return type for the findBettingOpportunities function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// Mock data for today's matches. In a real application, this would come from an API.
const MOCK_TODAYS_MATCHES = [
  { id: 1, league: 'La Liga', teams: 'Real Madrid vs FC Barcelona', status: 'pre-match' },
  { id: 2, league: 'Premier League', teams: 'Liverpool vs Manchester City', status: 'live' },
  { id: 3, league: 'Serie A', teams: 'Juventus vs Inter Milan', status: 'pre-match' },
  { id: 4, league: 'Bundesliga', teams: 'Bayern Munich vs Borussia Dortmund', status: 'pre-match' },
  { id: 5, league: 'Ligue 1', teams: 'PSG vs Olympique de Marseille', status: 'live' },
  { id: 6, league: 'La Liga', teams: 'Atlético Madrid vs Sevilla', status: 'pre-match' },
];

const getTodaysMatches = ai.defineTool(
  {
    name: 'getTodaysMatches',
    description: "Obtiene la lista de partidos de fútbol únicamente para el día de hoy (tanto en vivo como prepartido).",
    inputSchema: z.object({}),
    outputSchema: z.any(),
  },
  async () => {
    // In a real-world scenario, this would call a sports data API for the current day's matches.
    // For this example, we return mock data representing today's games.
    console.log("Tool: getTodaysMatches called. Returning mock data for today.");
    return MOCK_TODAYS_MATCHES;
  }
);


const MatchOpportunitySchema = z.object({
  league: z.string().describe('La liga en la que se juega el partido.'),
  teams: z.string().describe('Los equipos que se enfrentan.'),
  status: z.enum(['live', 'pre-match']).describe('El estado del partido (en vivo o prepartido).'),
  probability: z.number().min(0).max(1).describe('La probabilidad de que la apuesta se cumpla, entre 0 y 1.'),
  odds: z.number().describe('La cuota asociada a la apuesta encontrada.'),
});

const FindBettingOpportunitiesInputSchema = z.object({
  betType: z.string().describe('El tipo de apuesta a buscar. Por ejemplo: "más de 0.5 goles", "ambos equipos marcan", o "Cualquier partido disponible hoy".'),
  minOdds: z.number().optional().describe('La cuota mínima deseada para las oportunidades de apuesta.'),
});
export type FindBettingOpportunitiesInput = z.infer<typeof FindBettingOpportunitiesInputSchema>;

const FindBettingOpportunitiesOutputSchema = z.object({
  opportunities: z.array(MatchOpportunitySchema).describe('Una lista de partidos que cumplen con los criterios de la apuesta.'),
});
export type FindBettingOpportunitiesOutput = z.infer<typeof FindBettingOpportunitiesOutputSchema>;

export async function findBettingOpportunities(
  input: FindBettingOpportunitiesInput
): Promise<FindBettingOpportunitiesOutput> {
  return findBettingOpportunitiesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'findBettingOpportunitiesPrompt',
  input: { schema: FindBettingOpportunitiesInputSchema },
  output: { schema: FindBettingOpportunitiesOutputSchema },
  tools: [getTodaysMatches],
  prompt: `Eres un analista experto en apuestas deportivas en español. Tu tarea es encontrar oportunidades de apuestas para un tipo de apuesta específico, considerando una cuota mínima si se proporciona.

  1.  Primero, utiliza la herramienta 'getTodaysMatches' para obtener la lista de partidos que se juegan exclusivamente hoy. No consideres partidos de días pasados ni futuros.
  2.  Para cada partido de hoy, analiza la probabilidad de que se cumpla el siguiente tipo de apuesta: '{{{betType}}}'. Basa tu análisis en un conocimiento profundo de datos históricos, estadísticas de equipos y noticias recientes, como si hubieras consultado fuentes expertas como SofaScore, 1Football y otros sitios de análisis estadístico. Simula este conocimiento para generar cuotas y probabilidades realistas.
  3.  Si 'betType' es 'Cualquier partido disponible hoy', devuelve todos los partidos del día con una probabilidad genérica alta (ej. 0.8) y una cuota base.
  4.  De lo contrario, devuelve una lista de todos los partidos donde la probabilidad de que se cumpla la apuesta sea SUPERIOR AL 70% (mayor que 0.7).
  5.  {{#if minOdds}}Adicionalmente, de esa lista, filtra y devuelve solo los partidos cuya cuota para la apuesta '{{{betType}}}' sea IGUAL O SUPERIOR a {{{minOdds}}}.{{/if}}
  6.  Si no encuentras ningún partido que cumpla todos los criterios, devuelve una lista vacía en el campo 'opportunities'.
  7.  Asegúrate de incluir la liga, los equipos, el estado del partido, la probabilidad calculada y la cuota simulada para cada oportunidad.
`,
});

const findBettingOpportunitiesFlow = ai.defineFlow(
  {
    name: 'findBettingOpportunitiesFlow',
    inputSchema: FindBettingOpportunitiesInputSchema,
    outputSchema: FindBettingOpportunitiesOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) {
      return { opportunities: [] };
    }
    
    // Simulate some odds for the example, as the tool doesn't provide them.
    // In a real app, the AI would generate this based on its knowledge.
    const opportunitiesWithOdds = output.opportunities.map(op => ({
      ...op,
      odds: op.odds || (1 / op.probability) * 0.9 // Simulate a realistic odd
    }));
    
    // Filter again locally to be certain about minOdds constraint
    if (input.minOdds) {
      return {
        opportunities: opportunitiesWithOdds.filter(op => op.odds >= input.minOdds!)
      }
    }

    return { opportunities: opportunitiesWithOdds };
  }
);

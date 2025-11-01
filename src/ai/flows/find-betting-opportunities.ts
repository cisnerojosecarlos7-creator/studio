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
    description: "Obtiene la lista de partidos de fútbol para el día de hoy (tanto en vivo como prepartido).",
    inputSchema: z.object({}),
    outputSchema: z.any(),
  },
  async () => {
    // In a real-world scenario, this would call a sports data API.
    // For this example, we return mock data.
    console.log("Tool: getTodaysMatches called. Returning mock data.");
    return MOCK_TODAYS_MATCHES;
  }
);


const MatchOpportunitySchema = z.object({
  league: z.string().describe('La liga en la que se juega el partido.'),
  teams: z.string().describe('Los equipos que se enfrentan.'),
  status: z.enum(['live', 'pre-match']).describe('El estado del partido (en vivo o prepartido).'),
  probability: z.number().min(0).max(1).describe('La probabilidad de que la apuesta se cumpla, entre 0 y 1.'),
});

export const FindBettingOpportunitiesInputSchema = z.object({
  betType: z.string().describe('El tipo de apuesta a buscar. Por ejemplo: "más de 0.5 goles", "ambos equipos marcan".'),
});
export type FindBettingOpportunitiesInput = z.infer<typeof FindBettingOpportunitiesInputSchema>;

export const FindBettingOpportunitiesOutputSchema = z.object({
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
  prompt: `Eres un analista experto en apuestas deportivas en español. Tu tarea es encontrar oportunidades de apuestas para un tipo de apuesta específico.

  1. Primero, utiliza la herramienta 'getTodaysMatches' para obtener la lista de partidos de hoy.
  2. Para cada partido, analiza la probabilidad de que se cumpla el siguiente tipo de apuesta: '{{{betType}}}'. Basa tu análisis en datos históricos, estadísticas de equipos y cualquier información relevante que como experto conozcas (puedes simular este conocimiento).
  3. Devuelve una lista de todos los partidos donde la probabilidad de que se cumpla la apuesta sea SUPERIOR AL 70% (es decir, mayor que 0.7).
  4. Si no encuentras ningún partido que cumpla el criterio, devuelve una lista vacía.
  5. Asegúrate de incluir la liga, los equipos, el estado del partido (en vivo o prepartido) y la probabilidad calculada para cada oportunidad.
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
    return output;
  }
);

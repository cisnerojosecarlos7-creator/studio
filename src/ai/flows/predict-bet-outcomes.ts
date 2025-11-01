'use server';

/**
 * @fileOverview Predicts sports event outcomes using AI analysis of historical data,
 * team statistics, and real-time information.
 *
 * - predictBetOutcomes - A function that handles the prediction process.
 * - PredictBetOutcomesInput - The input type for the predictBetOutcomes function.
 * - PredictBetOutcomesOutput - The return type for the predictBetOutcomes function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PredictBetOutcomesInputSchema = z.object({
  sport: z.string().describe('El deporte para el que se predicen los resultados (por ejemplo, fútbol, baloncesto).'),
  league: z.string().describe('La liga o competición (por ejemplo, Premier League, NBA).'),
  team1: z.string().describe('El primer equipo del enfrentamiento.'),
  team2: z.string().describe('El segundo equipo del enfrentamiento.'),
  historicalData: z.string().optional().describe('Datos históricos de los equipos (opcional).'),
  teamStatistics: z.string().optional().describe('Estadísticas de los equipos (opcional).'),
  realTimeInformation: z.string().optional().describe('Información en tiempo real (opcional).'),
});
export type PredictBetOutcomesInput = z.infer<typeof PredictBetOutcomesInputSchema>;

const PredictBetOutcomesOutputSchema = z.object({
  predictedOutcome: z.string().describe('El resultado predicho del evento deportivo.'),
  confidenceLevel: z.number().describe('Un número entre 0 y 1 que indica el nivel de confianza en la predicción.'),
  suggestedBets: z.array(z.string()).describe('Un array de apuestas sugeridas con su cuota, formato "Apuesta @ Cuota". Por ejemplo: "Gana Real Madrid @ 1.85".'),
  rationale: z.string().describe('La justificación detallada de la predicción, incluyendo los factores considerados.'),
});
export type PredictBetOutcomesOutput = z.infer<typeof PredictBetOutcomesOutputSchema>;

export async function predictBetOutcomes(input: PredictBetOutcomesInput): Promise<PredictBetOutcomesOutput> {
  return predictBetOutcomesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'predictBetOutcomesPrompt',
  input: {schema: PredictBetOutcomesInputSchema},
  output: {schema: PredictBetOutcomesOutputSchema},
  prompt: `Eres un asistente de IA especializado en predicciones de resultados deportivos en español. Tu conocimiento se basa en el análisis exhaustivo de datos como si hubieras consultado fuentes expertas como SofaScore, 1Football y otras plataformas de estadísticas deportivas.

  Basándote en la información proporcionada y tu conocimiento experto, predice el resultado del evento deportivo.
  Proporciona un nivel de confianza (de 0 a 1), apuestas sugeridas y una justificación detallada.

  Deporte: {{{sport}}}
  Liga: {{{league}}}
  Equipo 1: {{{team1}}}
  Equipo 2: {{{team2}}}
  Datos Históricos: {{{historicalData}}}
  Estadísticas de Equipo: {{{teamStatistics}}}
  Información en Tiempo Real: {{{realTimeInformation}}}
  
  Considera toda la información disponible para hacer la predicción más precisa posible.
  Las apuestas sugeridas deben ser concretas y accionables. MUY IMPORTANTE: Cada apuesta sugerida debe incluir su cuota simulada en el formato "Descripción de la apuesta @ Cuota", por ejemplo: "Gana ${input.team1} @ 1.85".
  La justificación debe explicar claramente los factores que influyen en la predicción, citando tendencias, estadísticas clave (goles esperados, estado de forma, etc.) y enfrentamientos directos.
  `,
});

const predictBetOutcomesFlow = ai.defineFlow(
  {
    name: 'predictBetOutcomesFlow',
    inputSchema: PredictBetOutcomesInputSchema,
    outputSchema: PredictBetOutcomesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

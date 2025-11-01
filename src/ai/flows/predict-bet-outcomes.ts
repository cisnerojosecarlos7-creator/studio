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
  sport: z.string().describe('The sport to predict outcomes for (e.g., soccer, basketball).'),
  league: z.string().describe('The league or competition (e.g., Premier League, NBA).'),
  team1: z.string().describe('The first team in the matchup.'),
  team2: z.string().describe('The second team in the matchup.'),
  historicalData: z.string().optional().describe('Historical data for the teams (optional).'),
  teamStatistics: z.string().optional().describe('Team statistics (optional).'),
  realTimeInformation: z.string().optional().describe('Real-time information (optional).'),
});
export type PredictBetOutcomesInput = z.infer<typeof PredictBetOutcomesInputSchema>;

const PredictBetOutcomesOutputSchema = z.object({
  predictedOutcome: z.string().describe('The predicted outcome of the sports event.'),
  confidenceLevel: z.number().describe('A number between 0 and 1 indicating the confidence level in the prediction.'),
  suggestedBets: z.array(z.string()).describe('An array of suggested bets based on the prediction.'),
  rationale: z.string().describe('The detailed rationale behind the prediction, including factors considered.'),
});
export type PredictBetOutcomesOutput = z.infer<typeof PredictBetOutcomesOutputSchema>;

export async function predictBetOutcomes(input: PredictBetOutcomesInput): Promise<PredictBetOutcomesOutput> {
  return predictBetOutcomesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'predictBetOutcomesPrompt',
  input: {schema: PredictBetOutcomesInputSchema},
  output: {schema: PredictBetOutcomesOutputSchema},
  prompt: `You are an AI assistant specializing in sports outcome predictions.

  Based on the provided information, predict the outcome of the sports event.
  Provide a confidence level (0 to 1), suggested bets, and a detailed rationale.

  Sport: {{{sport}}}
  League: {{{league}}}
  Team 1: {{{team1}}}
  Team 2: {{{team2}}}
  Historical Data: {{{historicalData}}}
  Team Statistics: {{{teamStatistics}}}
  Real-time Information: {{{realTimeInformation}}}
  
  Consider all available information to make the most accurate prediction possible.
  The suggested bets should be concrete and actionable.
  The rationale should clearly explain the factors influencing the prediction.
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

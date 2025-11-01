'use server';

/**
 * @fileOverview AI-powered bet combination generator.
 *
 * - generateBetCombinations - A function that generates bet combinations.
 * - GenerateBetCombinationsInput - The input type for the generateBetCombinations function.
 * - GenerateBetCombinationsOutput - The return type for the generateBetCombinations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateBetCombinationsInputSchema = z.object({
  sportsEvents: z
    .string()
    .describe(
      'List of sports events with associated details such as teams, odds, and predicted outcomes.'
    ),
  betAmount: z.number().describe('The total amount to be wagered on the bet combinations.'),
  riskLevel: z
    .enum(['low', 'medium', 'high'])
    .describe('The desired risk level for the bet combinations.'),
});
export type GenerateBetCombinationsInput = z.infer<typeof GenerateBetCombinationsInputSchema>;

const GenerateBetCombinationsOutputSchema = z.object({
  combinations: z
    .string()
    .describe('A list of optimized bet combinations based on the input sports events.'),
  expectedReturn: z.number().describe('The expected return for the generated bet combinations.'),
  riskAssessment: z.string().describe('An assessment of the risk associated with the bet combinations.'),
});
export type GenerateBetCombinationsOutput = z.infer<typeof GenerateBetCombinationsOutputSchema>;

export async function generateBetCombinations(
  input: GenerateBetCombinationsInput
): Promise<GenerateBetCombinationsOutput> {
  return generateBetCombinationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateBetCombinationsPrompt',
  input: {schema: GenerateBetCombinationsInputSchema},
  output: {schema: GenerateBetCombinationsOutputSchema},
  prompt: `You are an AI expert in sports betting, skilled at generating optimized bet combinations.

  Based on the provided sports events, bet amount, and desired risk level, generate a list of bet combinations that minimize risk and maximize potential returns.

  Consider factors such as odds, predicted outcomes, and correlations between events.

  Sports Events: {{{sportsEvents}}}
  Bet Amount: {{{betAmount}}}
  Risk Level: {{{riskLevel}}}

  Return a JSON object containing the bet combinations, expected return, and a risk assessment.
  Ensure that the bet combinations align with the specified risk level.
`,
});

const generateBetCombinationsFlow = ai.defineFlow(
  {
    name: 'generateBetCombinationsFlow',
    inputSchema: GenerateBetCombinationsInputSchema,
    outputSchema: GenerateBetCombinationsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

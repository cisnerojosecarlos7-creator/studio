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
      'Lista de eventos deportivos con detalles asociados como equipos, cuotas y resultados previstos.'
    ),
  betAmount: z.number().describe('La cantidad total a apostar en las combinaciones de apuestas.'),
  riskLevel: z
    .enum(['low', 'medium', 'high'])
    .describe('El nivel de riesgo deseado para las combinaciones de apuestas (bajo, medio, alto).'),
});
export type GenerateBetCombinationsInput = z.infer<typeof GenerateBetCombinationsInputSchema>;

const GenerateBetCombinationsOutputSchema = z.object({
  combinations: z
    .string()
    .describe('Una lista de combinaciones de apuestas optimizadas basadas en los eventos deportivos de entrada.'),
  expectedReturn: z.number().describe('El retorno esperado para las combinaciones de apuestas generadas.'),
  riskAssessment: z.string().describe('Una evaluación del riesgo asociado con las combinaciones de apuestas.'),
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
  prompt: `Eres un experto en IA en apuestas deportivas en español, hábil en la generación de combinaciones de apuestas optimizadas.

  Basándote en los eventos deportivos proporcionados, la cantidad de la apuesta y el nivel de riesgo deseado, genera una lista de combinaciones de apuestas que minimicen el riesgo y maximicen los posibles retornos.

  Considera factores como las cuotas, los resultados previstos y las correlaciones entre eventos.

  Eventos Deportivos: {{{sportsEvents}}}
  Cantidad de Apuesta: {{{betAmount}}}
  Nivel de Riesgo: {{{riskLevel}}}

  Devuelve un objeto JSON que contenga las combinaciones de apuestas, el retorno esperado y una evaluación de riesgos.
  Asegúrate de que las combinaciones de apuestas se alineen con el nivel de riesgo especificado.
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

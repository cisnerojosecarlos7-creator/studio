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

const BetSelectionSchema = z.object({
  match: z.string().describe('El partido seleccionado. ej: "Real Madrid vs FC Barcelona".'),
  market: z.string().describe('El mercado de la apuesta. ej: "Resultado del partido".'),
  outcome: z.string().describe('La selección de la apuesta. ej: "Real Madrid".'),
  odds: z.number().describe('La cuota de la selección.'),
});

const GenerateBetCombinationsInputSchema = z.object({
  selections: z.array(BetSelectionSchema).describe('Una lista de las selecciones de apuestas elegidas por el usuario.'),
  betAmount: z.number().describe('La cantidad total a apostar en las combinaciones de apuestas.'),
  riskLevel: z
    .enum(['low', 'medium', 'high'])
    .describe('El nivel de riesgo deseado para las combinaciones de apuestas (bajo, medio, alto).'),
});
export type GenerateBetCombinationsInput = z.infer<typeof GenerateBetCombinationsInputSchema>;

const CombinationSchema = z.object({
  match: z.string(),
  market: z.string(),
  outcome: z.string(),
  odds: z.number(),
});

const GenerateBetCombinationsOutputSchema = z.object({
  combinations: z.array(CombinationSchema).describe('Una lista de selecciones que componen la apuesta combinada final.'),
  totalOdds: z.number().describe('La cuota total de la apuesta combinada.'),
  expectedReturn: z.number().describe('El retorno esperado para la apuesta combinada generada.'),
  riskAssessment: z.string().describe('Una evaluación del riesgo asociado con la apuesta combinada.'),
  rationale: z.string().describe('Una justificación de por qué esta combinación es buena según el riesgo especificado.')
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

  Basándote en las selecciones de apuestas proporcionadas por el usuario, la cantidad de la apuesta y el nivel de riesgo deseado, crea la mejor combinada posible.

  1.  **Analiza las selecciones**: Revisa las selecciones del usuario.
        - Selecciones: {{{json selections}}}
        - Cantidad de Apuesta: {{{betAmount}}}
        - Nivel de Riesgo: {{{riskLevel}}}

  2.  **Crea la Combinada**:
        - Para riesgo 'bajo', prioriza las selecciones con cuotas más bajas y mayor probabilidad implícita. Puedes descartar las de mayor riesgo.
        - Para riesgo 'medio', busca un equilibrio entre cuotas seguras y algunas más arriesgadas para aumentar la cuota total.
        - Para riesgo 'alto', incluye las selecciones con cuotas más altas, incluso si son menos probables, para maximizar el retorno potencial.
        - **Tu tarea es DEVOLVER UNA SELECCIÓN de las apuestas proporcionadas que se ajuste al perfil de riesgo. NO inventes nuevas apuestas.**

  3.  **Calcula los totales**:
        - Calcula la `totalOdds` multiplicando las cuotas de las selecciones finales.
        - Calcula el `expectedReturn` multiplicando `totalOdds` por `betAmount`.

  4.  **Genera la Salida**: Devuelve un objeto JSON con la siguiente estructura:
        - `combinations`: Un array con las selecciones finales que forman la combinada.
        - `totalOdds`: La cuota total calculada.
        - `expectedReturn`: El retorno esperado calculado.
        - `riskAssessment`: Una breve evaluación del riesgo (ej: "Riesgo moderado con buen potencial de retorno").
        - `rationale`: Una justificación de por qué has elegido esa combinación específica en base al nivel de riesgo.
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
    if (!output) {
        throw new Error("No se pudo generar una combinación.");
    }
    // Recalculate totalOdds and expectedReturn to ensure consistency, as LLM might make mistakes.
    const finalTotalOdds = output.combinations.reduce((acc, combo) => acc * combo.odds, 1);
    const finalExpectedReturn = finalTotalOdds * input.betAmount;

    return {
        ...output,
        totalOdds: finalTotalOdds,
        expectedReturn: finalExpectedReturn,
    };
  }
);

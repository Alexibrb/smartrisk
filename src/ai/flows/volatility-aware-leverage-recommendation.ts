'use server';

/**
 * @fileOverview Recomenda ajustes de alavancagem com base na volatilidade recente do ativo e na relação de recompensa.
 *
 * - volatilityAwareLeverageRecommendation - Uma função que recomenda ajustes de alavancagem com base na volatilidade do ativo.
 * - VolatilityAwareLeverageRecommendationInput - O tipo de entrada para a função volatilityAwareLeverageRecommendation.
 * - VolatilityAwareLeverageRecommendationOutput - O tipo de retorno para a função volatilityAwareLeverageRecommendation.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const VolatilityAwareLeverageRecommendationInputSchema = z.object({
  assetClass: z.enum(['Indices', 'Forex', 'Commodities', 'Crypto']).describe('A classe de ativo para calcular o tamanho do lote.'),
  rewardRatio: z.enum(['2x', '3x', '4x']).describe('O múltiplo de recompensa do risco.'),
});
export type VolatilityAwareLeverageRecommendationInput = z.infer<typeof VolatilityAwareLeverageRecommendationInputSchema>;

const VolatilityAwareLeverageRecommendationOutputSchema = z.object({
  leverageRecommendation: z.string().describe('A recomendação de ajuste de alavancagem com base na volatilidade recente do ativo.'),
  volatilityWarning: z.string().describe('Um aviso sobre volatilidade incomum com base na relação de recompensa escolhida.'),
});
export type VolatilityAwareLeverageRecommendationOutput = z.infer<typeof VolatilityAwareLeverageRecommendationOutputSchema>;

export async function volatilityAwareLeverageRecommendation(input: VolatilityAwareLeverageRecommendationInput): Promise<VolatilityAwareLeverageRecommendationOutput> {
  return volatilityAwareLeverageRecommendationFlow(input);
}

const volatilityAnalysisPrompt = ai.definePrompt({
  name: 'volatilityAnalysisPrompt',
  input: {schema: VolatilityAwareLeverageRecommendationInputSchema},
  output: {schema: VolatilityAwareLeverageRecommendationOutputSchema},
  prompt: `Você é um assistente de negociação especialista que analisa a volatilidade de ativos e fornece recomendações de alavancagem.

  Analise os dados de negociação recentes para a seguinte classe de ativo: {{{assetClass}}}
  Dada uma relação de recompensa de: {{{rewardRatio}}}, forneça uma recomendação de alavancagem e um aviso de volatilidade em português.
  A recomendação de alavancagem deve ser uma frase curta.
  O aviso de volatilidade deve ser uma frase curta e deve avisar o usuário se a volatilidade está maior ou menor que a média.
  Se não houver dados de negociação recentes disponíveis, informe que não há dados disponíveis, e a recomendação de alavancagem deve ser neutra.
  `,
});

const volatilityAwareLeverageRecommendationFlow = ai.defineFlow(
  {
    name: 'volatilityAwareLeverageRecommendationFlow',
    inputSchema: VolatilityAwareLeverageRecommendationInputSchema,
    outputSchema: VolatilityAwareLeverageRecommendationOutputSchema,
  },
  async input => {
    const {output} = await volatilityAnalysisPrompt(input);
    return output!;
  }
);

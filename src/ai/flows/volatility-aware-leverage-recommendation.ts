'use server';

/**
 * @fileOverview Recommends leverage adjustments based on recent asset volatility and reward ratio.
 *
 * - volatilityAwareLeverageRecommendation - A function that recommends leverage adjustments based on asset volatility.
 * - VolatilityAwareLeverageRecommendationInput - The input type for the volatilityAwareLeverageRecommendation function.
 * - VolatilityAwareLeverageRecommendationOutput - The return type for the volatilityAwareLeverageRecommendation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const VolatilityAwareLeverageRecommendationInputSchema = z.object({
  assetClass: z.enum(['Indices', 'Forex', 'Commodities', 'Crypto']).describe('The asset class to calculate the lot size.'),
  rewardRatio: z.enum(['2x', '3x', '4x']).describe('The reward multiple of risk.'),
});
export type VolatilityAwareLeverageRecommendationInput = z.infer<typeof VolatilityAwareLeverageRecommendationInputSchema>;

const VolatilityAwareLeverageRecommendationOutputSchema = z.object({
  leverageRecommendation: z.string().describe('The recommended leverage adjustment based on recent asset volatility.'),
  volatilityWarning: z.string().describe('A warning about unusual volatility based on the chosen reward ratio.'),
});
export type VolatilityAwareLeverageRecommendationOutput = z.infer<typeof VolatilityAwareLeverageRecommendationOutputSchema>;

export async function volatilityAwareLeverageRecommendation(input: VolatilityAwareLeverageRecommendationInput): Promise<VolatilityAwareLeverageRecommendationOutput> {
  return volatilityAwareLeverageRecommendationFlow(input);
}

const volatilityAnalysisPrompt = ai.definePrompt({
  name: 'volatilityAnalysisPrompt',
  input: {schema: VolatilityAwareLeverageRecommendationInputSchema},
  output: {schema: VolatilityAwareLeverageRecommendationOutputSchema},
  prompt: `You are an expert trading assistant that analyzes asset volatility and provides leverage recommendations.

  Analyze the recent trading data for the following asset class: {{{assetClass}}}
  Given a reward ratio of: {{{rewardRatio}}}, provide a leverage recommendation and a volatility warning.
  The leverage recommendation should be a short sentence.
  The volatility warning should be a short sentence, and should warn the user if the volatility is higher or lower than average.
  If there is no recent trading data available, state that there is no data available, and the leverage recommendation should be neutral.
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

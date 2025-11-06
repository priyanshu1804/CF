'use server';

/**
 * @fileOverview Predicts user readiness for an upcoming Codeforces contest.
 *
 * - contestReadinessPredictor - Predicts contest readiness.
 * - ContestReadinessPredictorInput - The input type for the contestReadinessPredictor function.
 * - ContestReadinessPredictorOutput - The return type for the contestReadinessPredictor function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ContestReadinessPredictorInputSchema = z.object({
  profileStats: z
    .string()
    .describe(
      'User profile statistics including accuracy, speed, consistency, solved problems and rating history.'
    ),
  contestDetails: z
    .string()
    .describe('Details about the upcoming contest, like difficulty level.'),
});

export type ContestReadinessPredictorInput = z.infer<
  typeof ContestReadinessPredictorInputSchema
>;

const ContestReadinessPredictorOutputSchema = z.object({
  readinessPercentage: z
    .number()
    .describe(
      'The predicted readiness percentage for the upcoming Codeforces contest.'
    ),
  reasons: z
    .string()
    .describe(
      'The reasons for the predicted readiness percentage, including strengths and weaknesses.'
    ),
  suggestions: z
    .string()
    .describe(
      'Suggestions for improving readiness before the upcoming contest.'
    ),
});

export type ContestReadinessPredictorOutput = z.infer<
  typeof ContestReadinessPredictorOutputSchema
>;

export async function contestReadinessPredictor(
  input: ContestReadinessPredictorInput
): Promise<ContestReadinessPredictorOutput> {
  return contestReadinessPredictorFlow(input);
}

const prompt = ai.definePrompt({
  name: 'contestReadinessPredictorPrompt',
  input: {schema: ContestReadinessPredictorInputSchema},
  output: {schema: ContestReadinessPredictorOutputSchema},
  prompt: `You are an AI Codeforces contest readiness predictor.

  Based on the provided user profile statistics and contest details, predict the user's readiness for the upcoming contest.

  Profile Statistics: {{{profileStats}}}
  Contest Details: {{{contestDetails}}}

  Provide a readiness percentage, reasons for the predicted readiness, and suggestions for improvement.
  The readiness percentage should be a number between 0 and 100. The reasons should include the user's strengths and weaknesses based on their profile statistics. The suggestions should provide actionable steps the user can take to improve their readiness before the contest.
  `,
});

const contestReadinessPredictorFlow = ai.defineFlow(
  {
    name: 'contestReadinessPredictorFlow',
    inputSchema: ContestReadinessPredictorInputSchema,
    outputSchema: ContestReadinessPredictorOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

'use server';

/**
 * @fileOverview Analyzes user submissions for signs of plagiarism or excessive repetition.
 *
 * - analyzePlagiarism - A function that handles the analysis.
 * - PlagiarismInsightInput - The input type for the analyzePlagiarism function.
 * - PlagiarismInsightOutput - The return type for the analyzePlagiarism function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const SubmissionSchemaForAnalysis = z.object({
    problem: z.object({
        name: z.string(),
        tags: z.array(z.string()),
    }),
    verdict: z.string().optional(),
});

const PlagiarismInsightInputSchema = z.object({
  handle: z.string().describe("The user's Codeforces handle."),
  submissions: z.array(SubmissionSchemaForAnalysis).describe("A list of the user's recent submissions."),
});
export type PlagiarismInsightInput = z.infer<typeof PlagiarismInsightInputSchema>;


const PlagiarismInsightOutputSchema = z.object({
  insight: z.string().describe('A summary of findings regarding potential plagiarism or unusual submission patterns.'),
  plagiarismScore: z.number().min(0).max(100).describe('A score from 0 (no concerns) to 100 (high concern) based on the analysis.')
});
export type PlagiarismInsightOutput = z.infer<typeof PlagiarismInsightOutputSchema>;

export async function analyzePlagiarism(
  input: PlagiarismInsightInput
): Promise<PlagiarismInsightOutput> {
  return plagiarismInsightFlow(input);
}


const prompt = ai.definePrompt({
  name: 'plagiarismInsightPrompt',
  input: { schema: z.object({
    handle: z.string(),
    submissions: z.string(), // Expect a JSON string here
  }) },
  output: { schema: PlagiarismInsightOutputSchema },
  prompt: `You are an expert Codeforces coach specializing in academic integrity. Analyze the submission patterns of the user '{{{handle}}}' to detect potential plagiarism or unusual behavior.

Here are their recent submissions as a JSON string:
{{{submissions}}}

Look for the following patterns:
1.  **High Repetition on Same Problem Type:** Does the user submit solutions to problems with the same tags (e.g., 'dp', 'graphs') in very quick succession with many failed attempts followed by a sudden 'OK'? This could indicate they are trying out copied solutions.
2.  **Unusually Fast Solves:** A large number of correct ('OK') submissions across various difficult topics in a very short time frame could be suspicious.
3.  **No Failed Attempts:** While not conclusive, a long history of solving problems on the first try ('OK' verdict) without any failed attempts ('WRONG_ANSWER', 'TIME_LIMIT_EXCEEDED', etc.) is unusual for someone who is learning.

Based on your analysis, provide a concise 'insight' summary (2-3 sentences) and a 'plagiarismScore' from 0 (no concerns) to 100 (high concern). Be cautious and use phrases like "patterns suggest" or "could indicate" instead of making definitive accusations.
`,
});

const plagiarismInsightFlow = ai.defineFlow(
  {
    name: 'plagiarismInsightFlow',
    inputSchema: PlagiarismInsightInputSchema,
    outputSchema: PlagiarismInsightOutputSchema,
  },
  async (input) => {
    const promptInput = {
      handle: input.handle,
      submissions: JSON.stringify(input.submissions, null, 2), // Stringify the submissions array
    };
    const { output } = await prompt(promptInput);
    return output!;
  }
);

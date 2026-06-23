'use server';
/**
 * @fileOverview This file implements a Genkit flow for visual environment analysis.
 * It takes an image as input and provides a descriptive interpretation or insights about the scene.
 *
 * - visualEnvironmentAnalysis - The main function to trigger the visual analysis flow.
 * - VisualEnvironmentAnalysisInput - The input type for the visualEnvironmentAnalysis function.
 * - VisualEnvironmentAnalysisOutput - The return type for the visualEnvironmentAnalysis function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const VisualEnvironmentAnalysisInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of the environment, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type VisualEnvironmentAnalysisInput = z.infer<
  typeof VisualEnvironmentAnalysisInputSchema
>;

const VisualEnvironmentAnalysisOutputSchema = z.object({
  interpretation: z
    .string()
    .describe('A descriptive interpretation or insights about the analyzed scene.'),
});
export type VisualEnvironmentAnalysisOutput = z.infer<
  typeof VisualEnvironmentAnalysisOutputSchema
>;

export async function visualEnvironmentAnalysis(
  input: VisualEnvironmentAnalysisInput
): Promise<VisualEnvironmentAnalysisOutput> {
  return visualEnvironmentAnalysisFlow(input);
}

const visualEnvironmentAnalysisPrompt = ai.definePrompt({
  name: 'visualEnvironmentAnalysisPrompt',
  input: {schema: VisualEnvironmentAnalysisInputSchema},
  output: {schema: VisualEnvironmentAnalysisOutputSchema},
  prompt: `Analyze the scene depicted in the provided image and provide a descriptive interpretation or insights.
Describe what you see, any notable objects or activities, and offer any relevant observations or implications.

Image: {{media url=photoDataUri}}`,
});

const visualEnvironmentAnalysisFlow = ai.defineFlow(
  {
    name: 'visualEnvironmentAnalysisFlow',
    inputSchema: VisualEnvironmentAnalysisInputSchema,
    outputSchema: VisualEnvironmentAnalysisOutputSchema,
  },
  async input => {
    const {output} = await visualEnvironmentAnalysisPrompt(input);
    return output!;
  }
);

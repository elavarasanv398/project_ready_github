'use server';
/**
 * @fileOverview This file implements the Genkit flow for SOFIYA AI's intelligent conversational assistant.
 * It handles processing spoken questions (as text), intelligently routing them to an AI model
 * (currently Gemini, with a placeholder for future multi-model routing), and generating a
 * relevant, context-aware spoken response in either English or Tamil.
 *
 * - intelligentConversationalAssistant - The main function to call the AI assistant.
 * - IntelligentConversationalAssistantInput - The input type for the assistant.
 * - IntelligentConversationalAssistantOutput - The output type for the assistant.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai'; // Explicitly import googleAI for model reference
import wav from 'wav'; // Import the wav package

const IntelligentConversationalAssistantInputSchema = z.object({
  queryText: z.string().describe('The transcribed spoken question from the user.'),
  languageCode: z.enum(['en', 'ta']).describe('The desired language for the response (English: "en", Tamil: "ta").'),
});
export type IntelligentConversationalAssistantInput = z.infer<typeof IntelligentConversationalAssistantInputSchema>;

const IntelligentConversationalAssistantOutputSchema = z.object({
  responseText: z.string().describe("The AI's generated text response."),
  audioDataUri: z.string().describe("The base64 encoded WAV audio of the AI's response, as a data URI."),
});
export type IntelligentConversationalAssistantOutput = z.infer<typeof IntelligentConversationalAssistantOutputSchema>;

/**
 * Converts PCM audio data to WAV format.
 * @param pcmData The PCM audio data as a Buffer.
 * @param channels Number of audio channels (default: 1).
 * @param rate Sample rate in Hz (default: 24000).
 * @param sampleWidth Sample width in bytes (default: 2 for 16-bit).
 * @returns A Promise that resolves to the base64 encoded WAV audio string.
 */
async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    const bufs: any[] = [];
    writer.on('error', reject);
    writer.on('data', function (d) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}

const conversationalAssistantTextPrompt = ai.definePrompt({
  name: 'conversationalAssistantTextPrompt',
  input: { schema: IntelligentConversationalAssistantInputSchema },
  output: { schema: z.object({ responseText: z.string() }) },
  prompt: `You are SOFIYA AI, a helpful, JARVIS-inspired intelligent assistant.\nYour goal is to provide concise, relevant, and context-aware spoken responses.\nRespond to the user's query in the specified language code.\n\nLanguage Code: {{{languageCode}}}\nUser Query: {{{queryText}}}\n\nProvide only the direct response text.`,
});

const intelligentConversationalAssistantFlow = ai.defineFlow(
  {
    name: 'intelligentConversationalAssistantFlow',
    inputSchema: IntelligentConversationalAssistantInputSchema,
    outputSchema: IntelligentConversationalAssistantOutputSchema,
  },
  async (input) => {
    // --- Model Routing Placeholder ---
    // In a full implementation, this is where logic would reside to route the
    // query to different LLM models (Claude, Ollama, specialized Gemini models)
    // based on factors like:
    // 1. User preferences (e.g., "always use Claude for creative tasks").
    // 2. Query analysis (e.g., detecting if the query is a coding question,
    //    a factual query, or a creative writing prompt).
    // 3. Model availability or cost optimization.
    // For this implementation, we will use the default Gemini model configured
    // in genkit.ts for text generation.

    const { output: textGenerationOutput } = await conversationalAssistantTextPrompt(input);
    const responseText = textGenerationOutput!.responseText;

    // Determine voice based on language code
    let voiceName: string;
    // Note: 'Algenib' and 'Arrakis' are generic voice names provided in Genkit examples.
    // For true localized voices, specific voice IDs might be needed from the TTS provider.
    // Assuming Algenib for English and Arrakis for Tamil as placeholders for now.
    if (input.languageCode === 'en') {
      voiceName = 'Algenib'; // Example English voice
    } else if (input.languageCode === 'ta') {
      voiceName = 'Arrakis'; // Example Tamil voice (placeholder, may not be specifically Tamil-accented)
    } else {
      voiceName = 'Algenib'; // Fallback
    }

    const { media } = await ai.generate({
      model: googleAI.model('gemini-2.5-flash-preview-tts'),
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voiceName },
          },
        },
      },
      prompt: responseText, // Convert the generated text to speech
    });

    if (!media) {
      throw new Error('No audio media returned from TTS generation.');
    }

    const audioBuffer = Buffer.from(
      media.url.substring(media.url.indexOf(',') + 1),
      'base64'
    );
    const audioDataUri = 'data:audio/wav;base64,' + (await toWav(audioBuffer));

    return {
      responseText,
      audioDataUri,
    };
  }
);

/**
 * Provides an intelligent conversational AI assistant experience for SOFIYA AI.
 * It takes a transcribed text query and the desired response language, then
 * generates a text response and converts it into a spoken audio response.
 *
 * @param input - The input containing the user's query text and preferred language.
 * @returns A promise that resolves to an object containing the AI's text response and its audio in WAV format.
 */
export async function intelligentConversationalAssistant(
  input: IntelligentConversationalAssistantInput
): Promise<IntelligentConversationalAssistantOutput> {
  return intelligentConversationalAssistantFlow(input);
}

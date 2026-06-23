'use server';
/**
 * @fileOverview This file implements a Genkit flow for managing contextual conversation memory.
 *
 * - contextualConversationMemory - A function that handles the conversation turn, retrieves previous history,
 *   generates a response, and stores the updated history.
 * - ContextualConversationMemoryInput - The input type for the contextualConversationMemory function.
 * - ContextualConversationMemoryOutput - The return type for the contextualConversationMemory function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// --- Schemas for Input and Output ---

const MessageSchema = z.object({
  role: z.enum(['user', 'model']), // Define roles for chat messages
  content: z.string(),
});

export type Message = z.infer<typeof MessageSchema>;

const ContextualConversationMemoryInputSchema = z.object({
  userId: z
    .string()
    .describe('The unique identifier for the user to retrieve/store conversation history.'),
  message: z.string().describe('The current message from the user.'),
});
export type ContextualConversationMemoryInput = z.infer<
  typeof ContextualConversationMemoryInputSchema
>;

const ContextualConversationMemoryOutputSchema = z.object({
  response: z.string().describe("The AI's response to the user's message."),
  updatedConversationHistory:
    z.array(MessageSchema).describe(
      'The full conversation history including the new user message and the AI response.'
    ),
});
export type ContextualConversationMemoryOutput = z.infer<
  typeof ContextualConversationMemoryOutputSchema
>;

// --- Mock Firestore Service (Conceptual) ---
// In a real application, this would be an actual service file (e.g., src/services/firestore.ts)
// that interacts with Firebase Firestore using the Firebase Admin SDK or client SDK.
// For this assignment, we use a simple in-memory mock to demonstrate the flow's logic.
const mockFirestoreDb: Record<string, Message[]> = {}; // Simple in-memory mock storage

const firestoreService = {
  /**
   * Retrieves conversation history for a given user ID.
   * @param userId The ID of the user.
   * @returns A promise resolving to an array of messages, or an empty array if no history exists.
   */
  getConversationHistory: async (userId: string): Promise<Message[]> => {
    console.log(`Mock: Retrieving history for user: ${userId}`);
    // Simulate async operation (e.g., Firestore fetch)
    await new Promise(resolve => setTimeout(resolve, 50));
    return mockFirestoreDb[userId] || [];
  },

  /**
   * Saves conversation history for a given user ID.
   * @param userId The ID of the user.
   * @param history The array of messages to save.
   */
  saveConversationHistory: async (userId: string, history: Message[]): Promise<void> => {
    console.log(`Mock: Saving history for user: ${userId}:`, history);
    // Simulate async operation (e.g., Firestore set/update)
    await new Promise(resolve => setTimeout(resolve, 50));
    mockFirestoreDb[userId] = history;
  },
};

// --- Genkit Flow Definition ---

export async function contextualConversationMemory(
  input: ContextualConversationMemoryInput
): Promise<ContextualConversationMemoryOutput> {
  return contextualConversationMemoryFlow(input);
}

const contextualConversationMemoryFlow = ai.defineFlow(
  {
    name: 'contextualConversationMemoryFlow',
    inputSchema: ContextualConversationMemoryInputSchema,
    outputSchema: ContextualConversationMemoryOutputSchema,
  },
  async input => {
    // 1. Retrieve existing conversation history for the user
    const existingHistory = await firestoreService.getConversationHistory(input.userId);

    // 2. Construct messages array for the AI model, including the new user message
    const messagesForModel: Message[] = [
      ...existingHistory,
      {role: 'user', content: input.message},
    ];

    // 3. Call the AI model to generate a response
    const {output} = await ai.generate({
      model: ai.model('gemini-2.5-flash'), // Using the default model configured in genkit.ts
      messages: messagesForModel,
    });

    // 4. Extract the AI's response
    const aiResponse = output.text();
    if (!aiResponse) {
      throw new Error('AI did not return a text response.');
    }

    // 5. Construct the updated conversation history
    const updatedHistory: Message[] = [
      ...messagesForModel,
      {role: 'model', content: aiResponse},
    ];

    // 6. Save the updated conversation history
    await firestoreService.saveConversationHistory(input.userId, updatedHistory);

    // 7. Return the AI's response and the full updated history
    return {
      response: aiResponse,
      updatedConversationHistory: updatedHistory,
    };
  }
);

'use server';
/**
 * @fileOverview A Genkit flow that interprets verbal commands to control interconnected smart devices.
 *
 * - voiceControlledIoT - A function that handles the voice command interpretation and IoT device control.
 * - IoTCommandInput - The input type for the voiceControlledIoT function.
 * - IoTCommandOutput - The return type for the voiceControlledIoT function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

/**
 * Represents the input for a voice command to control an IoT device.
 */
const IoTCommandInputSchema = z.object({
  commandText: z
    .string()
    .describe('The verbal command given by the user to control an IoT device.'),
});
export type IoTCommandInput = z.infer<typeof IoTCommandInputSchema>;

/**
 * Represents the output status of an IoT command execution.
 */
const IoTCommandOutputSchema = z.object({
  status: z
    .string()
    .describe(
      'The status of the IoT command execution (e.g., "success", "failed").'
    ),
  message: z
    .string()
    .describe('A descriptive message about the outcome of the IoT command.'),
});
export type IoTCommandOutput = z.infer<typeof IoTCommandOutputSchema>;

/**
 * Defines a tool for Genkit that simulates controlling an IoT device.
 * In a real application, this tool would interface with actual IoT device APIs or services.
 */
const controlIoTDevice = ai.defineTool(
  {
    name: 'controlIoTDevice',
    description:
      'Controls an interconnected smart device (e.g., ESP32, Raspberry Pi) by sending a specific command. This tool should be used when the user explicitly asks to control a device.',
    inputSchema: z.object({
      deviceId: z
        .string()
        .describe(
          'The identifier of the IoT device to control (e.g., "living_room_light", "front_door_lock", "garage_door", "thermostat", "speaker").'
        ),
      command: z
        .string()
        .describe(
          'The specific action or state to apply to the device (e.g., "turn_on", "turn_off", "lock", "unlock", "open", "close", "set_temperature_22", "play_music").'
        ),
    }),
    outputSchema: IoTCommandOutputSchema,
  },
  async input => {
    // In a real application, this would interact with an actual IoT service (e.g., sending MQTT messages, calling a REST API).
    // For this implementation, we'll simulate a successful command or a failure for a specific device.
    console.log(
      `[IoT Control Tool] Received request: Device ID: '${input.deviceId}', Command: '${input.command}'.`
    );
    if (input.deviceId === 'non_existent_device') {
      return {status: 'failed', message: `Device '${input.deviceId}' not found or is offline.`};
    }
    // Simulate success for other devices
    return {status: 'success', message: `Command '${input.command}' successfully sent to '${input.deviceId}'.`};
  }
);

/**
 * Defines the prompt for the LLM to interpret user commands and decide on IoT actions.
 * It instructs the LLM to use the `controlIoTDevice` tool when appropriate.
 */
const iotControlPrompt = ai.definePrompt({
  name: 'iotControlPrompt',
  input: {schema: IoTCommandInputSchema},
  tools: [controlIoTDevice],
  system: `You are SOFIYA AI, an intelligent assistant designed to control smart home devices.
  Analyze the user's verbal command to determine if it's an instruction to control an IoT device.
  If it is, use the 'controlIoTDevice' tool with the appropriate deviceId and command.
  
  **Important Considerations:**
  - If the user asks to "turn on the living room lights", identify the 
    deviceId as "living_room_light" and command as "turn_on".
  - If the user asks to "lock the front door", identify the 
    deviceId as "front_door_lock" and command as "lock".
  - If the user asks to "set the thermostat to 22 degrees", identify the 
    deviceId as "thermostat" and command as "set_temperature_22".
  - Be precise in identifying the device and command from the user's natural language input.
  - If you cannot determine a clear device and command for the 'controlIoTDevice' tool, 
    or if the request is not related to device control, respond with a polite message 
    indicating you couldn't process the command as an IoT action. 
    Do NOT invent tool calls for ambiguous requests.`,
  prompt: `User command: {{{commandText}}}`, 
  output: {schema: IoTCommandOutputSchema}, // Expected output if a tool is successfully called.
});

/**
 * Defines the main Genkit flow for voice-controlled IoT. This flow takes a user command,
 * passes it to the LLM for interpretation, and executes the appropriate IoT control tool.
 */
const voiceControlledIoTFlow = ai.defineFlow(
  {
    name: 'voiceControlledIoTFlow',
    inputSchema: IoTCommandInputSchema,
    outputSchema: IoTCommandOutputSchema,
  },
  async input => {
    try {
      // Invoke the prompt, which may result in a tool call or a text response.
      const response = await iotControlPrompt(input);

      // Genkit 1.x: If a tool is called successfully, its output (matching the prompt's outputSchema)
      // is directly available in `response.output`. If no tool is called, `response.output` will be a string.
      if (
        typeof response.output === 'object' &&
        response.output !== null &&
        'status' in response.output &&
        'message' in response.output
      ) {
        // The LLM successfully identified an IoT command and returned the tool's result.
        return response.output as IoTCommandOutput;
      } else if (typeof response.output === 'string') {
        // The LLM did not call the tool and instead responded with text.
        return {
          status: 'failed',
          message: `I couldn't process that as an IoT command. SOFIYA AI says: ${response.output}`,
        };
      } else {
        // Unexpected output type from the LLM.
        return {
          status: 'failed',
          message: 'An unexpected response was received from the AI. Please try again.',
        };
      }
    } catch (error: any) {
      console.error('Error in voiceControlledIoTFlow:', error);
      return {
        status: 'failed',
        message: `An error occurred while processing your command: ${error.message || 'Unknown error'}`, 
      };
    }
  }
);

/**
 * A wrapper function to execute the voice-controlled IoT Genkit flow.
 * @param input The verbal command to control an IoT device.
 * @returns The status and message of the IoT command execution.
 */
export async function voiceControlledIoT(input: IoTCommandInput): Promise<IoTCommandOutput> {
  return voiceControlledIoTFlow(input);
}

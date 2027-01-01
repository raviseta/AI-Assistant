// Everything that talks to the on-device model lives in this file.
import {
  generateAsync,
  getAvailabilityAsync,
  LanguageModelError,
  prepareAsync,
  schema,
  type InferSchema,
} from 'expo-ai';

// The shape we ask the model to answer in.
const insightsSchema = schema.object({
  summary: schema.string({ description: 'A short summary in 2 or 3 sentences.' }),
  keyPoints: schema.array(schema.string(), {
    description: 'The most important facts and decisions, one per item.',
    maxItems: 6,
  }),
  actionItems: schema.array(schema.string(), {
    description: 'Tasks or next steps. Include the owner and due date if the notes give them.',
    maxItems: 8,
  }),
});

export type Insights = InferSchema<typeof insightsSchema>;

const INSTRUCTIONS = `You help people understand their notes.
Use only information found in the notes. Do not invent names, dates or tasks.
Write in simple, clear language.
If the notes contain no tasks or next steps, return an empty list of action items.`;

// Checks whether the model can be used right now. This never starts a download.
export function checkModel() {
  return getAvailabilityAsync();
}

// Downloads the system model. Only Android needs this from inside the app.
export function downloadModel(onProgress: (progress: number | null) => void) {
  return prepareAsync({ allowDownload: true, onProgress });
}

export async function generateInsights(notes: string): Promise<Insights> {
  const result = await generateAsync(notes, {
    instructions: INSTRUCTIONS,
    schema: insightsSchema,
  });
  return result.value;
}

export function getUnavailableMessage(reason: string): string {
  switch (reason) {
    case 'unsupported-os':
      return 'This system version is too old for on-device AI. On iPhone and iPad, iOS 26 or later is required.';
    case 'unsupported-device':
      return 'This device does not support the on-device AI model.';
    case 'intelligence-disabled':
      return 'Apple Intelligence is turned off. Turn it on in Settings, then try again.';
    case 'module-unavailable':
      return 'On-device AI is not included in this build. Run the app as a development build, not in Expo Go.';
    default:
      return `On-device AI is not available on this device (${reason}).`;
  }
}

export function getErrorMessage(error: unknown): string {
  if (!(error instanceof LanguageModelError)) {
    return 'Something went wrong. Please try again.';
  }

  switch (error.code) {
    case 'ERR_CONTEXT_WINDOW_EXCEEDED':
      return 'These notes are too long for the on-device model. Try a shorter section.';
    case 'ERR_UNSUPPORTED_LANGUAGE':
      return 'The on-device model does not support the language of these notes.';
    case 'ERR_MODEL_REFUSAL':
      return 'The model declined to process these notes.';
    case 'ERR_MODEL_NOT_READY':
      return 'The model is not ready yet. Wait a few minutes and try again.';
    case 'ERR_APP_BACKGROUND':
      return 'Processing stopped because the app left the screen. Please try again.';
    default:
      return `The model could not process these notes (${error.code}). Please try again.`;
  }
}

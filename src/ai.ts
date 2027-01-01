// Everything that talks to the on-device model lives in this file.
import {
  generateAsync,
  LanguageModelError,
  prepareAsync,
  schema,
  type InferSchema,
} from 'expo-ai';

const MAX_KEY_POINTS = 6;
const MAX_ACTION_ITEMS = 8;

// expo-ai has no default deadline, so a stalled model would never return.
const GENERATION_TIMEOUT_MS = 2 * 60 * 1000;

// The shape we ask the model to answer in. The list limits are only requested here, not
// enforced with maxItems: on Android that would reject the whole answer for one extra item.
const insightsSchema = schema.object({
  summary: schema.string({ description: 'A short summary in 2 or 3 sentences.' }),
  keyPoints: schema.array(schema.string(), {
    description: `The most important facts and decisions, one per item. At most ${MAX_KEY_POINTS} items.`,
  }),
  actionItems: schema.array(schema.string(), {
    description: `Tasks or next steps. Include the owner and due date if the notes give them. At most ${MAX_ACTION_ITEMS} items.`,
  }),
});

export type Insights = InferSchema<typeof insightsSchema>;

const INSTRUCTIONS = `You help people understand their notes.
Use only information found in the notes. Do not invent names, dates or tasks.
Write in simple, clear language.
If the notes contain no tasks or next steps, return an empty list of action items.`;

// Checks whether the model can be used right now. Without allowDownload this never starts a
// download. Unlike getAvailabilityAsync, it can be canceled.
export function checkModel(signal: AbortSignal) {
  return prepareAsync({ signal });
}

// Downloads the system model. Only Android needs this from inside the app.
// Resolves with the model's status afterwards, which may still not be 'available'.
export function downloadModel(
  onProgress: (progress: number | null) => void,
  signal: AbortSignal,
) {
  return prepareAsync({ allowDownload: true, onProgress, signal });
}

export async function generateInsights(notes: string, signal: AbortSignal): Promise<Insights> {
  const result = await generateAsync(notes, {
    instructions: INSTRUCTIONS,
    schema: insightsSchema,
    signal,
    timeoutMs: GENERATION_TIMEOUT_MS,
  });
  const { summary, keyPoints, actionItems } = result.value;
  return {
    summary,
    keyPoints: keyPoints.slice(0, MAX_KEY_POINTS),
    actionItems: actionItems.slice(0, MAX_ACTION_ITEMS),
  };
}

export function getUnavailableMessage(reason: string): string {
  switch (reason) {
    case 'unsupported-os':
      return 'This system version is too old for on-device AI. On iPhone and iPad, iOS 26 or later is required.';
    case 'unsupported-device':
      return 'This device does not support the on-device AI model.';
    case 'intelligence-disabled':
      return 'Apple Intelligence is turned off. Turn it on in Settings, then try again.';
    case 'model-unavailable':
      return 'This device does not provide an on-device AI model, or the model is not set up yet.';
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
    case 'ERR_MODEL_UNAVAILABLE':
      return 'The on-device model is not available on this device.';
    case 'ERR_RATE_LIMITED':
      return 'The on-device model is busy or has reached its usage limit. Wait a while and try again.';
    case 'ERR_TIMEOUT':
      return 'The model took too long to respond. Try again, or try a shorter section.';
    case 'ERR_GENERATION_FAILED':
      return 'The model could not process these notes. If they are long, try a shorter section.';
    case 'ERR_APP_BACKGROUND':
      return 'Processing stopped because the app left the screen. Please try again.';
    default:
      return `The model could not process these notes (${error.code}). Please try again.`;
  }
}

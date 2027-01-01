import { useRef, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  checkModel,
  downloadModel,
  generateInsights,
  getErrorMessage,
  getUnavailableMessage,
  type Insights,
} from './ai';
import { Button } from './components/Button';
import { ResultCard } from './components/ResultCard';
import { SAMPLE_NOTE } from './sampleNote';
import { colors } from './theme';

type Message = { text: string; kind: 'info' | 'error' };

const NOT_READY_TEXT =
  'The on-device model is still getting ready. Please try again in a few minutes.';

export function NotesScreen() {
  const [notes, setNotes] = useState('');
  const [insights, setInsights] = useState<Insights | null>(null);
  const [message, setMessage] = useState<Message | null>(null);
  // Empty when idle. While busy, it holds the text shown next to the spinner.
  const [loadingText, setLoadingText] = useState('');
  // Cancels the task that is running now.
  const controllerRef = useRef<AbortController | null>(null);

  const isLoading = loadingText !== '';

  // Old results no longer match once the notes change, so remove them.
  function updateNotes(text: string) {
    setNotes(text);
    setInsights(null);
    setMessage(null);
  }

  // Shows the spinner while the task runs, and reports its error unless the user canceled it.
  async function runTask(text: string, task: (signal: AbortSignal) => Promise<void>) {
    const controller = new AbortController();
    controllerRef.current = controller;
    setMessage(null);
    setLoadingText(text);
    try {
      await task(controller.signal);
    } catch (error) {
      if (!controller.signal.aborted) {
        setMessage({ text: getErrorMessage(error), kind: 'error' });
      }
    } finally {
      controllerRef.current = null;
      setLoadingText('');
    }
  }

  async function handleGenerate() {
    setInsights(null);

    if (!notes.trim()) {
      setMessage({ text: 'Add some notes first, or load the sample note.', kind: 'error' });
      return;
    }

    await runTask('Generating insights…', async (signal) => {
      const model = await checkModel(signal);

      if (model.status === 'unavailable') {
        setMessage({ text: getUnavailableMessage(model.reason), kind: 'error' });
      } else if (model.status === 'downloadable') {
        askToDownloadModel();
      } else if (model.status !== 'available') {
        setMessage({ text: NOT_READY_TEXT, kind: 'info' });
      } else {
        setInsights(await generateInsights(notes, signal));
      }
    });
  }

  function askToDownloadModel() {
    Alert.alert(
      'Download AI model?',
      'Your device needs to download its on-device model once. This may use a lot of data, so Wi-Fi is recommended.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Download', onPress: handleDownload },
      ],
    );
  }

  async function handleDownload() {
    await runTask('Downloading model…', async (signal) => {
      const model = await downloadModel((progress) => {
        if (progress !== null) {
          setLoadingText(`Downloading model… ${Math.round(progress * 100)}%`);
        }
      }, signal);

      if (model.status === 'available') {
        setMessage({
          text: 'Model download finished. Tap Generate Insights again.',
          kind: 'info',
        });
      } else if (model.status === 'unavailable') {
        setMessage({ text: getUnavailableMessage(model.reason), kind: 'error' });
      } else {
        setMessage({ text: NOT_READY_TEXT, kind: 'info' });
      }
    });
  }

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets
      >
        <View style={styles.titleBlock}>
          <Text accessibilityRole="header" style={styles.title}>
            Smart Notes
          </Text>
          <Text style={styles.subtitle}>Turn your notes into clear insights.</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Your notes</Text>
          <TextInput
            accessibilityLabel="Your notes"
            style={styles.input}
            value={notes}
            onChangeText={updateNotes}
            editable={!isLoading}
            multiline
            textAlignVertical="top"
            placeholder="Type or paste meeting notes, project plans or anything you want summarized…"
            placeholderTextColor={colors.mutedText}
          />
          <View style={styles.inputActions}>
            <Button
              label="Load Sample"
              icon="document-text-outline"
              onPress={() => updateNotes(SAMPLE_NOTE)}
              disabled={isLoading}
            />
            <Button
              label="Clear"
              icon="trash-outline"
              onPress={() => updateNotes('')}
              disabled={isLoading || notes === ''}
            />
          </View>
        </View>

        <Button
          label="Generate Insights"
          icon="sparkles-outline"
          variant="primary"
          onPress={handleGenerate}
          disabled={isLoading}
        />

        {isLoading && (
          <View style={styles.loading}>
            <ActivityIndicator color={colors.accent} />
            <Text style={styles.subtitle}>{loadingText}</Text>
            <Button
              label="Cancel"
              icon="close-outline"
              onPress={() => controllerRef.current?.abort()}
            />
          </View>
        )}

        {message && (
          <Text
            accessibilityLiveRegion="polite"
            style={[styles.message, message.kind === 'error' ? styles.error : styles.info]}
          >
            {message.text}
          </Text>
        )}

        {insights && (
          <>
            <ResultCard title="Summary" icon="reader-outline" items={[insights.summary]} />
            <ResultCard
              title="Key Points"
              icon="list-outline"
              items={insights.keyPoints}
              showBullets
              emptyText="No key points found."
            />
            <ResultCard
              title="Action Items"
              icon="checkbox-outline"
              items={insights.actionItems}
              showBullets
              emptyText="No action items found in these notes."
            />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  // maxWidth keeps lines readable on tablets.
  content: { width: '100%', maxWidth: 640, alignSelf: 'center', padding: 20, gap: 16 },
  titleBlock: { gap: 4 },
  title: { fontSize: 30, fontWeight: '700', color: colors.text },
  subtitle: { fontSize: 16, color: colors.mutedText },
  card: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  label: { fontSize: 14, fontWeight: '600', color: colors.text },
  input: { height: 200, fontSize: 16, lineHeight: 22, color: colors.text },
  inputActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  loading: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 8 },
  message: {
    padding: 12,
    borderRadius: 12,
    fontSize: 15,
    lineHeight: 21,
  },
  error: { color: colors.error, backgroundColor: colors.errorBackground },
  info: { color: colors.text, backgroundColor: colors.infoBackground },
});

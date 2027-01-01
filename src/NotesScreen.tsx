import Ionicons from '@expo/vector-icons/Ionicons';
import { useRef, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  checkModel,
  downloadModel,
  generateInsights,
  getErrorMessage,
  getUnavailableMessage,
  type Insights,
} from './ai';
import { Button } from './components/Button';
import { MessageBanner, type Message } from './components/MessageBanner';
import { NotesCard } from './components/NotesCard';
import { ResultCard } from './components/ResultCard';
import { SAMPLE_NOTE } from './sampleNote';
import { colors } from './theme';

const NOT_READY_TEXT =
  'The on-device model is still getting ready. Please try again in a few minutes.';

export function NotesScreen() {
  const insets = useSafeAreaInsets();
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
    <SafeAreaView edges={['top']} style={styles.screen}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets
      >
        <View style={styles.band}>
          <View style={styles.bandOverscroll} />
          <View style={styles.column}>
            <Text accessibilityRole="header" style={styles.title}>
              Smart Notes
            </Text>
            <Text style={styles.tagline}>Turn your notes into clear insights.</Text>
          </View>
        </View>

        <View style={[styles.column, styles.content]}>
          <NotesCard
            notes={notes}
            onChangeNotes={updateNotes}
            onLoadSample={() => updateNotes(SAMPLE_NOTE)}
            disabled={isLoading}
          />

          <Button
            label="Generate Insights"
            icon="sparkles"
            variant="primary"
            onPress={handleGenerate}
            disabled={isLoading}
          />

          {isLoading && (
            <View style={styles.loading}>
              <ActivityIndicator color={colors.accent} />
              <Text style={styles.loadingText}>{loadingText}</Text>
              <Button
                label="Cancel"
                icon="close"
                variant="quiet"
                onPress={() => controllerRef.current?.abort()}
              />
            </View>
          )}

          {message && <MessageBanner {...message} />}

          {!isLoading && !message && !insights && (
            <View style={styles.privacy}>
              <Ionicons
                accessible={false}
                name="lock-closed-outline"
                size={16}
                color={colors.mutedText}
              />
              <Text style={styles.privacyText}>Your notes are processed on this device.</Text>
            </View>
          )}

          {insights && (
            <>
              <ResultCard
                title="Summary"
                icon="reader-outline"
                tone="highlight"
                items={[insights.summary]}
              />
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
                tone="success"
                items={insights.actionItems}
                showBullets
                emptyText="No action items found in these notes."
              />
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// How far the notes card overlaps the blue band.
const OVERLAP = 40;

const styles = StyleSheet.create({
  // The blue background shows behind the status bar.
  screen: { flex: 1, backgroundColor: colors.accent },
  scroll: { backgroundColor: colors.background },
  band: { backgroundColor: colors.accent, paddingTop: 16, paddingBottom: OVERLAP + 24 },
  // Keeps the area above the band blue when the list is pulled down.
  bandOverscroll: {
    position: 'absolute',
    top: -1000,
    left: 0,
    right: 0,
    height: 1000,
    backgroundColor: colors.accent,
  },
  // maxWidth keeps lines readable on tablets.
  column: { width: '100%', maxWidth: 640, alignSelf: 'center', paddingHorizontal: 16 },
  content: { marginTop: -OVERLAP, gap: 16 },
  title: { fontSize: 34, fontWeight: '800', letterSpacing: -0.5, color: colors.onAccent },
  tagline: { marginTop: 4, fontSize: 17, color: colors.onAccentMuted },
  loading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingLeft: 16,
    paddingRight: 4,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: colors.infoBackground,
  },
  loadingText: { flex: 1, fontSize: 16, color: colors.text, fontVariant: ['tabular-nums'] },
  privacy: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  privacyText: { flexShrink: 1, fontSize: 14, color: colors.mutedText },
});

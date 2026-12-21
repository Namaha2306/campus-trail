// AI use: drafted with Claude (Anthropic). See README "Use of Generative AI".

import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, sizes } from '../data/theme';
import PrimaryButton from './PrimaryButton';

/**
 * The three "moods" every data screen can be in, the same idea as
 * LoadingMessage / ErrorMessage / EmptyState in my A2 app (rubric 1.7, 3.3).
 * Each one fills the screen with a clear icon, message and next step.
 */

/**
 * Spinner shown while data loads.
 *
 * @param {{ message?: string }} props
 * @returns {JSX.Element}
 */
export function LoadingState({ message = 'Loading…' }) {
  return (
    <View style={styles.centre} accessibilityLiveRegion="polite">
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={[fonts.muted, styles.gap]}>{message}</Text>
    </View>
  );
}

/**
 * Friendly error with a Try again button.
 *
 * @param {{ message: string, onRetry?: Function }} props
 * @returns {JSX.Element}
 */
export function ErrorState({ message, onRetry }) {
  return (
    <View style={styles.centre} accessibilityRole="alert">
      <Ionicons name="alert-circle-outline" size={48} color={colors.danger} />
      <Text style={[fonts.heading, styles.gap]}>Something went wrong</Text>
      <Text style={[fonts.body, styles.message]}>{message}</Text>
      {onRetry && <PrimaryButton label="Try again" icon="refresh" onPress={onRetry} style={styles.gap} />}
    </View>
  );
}

/**
 * Shown when there is nothing to list yet, with a hint about what to do.
 *
 * @param {{ icon: string, title: string, message: string, actionLabel?: string, onAction?: Function }} props
 * @returns {JSX.Element}
 */
export function EmptyState({ icon, title, message, actionLabel, onAction }) {
  return (
    <View style={styles.centre}>
      <Ionicons name={icon} size={48} color={colors.primary} />
      <Text style={[fonts.heading, styles.gap]}>{title}</Text>
      <Text style={[fonts.body, styles.message]}>{message}</Text>
      {actionLabel && onAction && <PrimaryButton label={actionLabel} onPress={onAction} style={styles.gap} />}
    </View>
  );
}

const styles = StyleSheet.create({
  centre: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: sizes.padding * 2,
    backgroundColor: colors.background,
  },
  gap: { marginTop: 12 },
  message: { textAlign: 'center', marginTop: 6, color: colors.textMuted },
});

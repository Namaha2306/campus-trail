// AI use: drafted with Claude (Anthropic). See README "Use of Generative AI".

import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../data/theme';

/**
 * "2 of 5 stops" with a bar that fills up as the user checks in.
 *
 * @param {{ done: number, total: number }} props
 * @returns {JSX.Element}
 */
export default function ProgressBar({ done, total }) {
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);

  return (
    <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: total, now: done }}>
      <Text style={fonts.muted}>
        {done} of {total} stops checked in
      </Text>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${percent}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 8, borderRadius: 4, backgroundColor: colors.primaryLight, marginTop: 6, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4, backgroundColor: colors.success },
});

// AI use: drafted with Claude (Anthropic). See README "Use of Generative AI".

import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, sizes } from '../data/theme';

/**
 * Shows a slide made in my A2 app. It's the React Native version of A2's
 * SlideBody: the same presentMD rules (**bold**, _italic_, "- " lists,
 * blank line = new paragraph), but drawn with <Text> and <View> instead of
 * <p>, <ul> and <strong>.
 */

/** Matches **bold** or _italic_ runs, keeping the markers so we can tell them apart. */
const INLINE_PATTERN = /(\*\*[^*]+\*\*|_[^_]+_)/g;

/**
 * Turn one line into nested <Text> pieces for bold and italic.
 *
 * @param {string} line
 * @returns {Array<string|JSX.Element>}
 */
function renderInline(line) {
  return line.split(INLINE_PATTERN).map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <Text key={index} style={styles.bold}>{part.slice(2, -2)}</Text>;
    }
    if (part.startsWith('_') && part.endsWith('_')) {
      return <Text key={index} style={styles.italic}>{part.slice(1, -1)}</Text>;
    }
    return part;
  });
}

/**
 * @param {{ slide: { title: string, type?: string, body?: string, question?: string, options?: string } }} props
 * @returns {JSX.Element}
 */
export default function SlideContent({ slide }) {
  const isPoll = slide.type === 'Poll';
  const blocks = (slide.body ?? '').split(/\n\s*\n/).filter((block) => block.trim());
  const options = (slide.options ?? '').split('\n').filter((option) => option.trim());

  return (
    <View style={styles.card}>
      <Text style={fonts.title}>{slide.title}</Text>

      {isPoll ? (
        <View style={styles.block}>
          <Text style={fonts.heading}>{slide.question}</Text>
          {options.map((option, index) => (
            <Text key={index} style={[fonts.body, styles.listItem]}>
              {'•'} {option}
            </Text>
          ))}
          <Text style={[fonts.muted, styles.block]}>Think about your answer as you look around this spot.</Text>
        </View>
      ) : (
        blocks.map((block, blockIndex) => {
          const lines = block.split('\n').filter((line) => line.trim());
          const isList = lines.every((line) => line.trim().startsWith('- '));
          return isList ? (
            <View key={blockIndex} style={styles.block}>
              {lines.map((line, lineIndex) => (
                <Text key={lineIndex} style={[fonts.body, styles.listItem]}>
                  {'•'} {renderInline(line.trim().slice(2))}
                </Text>
              ))}
            </View>
          ) : (
            <Text key={blockIndex} style={[fonts.body, styles.block]}>
              {renderInline(lines.join(' '))}
            </Text>
          );
        })
      )}

      {!isPoll && blocks.length === 0 && <Text style={[fonts.muted, styles.block]}>This slide has no text.</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: sizes.radius,
    padding: sizes.padding,
    borderWidth: 1,
    borderColor: colors.border,
  },
  block: { marginTop: 10 },
  listItem: { marginTop: 4, paddingLeft: 4 },
  bold: { fontWeight: '700' },
  italic: { fontStyle: 'italic' },
});

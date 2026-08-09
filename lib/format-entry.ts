import type { VocabEntry } from "./schema";

/**
 * Serialize a vocabulary entry to Markdown for teachers to copy.
 */
export function formatEntryAsMarkdown(entry: VocabEntry): string {
  const lines: string[] = [
    `## ${entry.headword}`,
    `* **Looked up:** ${entry.inputWord}`,
    `* **Part of speech:** ${entry.partOfSpeech}`,
    `* **Pronunciation tip:** ${entry.pronunciationTip}`,
    `* **Definition:** ${entry.simpleDefinition}`,
    `* **Vietnamese:** ${entry.vietnameseTranslation}`,
    `---`,
    `### Gap-fill examples`,
  ];

  entry.examples.forEach((example, index) => {
    lines.push(
      `#### Example ${index + 1}: ${example.context}`,
      `* **With blank:** ${example.sentenceWithBlank}`,
      `* **Answer:** ${example.answer}`,
      `* **Full sentence:** ${example.fullSentence}`,
      `* **Vietnamese:** ${example.vietnameseSentence}`,
    );
  });

  return lines.join("\n");
}

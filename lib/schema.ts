import { z } from "zod";

export const gapFillExampleSchema = z.object({
  context: z
    .string()
    .describe(
      "Short setting label for the example, e.g. 'At school' or 'Talking with a friend'",
    ),
  sentenceWithBlank: z
    .string()
    .describe(
      "One clear English sentence that CONTAINS the headword (or a natural form of it) in plain text, plus exactly one blank written as _____. The blank is a DIFFERENT common word in the sentence — never the headword or any form of it.",
    ),
  answer: z
    .string()
    .describe(
      "The word that fills the blank. Must NOT be the headword, input word, or any inflection of them. Prefer a simple grade-level collocate, function word, or content word from the sentence context.",
    ),
  acceptedAnswers: z
    .array(z.string())
    .min(1)
    .max(6)
    .describe(
      "All acceptable fills for the blank, including the main answer. Never include the headword or its forms. Include close valid forms of the blanked word only.",
    ),
  fullSentence: z
    .string()
    .describe(
      "The complete English sentence with the blank filled correctly. Must still show the headword (or a natural form) in the sentence.",
    ),
  vietnameseSentence: z
    .string()
    .describe(
      "A short, natural Vietnamese translation of the full example sentence for L1 support.",
    ),
});

export const vocabEntrySchema = z.object({
  inputWord: z
    .string()
    .describe("The word or short phrase the user looked up, as they typed it"),
  headword: z
    .string()
    .describe(
      "Normalized English headword or short phrase to learn (lemma form preferred)",
    ),
  partOfSpeech: z
    .string()
    .describe(
      "Simple part of speech label for students, e.g. noun, verb, adjective, adverb, phrase",
    ),
  simpleDefinition: z
    .string()
    .describe(
      "Very short grade 6–7 English definition (1–2 simple sentences max). No walls of text.",
    ),
  vietnameseTranslation: z
    .string()
    .describe(
      "Natural school-level Vietnamese translation/gloss of the headword",
    ),
  pronunciationTip: z
    .string()
    .describe(
      "Simple pronunciation help for learners (sound hint or easy respelling). Avoid heavy academic IPA unless very short and clear.",
    ),
  examples: z
    .array(gapFillExampleSchema)
    .min(2)
    .max(3)
    .describe(
      "2–3 age-appropriate example sentences that USE the target headword in the sentence, but blank a DIFFERENT word for the student to type",
    ),
});

export type GapFillExample = z.infer<typeof gapFillExampleSchema>;
export type VocabEntry = z.infer<typeof vocabEntrySchema>;

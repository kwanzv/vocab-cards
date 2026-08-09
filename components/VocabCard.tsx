import { formatEntryAsMarkdown } from "@/lib/format-entry";
import type { VocabEntry } from "@/lib/schema";
import { CopyButton } from "./CopyButton";
import { GapFillExercise } from "./GapFillExercise";

type VocabCardProps = {
  entry: VocabEntry;
};

export function VocabCard({ entry }: VocabCardProps) {
  const markdown = formatEntryAsMarkdown(entry);

  return (
    <article className="w-full overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-100 bg-gradient-to-br from-sky-50 via-white to-emerald-50/40 px-5 py-5 sm:px-6">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-sky-800/70">
            Vocabulary card
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <h2 className="text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
              {entry.headword}
            </h2>
            <span className="rounded-full bg-sky-100 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-sky-900">
              {entry.partOfSpeech}
            </span>
          </div>
          <p className="mt-2 text-sm text-stone-600">
            <span className="font-medium text-stone-500">Sounds like: </span>
            {entry.pronunciationTip}
          </p>
        </div>
        <CopyButton
          text={markdown}
          label="Copy full card"
          className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 shadow-sm hover:bg-stone-50"
        />
      </header>

      <div className="space-y-5 px-5 py-5 sm:px-6">
        <section className="rounded-xl border border-stone-200 bg-stone-50/80 px-4 py-4">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-stone-500">
            Simple definition
          </h3>
          <p className="mt-1.5 text-lg leading-relaxed text-stone-900">
            {entry.simpleDefinition}
          </p>
        </section>

        <section className="rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-4">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-emerald-800/80">
            Vietnamese · Tiếng Việt
          </h3>
          <p className="mt-1.5 text-xl font-semibold text-emerald-950">
            {entry.vietnameseTranslation}
          </p>
        </section>

        <section>
          <div className="mb-3">
            <h3 className="text-base font-semibold text-stone-900">
              Practice: fill in the blank
            </h3>
            <p className="mt-1 text-sm text-stone-500">
              The new word stays in the sentence. Type the other missing word,
              then press Check.
            </p>
          </div>
          <div className="space-y-3">
            {entry.examples.map((example, index) => (
              <GapFillExercise
                key={`${example.context}-${example.sentenceWithBlank}-${index}`}
                index={index + 1}
                example={example}
              />
            ))}
          </div>
        </section>
      </div>

      <footer className="border-t border-stone-100 bg-stone-50 px-5 py-3 text-xs text-stone-500 sm:px-6">
        AI-generated for grade 6–7 practice. Teachers should spot-check
        Vietnamese translations and example sentences before class use.
      </footer>
    </article>
  );
}

"use client";

import { useId, useState } from "react";

import { isAnswerCorrect } from "@/lib/normalize-answer";
import type { GapFillExample } from "@/lib/schema";

type GapFillExerciseProps = {
  index: number;
  example: GapFillExample;
};

type CheckState = "idle" | "correct" | "incorrect";

export function GapFillExercise({ index, example }: GapFillExerciseProps) {
  const inputId = useId();
  const [value, setValue] = useState("");
  const [status, setStatus] = useState<CheckState>("idle");
  const [attempts, setAttempts] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const showAnswer = revealed || status === "correct";

  function handleCheck() {
    if (!value.trim()) return;

    const correct = isAnswerCorrect(
      value,
      example.answer,
      example.acceptedAnswers,
    );

    setAttempts((count) => count + 1);
    setStatus(correct ? "correct" : "incorrect");
    if (correct) {
      setRevealed(false);
    }
  }

  function handleReveal() {
    setRevealed(true);
    setStatus("idle");
  }

  function handleRetry() {
    setValue("");
    setStatus("idle");
  }

  return (
    <section
      className={`rounded-xl border px-4 py-4 sm:px-5 ${
        status === "correct"
          ? "border-emerald-200 bg-emerald-50/70"
          : status === "incorrect"
            ? "border-amber-200 bg-amber-50/50"
            : "border-stone-200 bg-stone-50"
      }`}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
          Example {index}
        </p>
        <p className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-stone-600 ring-1 ring-stone-200">
          {example.context}
        </p>
      </div>

      <p className="text-lg font-medium leading-relaxed text-stone-900">
        {renderSentenceWithBlank(example.sentenceWithBlank)}
      </p>

      {!showAnswer && (
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="min-w-0 flex-1">
            <label
              htmlFor={inputId}
              className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-stone-500"
            >
              Type the missing word
            </label>
            <input
              id={inputId}
              type="text"
              value={value}
              onChange={(event) => {
                setValue(event.target.value);
                if (status !== "idle") setStatus("idle");
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  handleCheck();
                }
              }}
              autoComplete="off"
              spellCheck={false}
              className="min-h-12 w-full rounded-xl border border-stone-300 bg-white px-4 text-base text-stone-900 shadow-sm placeholder:text-stone-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
              placeholder="Your answer"
            />
          </div>
          <button
            type="button"
            onClick={handleCheck}
            disabled={!value.trim()}
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-sky-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Check
          </button>
        </div>
      )}

      <div className="mt-3" aria-live="polite">
        {status === "correct" && (
          <div className="space-y-2">
            <p className="text-sm font-semibold text-emerald-700">
              Correct — nice work!
            </p>
            <p className="text-base text-stone-800">{example.fullSentence}</p>
            <p className="text-sm text-stone-600">{example.vietnameseSentence}</p>
          </div>
        )}

        {status === "incorrect" && !revealed && (
          <div className="space-y-3">
            <p className="text-sm font-semibold text-amber-800">
              Not quite. Try again!
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleRetry}
                className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-50"
              >
                Clear and retry
              </button>
              {attempts >= 1 && (
                <button
                  type="button"
                  onClick={handleReveal}
                  className="rounded-lg border border-amber-300 bg-amber-100 px-3 py-2 text-sm font-semibold text-amber-900 hover:bg-amber-200"
                >
                  Show answer
                </button>
              )}
            </div>
          </div>
        )}

        {revealed && status !== "correct" && (
          <div className="space-y-2">
            <p className="text-sm font-semibold text-stone-700">
              Answer: <span className="text-sky-800">{example.answer}</span>
            </p>
            <p className="text-base text-stone-800">{example.fullSentence}</p>
            <p className="text-sm text-stone-600">{example.vietnameseSentence}</p>
          </div>
        )}
      </div>
    </section>
  );
}

function renderSentenceWithBlank(sentence: string) {
  const parts = sentence.split("_____");
  if (parts.length === 1) {
    return sentence;
  }

  return parts.map((part, index) => (
    <span key={`${part}-${index}`}>
      {part}
      {index < parts.length - 1 && (
        <span className="mx-1 inline-block min-w-16 border-b-2 border-sky-500 px-2 text-center font-semibold text-sky-700">
          ?
        </span>
      )}
    </span>
  ));
}

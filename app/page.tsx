"use client";

import { useCallback, useState } from "react";

import { SearchBar } from "@/components/SearchBar";
import { VocabCard } from "@/components/VocabCard";
import type { VocabEntry } from "@/lib/schema";

const EXAMPLE_QUERIES = [
  "curious",
  "protect",
  "journey",
  "brave",
  "discover",
  "polite",
] as const;

export default function Home() {
  const [query, setQuery] = useState("");
  const [entry, setEntry] = useState<VocabEntry | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const lookup = useCallback(async (word: string) => {
    const trimmed = word.trim();
    if (!trimmed) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ word: trimmed }),
      });

      const data: unknown = await response.json();

      if (!response.ok) {
        const message =
          typeof data === "object" &&
          data !== null &&
          "error" in data &&
          typeof (data as { error: unknown }).error === "string"
            ? (data as { error: string }).error
            : "Lookup failed.";
        throw new Error(message);
      }

      setEntry(data as VocabEntry);
    } catch (err) {
      setEntry(null);
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  function handleExampleClick(word: string) {
    setQuery(word);
    void lookup(word);
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 py-10 sm:px-6 sm:py-14">
      <header className="mb-8 text-center sm:mb-10 sm:text-left">
        <p className="text-sm font-medium text-sky-700">
          Grade 6–7 · English ↔ Vietnamese
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
          Vocab Cards
        </h1>
        <p className="mt-2 max-w-xl text-base text-stone-600">
          Look up an English word and get a simple definition, Vietnamese
          translation, and gap-fill sentences you can practice right away.
        </p>
      </header>

      <SearchBar
        value={query}
        onChange={setQuery}
        onSubmit={() => void lookup(query)}
        loading={loading}
      />

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-stone-500">Try:</span>
        {EXAMPLE_QUERIES.map((word) => (
          <button
            key={word}
            type="button"
            onClick={() => handleExampleClick(word)}
            disabled={loading}
            className="rounded-full border border-stone-200 bg-white px-3 py-1 text-xs font-medium text-stone-700 transition hover:border-sky-300 hover:bg-sky-50 hover:text-sky-900 disabled:opacity-50"
          >
            {word}
          </button>
        ))}
      </div>

      <div className="mt-8 flex-1">
        {loading && <LoadingState />}

        {!loading && error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {error}
          </div>
        )}

        {!loading && !error && entry && <VocabCard entry={entry} />}

        {!loading && !error && !entry && <EmptyState />}
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <div
      className="animate-pulse space-y-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="h-4 w-28 rounded bg-stone-200" />
      <div className="h-10 w-48 rounded bg-stone-200" />
      <div className="space-y-3 pt-2">
        <div className="h-16 rounded-xl bg-stone-100" />
        <div className="h-16 rounded-xl bg-stone-100" />
        <div className="h-24 rounded-xl bg-stone-100" />
      </div>
      <p className="pt-2 text-center text-sm text-stone-500">
        Building your vocabulary card…
      </p>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-2xl border border-dashed border-stone-300 bg-white/60 px-6 py-12 text-center">
      <p className="text-base font-medium text-stone-800">
        Type an English word to make a vocabulary card
      </p>
      <p className="mt-2 text-sm text-stone-500">
        You will see a short definition, Vietnamese meaning, and practice
        sentences with a blank to fill in.
      </p>
    </div>
  );
}

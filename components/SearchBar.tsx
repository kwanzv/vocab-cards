"use client";

type SearchBarProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  loading?: boolean;
  disabled?: boolean;
};

export function SearchBar({
  value,
  onChange,
  onSubmit,
  loading = false,
  disabled = false,
}: SearchBarProps) {
  return (
    <form
      className="flex w-full flex-col gap-3 sm:flex-row sm:items-stretch"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <label className="sr-only" htmlFor="vocab-search">
        Look up an English word
      </label>
      <input
        id="vocab-search"
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="e.g. curious, protect, journey"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        disabled={disabled || loading}
        maxLength={80}
        className="min-h-12 flex-1 rounded-xl border border-stone-300 bg-white px-4 text-base text-stone-900 shadow-sm placeholder:text-stone-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30 disabled:opacity-60"
      />
      <button
        type="submit"
        disabled={disabled || loading || !value.trim()}
        className="inline-flex min-h-12 items-center justify-center rounded-xl bg-sky-600 px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Making card…" : "Make card"}
      </button>
    </form>
  );
}

import { createXai } from "@ai-sdk/xai";
import { generateObject } from "ai";
import { NextResponse } from "next/server";

import { isSameVocabularyItem, normalizeAnswer } from "@/lib/normalize-answer";
import { buildLookupUserPrompt, VOCAB_SYSTEM_PROMPT } from "@/lib/prompts";
import { vocabEntrySchema } from "@/lib/schema";

export const maxDuration = 60;

const MAX_WORD_LENGTH = 80;

function getXaiApiKey(): string | undefined {
  // Dynamic lookup avoids some static env inlining during bundling.
  const key = process.env["XAI_API_KEY"];
  return typeof key === "string" && key.trim() ? key.trim() : undefined;
}

export async function POST(request: Request) {
  const apiKey = getXaiApiKey();
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "Server misconfigured: XAI_API_KEY is missing. Locally set it in .env.local; on Netlify set it under Site configuration → Environment variables, then redeploy.",
      },
      { status: 500 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const word =
    typeof body === "object" &&
    body !== null &&
    "word" in body &&
    typeof (body as { word: unknown }).word === "string"
      ? (body as { word: string }).word.trim()
      : "";

  if (!word) {
    return NextResponse.json({ error: "Word is required." }, { status: 400 });
  }

  if (word.length > MAX_WORD_LENGTH) {
    return NextResponse.json(
      { error: `Word must be ${MAX_WORD_LENGTH} characters or fewer.` },
      { status: 400 },
    );
  }

  try {
    // Create the provider per request so the key is read at runtime on the server.
    const xai = createXai({ apiKey });
    const { object } = await generateObject({
      model: xai.responses("grok-4.5"),
      schema: vocabEntrySchema,
      schemaName: "VocabEntry",
      schemaDescription:
        "A grade 6–7 English vocabulary card with Vietnamese translation and gap-fill examples",
      system: VOCAB_SYSTEM_PROMPT,
      prompt: buildLookupUserPrompt(word),
      temperature: 0.35,
    });

    const inputWord = object.inputWord?.trim() || word;
    const headword = object.headword?.trim() || inputWord;
    const forbidden = [inputWord, headword, word];

    const examples = object.examples
      .map((example) => {
        const accepted = [example.answer, ...example.acceptedAnswers]
          .map((item) => item.trim())
          .filter(Boolean)
          // Never accept the looked-up word (or a form of it) as the gap answer.
          .filter((item) => !isSameVocabularyItem(item, ...forbidden));

        const answer = example.answer.trim();
        const safeAnswer =
          answer && !isSameVocabularyItem(answer, ...forbidden)
            ? answer
            : accepted[0] || "";

        if (!safeAnswer) {
          return null;
        }

        const acceptedSet = new Set(
          [safeAnswer, ...accepted].map(normalizeAnswer).filter(Boolean),
        );

        // Keep original casing from the first matching accepted string when possible.
        const acceptedAnswers = Array.from(acceptedSet).map((normalized) => {
          const original = [safeAnswer, ...accepted].find(
            (item) => normalizeAnswer(item) === normalized,
          );
          return original || normalized;
        });

        return {
          ...example,
          answer: safeAnswer,
          acceptedAnswers,
        };
      })
      .filter((example): example is NonNullable<typeof example> => example !== null);

    if (examples.length < 2) {
      return NextResponse.json(
        {
          error:
            "Could not build safe gap-fill examples that avoid the target word. Please try again.",
        },
        { status: 502 },
      );
    }

    const entry = {
      ...object,
      inputWord,
      headword,
      examples,
    };

    return NextResponse.json(entry);
  } catch (error) {
    console.error("[lookup]", error);
    return NextResponse.json(
      { error: describeLookupFailure(error) },
      { status: 502 },
    );
  }
}

function describeLookupFailure(error: unknown): string {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === "object" &&
          error !== null &&
          "message" in error &&
          typeof (error as { message: unknown }).message === "string"
        ? (error as { message: string }).message
        : "";

  const statusCode =
    typeof error === "object" &&
    error !== null &&
    "statusCode" in error &&
    typeof (error as { statusCode: unknown }).statusCode === "number"
      ? (error as { statusCode: number }).statusCode
      : undefined;

  const haystack = message.toLowerCase();

  if (
    statusCode === 401 ||
    haystack.includes("invalid api key") ||
    haystack.includes("incorrect api key") ||
    haystack.includes("unauthorized") ||
    haystack.includes("authentication")
  ) {
    return "xAI rejected the API key. Check that XAI_API_KEY is set correctly and try again.";
  }

  if (
    statusCode === 403 ||
    haystack.includes("permission-denied") ||
    haystack.includes("credits") ||
    haystack.includes("licenses")
  ) {
    return "xAI account has no credits or permission for this model. Add credits at console.x.ai and try again.";
  }

  if (
    statusCode === 429 ||
    haystack.includes("rate limit") ||
    haystack.includes("too many requests")
  ) {
    return "xAI rate limit hit. Wait a moment and try again.";
  }

  if (
    haystack.includes("timeout") ||
    haystack.includes("timed out") ||
    haystack.includes("deadline")
  ) {
    return "The lookup timed out. Retry once; if it keeps failing, check your host function timeout.";
  }

  return "Could not generate a vocabulary card. Check the server logs for [lookup], confirm XAI_API_KEY, then try again.";
}

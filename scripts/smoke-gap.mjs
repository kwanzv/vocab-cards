import { isSameVocabularyItem } from "../lib/normalize-answer.ts";

const base = process.argv[2] || "http://localhost:3001";

async function check(word) {
  const res = await fetch(`${base}/api/lookup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ word }),
  });
  const data = await res.json();
  if (!res.ok) {
    console.error("HTTP", res.status, data);
    process.exit(1);
  }

  console.log("word", word, "headword", data.headword);
  for (const example of data.examples) {
    console.log(" -", example.sentenceWithBlank, "=>", example.answer);
    if (!String(example.sentenceWithBlank).includes("_____")) {
      console.error("missing blank");
      process.exit(1);
    }

    const answers = [example.answer, ...(example.acceptedAnswers || [])];
    for (const answer of answers) {
      if (isSameVocabularyItem(answer, data.inputWord, data.headword, word)) {
        console.error("FORBIDDEN answer", answer);
        process.exit(1);
      }
    }
  }
  console.log("ok", word);
}

await check("brave");
await check("protect");
console.log("smoke gap ok");

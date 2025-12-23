import { execSync } from "child_process";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

function getGitDiff() {
  try {
    return execSync("git diff --staged", { encoding: "utf-8" });
  } catch {
    console.error("❌ Failed to read git diff. Make sure you're in a git repo.");
    process.exit(1);
  }
}

async function generateCommitMessage(diff) {
  const prompt = `
You are a senior software engineer.
Generate a concise, conventional git commit message based on the following diff.

Rules:
- Use imperative mood
- Max 72 characters
- No markdown
- No explanations

Diff:
${diff}
`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.2,
  });

  return response.choices[0].message.content.trim();
}

(async () => {
  const diff = getGitDiff();

  if (!diff.trim()) {
    console.log("⚠️ No staged changes found.");
    process.exit(0);
  }

  console.log("⏳ Generating commit message...\n");

  const message = await generateCommitMessage(diff);

  console.log("✅ Suggested commit message:\n");
  console.log(`"${message}"\n`);
})();

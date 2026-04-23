import Anthropic from "@anthropic-ai/sdk";

function getClient() {
  return new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! });
}

export interface CandidateScore {
  name: string;
  score: number;
  strengths: string[];
  gaps: string[];
  rationale: string;
}

export async function screenResumes(
  jobDescription: string,
  resumes: Array<{ name: string; content: string }>
): Promise<CandidateScore[]> {
  const resumeList = resumes
    .map((r, i) => `--- Candidate ${i + 1}: ${r.name} ---\n${r.content}`)
    .join("\n\n");

  const prompt = `You are an expert technical recruiter. Analyze the following job description and candidate resumes, then rank each candidate.

JOB DESCRIPTION:
${jobDescription}

CANDIDATE RESUMES:
${resumeList}

For each candidate, provide a JSON response with this exact structure:
{
  "candidates": [
    {
      "name": "candidate name",
      "score": 8,
      "strengths": ["strength 1", "strength 2", "strength 3"],
      "gaps": ["gap 1", "gap 2"],
      "rationale": "2-3 sentence summary of fit"
    }
  ]
}

Score from 1-10 where 10 is a perfect match. Be honest about gaps. Return ONLY valid JSON, no other text.`;

  const message = await getClient().messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 4096,
    messages: [{ role: "user", content: prompt }],
  });

  const content = message.content[0];
  if (content.type !== "text") throw new Error("Unexpected response type");

  const jsonText = content.text.trim();
  const parsed = JSON.parse(jsonText);
  return parsed.candidates as CandidateScore[];
}

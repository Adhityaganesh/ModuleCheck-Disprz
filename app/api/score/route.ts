import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { content } = await req.json();

  const prompt = `You are an expert L&D quality evaluator for enterprise compliance training. 
Evaluate the following AI-generated training module for a bank's compliance program.

Score it on these 5 dimensions (each out of 10):
1. Clarity - Is it easy to understand for a non-legal bank employee?
2. Compliance Appropriateness - Does it accurately reflect regulatory tone and requirements?
3. Learner Engagement - Is it engaging or dry and unusable?
4. Accuracy Risk - How likely is it to contain hallucinations or wrong information?
5. Structure - Is it well organized with clear sections, objectives, and takeaways?

For each dimension give:
- Score (X/10)
- One specific reason for that score
- One specific improvement suggestion

Then give an Overall Score (average) and a final verdict: APPROVE / NEEDS REVISION / REJECT

Respond ONLY in this JSON format:
{
  "dimensions": [
    {
      "name": "Clarity",
      "score": 7,
      "reason": "...",
      "suggestion": "..."
    }
  ],
  "overall_score": 7.2,
  "verdict": "NEEDS REVISION",
  "summary": "One paragraph summary of the module quality"
}

Training Module Content:
${content}`;

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.3,
      response_format: { type: "json_object" },
    }),
  });

  const data = await response.json();
  const result = JSON.parse(data.choices[0].message.content);
  return NextResponse.json(result);
}
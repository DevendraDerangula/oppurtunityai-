import { Router, type IRouter } from "express";
import { AnalyzeResumeBody } from "@workspace/api-zod";
import { openai } from "@workspace/integrations-openai-ai-server";

const router: IRouter = Router();

router.post("/resume/analyze", async (req, res): Promise<void> => {
  const parsed = AnalyzeResumeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { resumeText, targetRole, studentProfile } = parsed.data;

  const systemPrompt = `You are an expert resume analyst and career coach specializing in helping college students optimize their resumes for ATS (Applicant Tracking Systems) and improve their chances of getting interviews. You provide brutally honest, actionable feedback.`;

  const userPrompt = `Analyze this student resume for ATS compatibility and interview readiness.

RESUME TEXT:
${resumeText}

${targetRole ? `TARGET ROLE: ${targetRole}` : ""}
${studentProfile ? `STUDENT CONTEXT: ${studentProfile.year} student, ${studentProfile.major} major, GPA ${studentProfile.gpa}, skills: ${studentProfile.skills?.join(", ")}` : ""}

Provide a comprehensive analysis as a JSON object with this exact structure:
{
  "atsScore": <integer 0-100>,
  "isAtsFriendly": <boolean>,
  "overallFeedback": "<2-3 sentence overall assessment>",
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "weaknesses": ["<weakness 1>", "<weakness 2>", "<weakness 3>"],
  "suggestions": [
    {
      "priority": "<critical|high|medium|low>",
      "category": "<Formatting|Keywords|Content|Skills|Experience|Education|Summary>",
      "suggestion": "<specific actionable suggestion>",
      "impact": "<what this change will do>"
    }
  ],
  "keywordsFound": ["<keyword1>", "<keyword2>"],
  "keywordsMissing": ["<keyword1>", "<keyword2>"],
  "sectionScores": [
    {
      "section": "<Contact Info|Summary|Experience|Education|Skills|Projects|Other>",
      "score": <integer 0-100>,
      "feedback": "<brief feedback>"
    }
  ]
}

Be specific and actionable. Score the ATS compatibility based on: formatting (no tables/graphics), keyword density, section headers, contact info completeness, quantified achievements, and action verbs. Return ONLY the JSON object, no other text.`;

  const completion = await openai.chat.completions.create({
    model: "gpt-5.1",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    response_format: { type: "json_object" },
    max_completion_tokens: 2000,
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) {
    res.status(500).json({ error: "Failed to analyze resume" });
    return;
  }

  const analysis = JSON.parse(content);
  res.json(analysis);
});

export default router;

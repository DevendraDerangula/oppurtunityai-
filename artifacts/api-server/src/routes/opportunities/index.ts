import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, savedOpportunitiesTable } from "@workspace/db";
import {
  SearchOpportunitiesBody,
  GetOpportunityParams,
  GetSavedOpportunitiesQueryParams,
  SaveOpportunityBody,
  UnsaveOpportunityParams,
} from "@workspace/api-zod";
import { searchOpportunities } from "../../lib/matching";
import { OPPORTUNITIES } from "../../lib/opportunity-data";
import { fetchAdzunaInternships } from "../../lib/adzuna";

const router: IRouter = Router();

router.post("/opportunities/search", async (req, res): Promise<void> => {
  const parsed = SearchOpportunitiesBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const profile = parsed.data;

  // Fetch live listings from Adzuna (only when searching for internships)
  let liveOpportunities: Awaited<ReturnType<typeof fetchAdzunaInternships>> = [];
  if (profile.opportunityType !== "scholarship") {
    liveOpportunities = await fetchAdzunaInternships(
      profile.skills,
      profile.major,
      profile.preferredLocation,
    );
  }

  const result = searchOpportunities(profile, liveOpportunities);
  res.json(result);
});

router.get("/opportunities/saved", async (req, res): Promise<void> => {
  const parsed = GetSavedOpportunitiesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const saved = await db
    .select()
    .from(savedOpportunitiesTable)
    .where(eq(savedOpportunitiesTable.sessionId, parsed.data.sessionId));

  res.json(saved.map((s) => ({
    ...s,
    savedAt: s.savedAt.toISOString(),
  })));
});

router.post("/opportunities/save", async (req, res): Promise<void> => {
  const parsed = SaveOpportunityBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [saved] = await db
    .insert(savedOpportunitiesTable)
    .values(parsed.data)
    .returning();

  res.status(201).json({
    ...saved,
    savedAt: saved.savedAt.toISOString(),
  });
});

router.delete("/opportunities/save/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UnsaveOpportunityParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  await db
    .delete(savedOpportunitiesTable)
    .where(eq(savedOpportunitiesTable.id, params.data.id));

  res.json({ success: true });
});

router.get("/opportunities/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetOpportunityParams.safeParse({ id: raw });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const opp = OPPORTUNITIES.find((o) => o.id === params.data.id);
  if (!opp) {
    res.status(404).json({ error: "Opportunity not found" });
    return;
  }

  // Return with placeholder match data since no profile in context
  res.json({
    ...opp,
    matchScore: 0,
    interviewLikelihood: 0,
    matchReasons: [],
    gapAreas: [],
  });
});

export default router;

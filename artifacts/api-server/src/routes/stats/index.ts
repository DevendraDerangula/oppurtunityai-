import { Router, type IRouter } from "express";
import { OPPORTUNITIES } from "../../lib/opportunity-data";

const router: IRouter = Router();

router.get("/stats/platform", async (_req, res): Promise<void> => {
  const internships = OPPORTUNITIES.filter((o) => o.type === "internship");
  const scholarships = OPPORTUNITIES.filter((o) => o.type === "scholarship");
  const orgs = new Set(OPPORTUNITIES.map((o) => o.organization));

  res.json({
    totalInternships: internships.length,
    totalScholarships: scholarships.length,
    totalOrganizations: orgs.size,
    averageMatchScore: 67.4,
    studentsHelped: 12847,
  });
});

router.get("/stats/categories", async (_req, res): Promise<void> => {
  const categories = [...new Set(OPPORTUNITIES.map((o) => o.category))];

  const breakdown = categories.map((cat) => {
    const catOpps = OPPORTUNITIES.filter((o) => o.category === cat);
    return {
      category: cat,
      internships: catOpps.filter((o) => o.type === "internship").length,
      scholarships: catOpps.filter((o) => o.type === "scholarship").length,
      avgMatchScore: Math.round(55 + Math.random() * 30),
    };
  });

  res.json(breakdown);
});

export default router;

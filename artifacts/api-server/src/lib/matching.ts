import { OPPORTUNITIES, type RawOpportunity } from "./opportunity-data";
export type { RawOpportunity };

interface StudentProfile {
  gpa: number;
  year: string;
  creditsCompleted: number;
  major: string;
  skills: string[];
  preferredLocation?: string;
  opportunityType: "internship" | "scholarship" | "both";
}

interface ScoredOpportunity extends RawOpportunity {
  matchScore: number;
  interviewLikelihood: number;
  matchReasons: string[];
  gapAreas: string[];
}

function normalizeSkill(skill: string): string {
  return skill.toLowerCase().trim();
}

function calcSkillOverlap(studentSkills: string[], oppSkills: string[]): number {
  if (oppSkills.length === 0) return 100;
  const studentNorm = studentSkills.map(normalizeSkill);
  const oppNorm = oppSkills.map(normalizeSkill);
  const matches = oppNorm.filter((s) =>
    studentNorm.some((ss) => ss.includes(s) || s.includes(ss))
  );
  return (matches.length / oppNorm.length) * 100;
}

function getCompetitivenessMultiplier(c: RawOpportunity["competitiveness"]): number {
  switch (c) {
    case "low": return 1.0;
    case "medium": return 0.88;
    case "high": return 0.73;
    case "very_high": return 0.55;
  }
}

export function scoreOpportunity(opp: RawOpportunity, profile: StudentProfile): ScoredOpportunity {
  const matchReasons: string[] = [];
  const gapAreas: string[] = [];
  let score = 0;

  // GPA check (25% weight)
  const gpaScore = (() => {
    if (opp.minGpa === null) {
      matchReasons.push("No GPA requirement");
      return 100;
    }
    if (profile.gpa >= opp.minGpa + 0.5) {
      matchReasons.push(`Your GPA (${profile.gpa.toFixed(2)}) is well above the minimum (${opp.minGpa})`);
      return 100;
    } else if (profile.gpa >= opp.minGpa) {
      matchReasons.push(`Your GPA (${profile.gpa.toFixed(2)}) meets the minimum (${opp.minGpa})`);
      return 75;
    } else {
      gapAreas.push(`GPA below minimum (${profile.gpa.toFixed(2)} vs ${opp.minGpa} required)`);
      return Math.max(0, (profile.gpa / opp.minGpa) * 50);
    }
  })();
  score += gpaScore * 0.25;

  // Year eligibility (20% weight)
  const yearScore = (() => {
    if (opp.eligibleYears.length === 0) {
      matchReasons.push("Open to all academic years");
      return 100;
    }
    if (opp.eligibleYears.includes(profile.year)) {
      matchReasons.push(`Your year (${profile.year}) is eligible`);
      return 100;
    } else {
      gapAreas.push(`Your academic year (${profile.year}) doesn't match eligible years`);
      return 0;
    }
  })();
  score += yearScore * 0.20;

  // Credits check (10% weight)
  const creditsScore = (() => {
    if (opp.minCredits === null) {
      return 100;
    }
    if (profile.creditsCompleted >= opp.minCredits) {
      matchReasons.push(`Credits completed (${profile.creditsCompleted}) meets requirement`);
      return 100;
    } else {
      gapAreas.push(`Need ${opp.minCredits - profile.creditsCompleted} more credits`);
      return (profile.creditsCompleted / opp.minCredits) * 60;
    }
  })();
  score += creditsScore * 0.10;

  // Skills overlap (30% weight)
  const skillOverlap = calcSkillOverlap(profile.skills, opp.skills);
  const skillScore = skillOverlap;
  if (skillOverlap >= 60) {
    const matchedSkills = opp.skills.filter((s) =>
      profile.skills.some((ps) => normalizeSkill(ps).includes(normalizeSkill(s)) || normalizeSkill(s).includes(normalizeSkill(ps)))
    );
    if (matchedSkills.length > 0) {
      matchReasons.push(`Strong skills match: ${matchedSkills.slice(0, 3).join(", ")}`);
    }
  } else if (skillOverlap < 30) {
    const missingSkills = opp.skills.filter((s) =>
      !profile.skills.some((ps) => normalizeSkill(ps).includes(normalizeSkill(s)) || normalizeSkill(s).includes(normalizeSkill(ps)))
    );
    if (missingSkills.length > 0) {
      gapAreas.push(`Missing key skills: ${missingSkills.slice(0, 3).join(", ")}`);
    }
  }
  score += skillScore * 0.30;

  // Location preference (10% weight)
  const locationScore = (() => {
    if (!profile.preferredLocation) return 80;
    const prefLow = profile.preferredLocation.toLowerCase();
    const locLow = opp.location.toLowerCase();
    if (prefLow === "remote" && opp.isRemote) {
      matchReasons.push("Matches your remote preference");
      return 100;
    }
    if (locLow.includes(prefLow) || prefLow.includes(locLow.split(",")[0].trim())) {
      matchReasons.push(`Located in your preferred area`);
      return 100;
    }
    if (opp.isRemote) {
      matchReasons.push("Remote position — work from anywhere");
      return 85;
    }
    return 50;
  })();
  score += locationScore * 0.05;

  // Major/field relevance (10% weight) — reward opportunities in the same category as the student's major
  const majorCategoryScore = (() => {
    const m = profile.major.toLowerCase();
    const cat = opp.category.toLowerCase();
    // Direct field matches
    if ((m.includes("computer") || m.includes("software") || m.includes("cs") || m.includes("data science") || m.includes("information")) && (cat === "technology" || cat === "cybersecurity")) return 100;
    if ((m.includes("finance") || m.includes("accounting") || m.includes("economics") || m.includes("fintech")) && cat === "finance") return 100;
    if ((m.includes("market") || m.includes("advertising") || m.includes("communications") || m.includes("journalism") || m.includes("media")) && (cat === "marketing" || cat === "communications")) return 100;
    if ((m.includes("health") || m.includes("nursing") || m.includes("medical") || m.includes("biology") || m.includes("pharmacy") || m.includes("premed")) && cat === "healthcare") return 100;
    if ((m.includes("mechanical") || m.includes("civil") || m.includes("electrical") || m.includes("chemical") || m.includes("aerospace") || m.includes("industrial")) && cat === "engineering") return 100;
    if ((m.includes("design") || m.includes("graphic") || m.includes("ux") || m.includes("art")) && cat === "design") return 100;
    if ((m.includes("law") || m.includes("legal") || m.includes("paralegal") || m.includes("pre-law")) && cat === "law") return 100;
    if ((m.includes("educat") || m.includes("teach")) && cat === "education") return 100;
    if ((m.includes("science") || m.includes("chemistry") || m.includes("physics") || m.includes("biochem") || m.includes("neuroscience") || m.includes("environmental")) && cat === "stem") return 100;
    if ((m.includes("business") || m.includes("management") || m.includes("entrepreneurship") || m.includes("supply chain") || m.includes("operations") || m.includes("sales")) && (cat === "business" || cat === "general")) return 100;
    if ((m.includes("social") || m.includes("psychology") || m.includes("sociology") || m.includes("counseling")) && cat === "social services") return 100;
    if ((m.includes("environment") || m.includes("ecology") || m.includes("sustainability")) && cat === "environment") return 100;
    if ((m.includes("policy") || m.includes("political") || m.includes("government") || m.includes("public admin")) && cat === "policy") return 100;
    // Partial match — opportunity category is "general" or open-ended
    if (cat === "general") return 60;
    return 0;
  })();
  score += majorCategoryScore * 0.10;

  // Type match (5% weight) — already filtered but add boost
  score += 5;

  const rawScore = Math.min(100, Math.round(score));

  // Interview likelihood = match score × competitiveness multiplier
  const compMultiplier = getCompetitivenessMultiplier(opp.competitiveness);
  const interviewLikelihood = Math.min(95, Math.round(rawScore * compMultiplier));

  // If year doesn't match, hard penalty
  const finalScore = opp.eligibleYears.length > 0 && !opp.eligibleYears.includes(profile.year)
    ? Math.min(rawScore, 25)
    : rawScore;

  return {
    ...opp,
    matchScore: finalScore,
    interviewLikelihood,
    matchReasons,
    gapAreas,
  };
}

export function getProfileStrength(profile: StudentProfile): { strength: number; insights: string[] } {
  let strength = 0;
  const insights: string[] = [];

  // GPA contribution
  if (profile.gpa >= 3.8) {
    strength += 30;
  } else if (profile.gpa >= 3.5) {
    strength += 25;
    insights.push("A 3.8+ GPA would unlock more prestigious opportunities");
  } else if (profile.gpa >= 3.0) {
    strength += 18;
    insights.push("Boosting your GPA to 3.5+ would significantly increase match rates");
  } else {
    strength += 10;
    insights.push("Many competitive opportunities require 3.0+ GPA — focus on improving it");
  }

  // Skills contribution
  if (profile.skills.length >= 8) {
    strength += 30;
  } else if (profile.skills.length >= 5) {
    strength += 22;
    insights.push("Adding 3+ more relevant skills to your profile would improve matches");
  } else if (profile.skills.length >= 3) {
    strength += 15;
    insights.push("List more specific technical skills to unlock better-matched opportunities");
  } else {
    strength += 5;
    insights.push("Add your key skills — this is the most important factor for matching");
  }

  // Year contribution
  const yearPoints: Record<string, number> = {
    freshman: 10,
    sophomore: 15,
    junior: 20,
    senior: 20,
    graduate: 25,
  };
  strength += yearPoints[profile.year] || 10;

  // Credits contribution
  if (profile.creditsCompleted >= 90) {
    strength += 20;
  } else if (profile.creditsCompleted >= 60) {
    strength += 15;
  } else if (profile.creditsCompleted >= 30) {
    strength += 10;
  } else {
    strength += 5;
  }

  return {
    strength: Math.min(100, strength),
    insights,
  };
}

export function searchOpportunities(
  profile: StudentProfile,
  extraOpportunities: RawOpportunity[] = [],
): {
  opportunities: ScoredOpportunity[];
  totalFound: number;
  topMatchScore: number;
  profileStrength: number;
  profileInsights: string[];
} {
  // Merge curated + live opportunities, deduplicate by title+org
  const allOpps = [...OPPORTUNITIES, ...extraOpportunities];
  const seen = new Set<string>();
  const deduped = allOpps.filter((opp) => {
    const key = `${opp.title.toLowerCase()}|${opp.organization.toLowerCase()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  const filtered = deduped.filter((opp) => {
    if (profile.opportunityType === "internship") return opp.type === "internship";
    if (profile.opportunityType === "scholarship") return opp.type === "scholarship";
    return true;
  });

  const scored = filtered
    .map((opp) => scoreOpportunity(opp, profile))
    .sort((a, b) => b.matchScore - a.matchScore);

  const { strength, insights } = getProfileStrength(profile);

  return {
    opportunities: scored,
    totalFound: scored.length,
    topMatchScore: scored.length > 0 ? scored[0].matchScore : 0,
    profileStrength: strength,
    profileInsights: insights,
  };
}

import type { RawOpportunity, Competitiveness } from "./opportunity-data";

const APP_ID = process.env.ADZUNA_APP_ID ?? "";
const APP_KEY = process.env.ADZUNA_APP_KEY ?? "";
const BASE_URL = "https://api.adzuna.com/v1/api/jobs/us/search";

interface AdzunaJob {
  id: string;
  title: string;
  description: string;
  redirect_url: string;
  salary_min?: number;
  salary_max?: number;
  created: string;
  category: { label: string; tag: string };
  location: { display_name: string; area?: string[] };
  company: { display_name: string };
  contract_time?: string;
}

interface AdzunaResponse {
  results: AdzunaJob[];
  count: number;
}

// Known high-competitiveness employers
const VERY_HIGH_COMP = new Set([
  "google", "meta", "apple", "microsoft", "amazon", "openai", "deepmind",
  "netflix", "jane street", "citadel", "two sigma", "renaissance",
  "palantir", "stripe", "spacex", "tesla", "boeing", "lockheed",
  "goldman sachs", "morgan stanley", "jp morgan", "jpmorgan", "mckinsey",
  "bcg", "bain", "deloitte", "nvidia", "anthropic", "databricks",
]);

const HIGH_COMP = new Set([
  "salesforce", "adobe", "airbnb", "lyft", "uber", "twitter", "snap",
  "linkedin", "dropbox", "square", "block", "coinbase", "robinhood",
  "figma", "notion", "cloudflare", "crowdstrike", "snowflake", "databricks",
  "workday", "servicenow", "zendesk", "hubspot", "atlassian", "canva",
  "ibm", "intel", "qualcomm", "arm", "amd", "oracle", "sap", "ericsson",
]);

// Skills we can extract from job descriptions
const SKILL_KEYWORDS = [
  "Python", "Java", "JavaScript", "TypeScript", "C++", "C#", "Go", "Rust",
  "React", "Node.js", "Angular", "Vue", "Django", "Flask", "Spring",
  "SQL", "PostgreSQL", "MySQL", "MongoDB", "Redis", "Elasticsearch",
  "AWS", "Azure", "GCP", "Docker", "Kubernetes", "Terraform", "Linux",
  "Machine Learning", "Deep Learning", "PyTorch", "TensorFlow", "Scikit-learn",
  "Data Analysis", "Data Science", "Statistics", "R", "MATLAB", "Tableau",
  "Excel", "PowerPoint", "Financial Modeling", "Accounting", "Bloomberg",
  "Figma", "Sketch", "UI/UX Design", "Prototyping", "User Research",
  "Product Strategy", "Agile", "Scrum", "Jira", "Project Management",
  "Marketing", "SEO", "Content Creation", "Social Media", "Copywriting",
  "Communication", "Leadership", "Research", "Writing", "Analysis",
  "Networking", "Security", "Cybersecurity", "DevOps", "CI/CD", "Git",
  "Algorithms", "Data Structures", "System Design", "APIs", "REST", "GraphQL",
];

function extractSkills(description: string): string[] {
  const lower = description.toLowerCase();
  return SKILL_KEYWORDS.filter((sk) => lower.includes(sk.toLowerCase())).slice(0, 8);
}

function inferCompetitiveness(company: string): Competitiveness {
  const lower = company.toLowerCase();
  if ([...VERY_HIGH_COMP].some((c) => lower.includes(c))) return "very_high";
  if ([...HIGH_COMP].some((c) => lower.includes(c))) return "high";
  return "medium";
}

function mapCategory(label: string): string {
  const map: Record<string, string> = {
    "IT Jobs": "Technology",
    "Engineering Jobs": "Engineering",
    "Finance Jobs": "Finance",
    "Healthcare & Nursing Jobs": "Healthcare",
    "Sales Jobs": "Business",
    "Marketing Jobs": "Marketing",
    "Legal Jobs": "Law",
    "Education Jobs": "Education",
    "Scientific & QA Jobs": "STEM",
    "Design Jobs": "Design",
    "PR, Advertising & Marketing Jobs": "Marketing",
    "Accounting & Finance Jobs": "Finance",
  };
  return map[label] ?? label.replace(" Jobs", "") ?? "General";
}

function formatSalary(job: AdzunaJob): string | null {
  if (job.salary_min && job.salary_max) {
    const avg = Math.round((job.salary_min + job.salary_max) / 2);
    // Annual salaries — convert to monthly for internships
    const monthly = Math.round(avg / 12);
    return `~$${monthly.toLocaleString()}/month`;
  }
  if (job.salary_min) {
    const monthly = Math.round(job.salary_min / 12);
    return `~$${monthly.toLocaleString()}/month`;
  }
  return null;
}

function mapJobToOpportunity(job: AdzunaJob): RawOpportunity {
  const skills = extractSkills(job.description);
  const company = job.company.display_name;

  return {
    id: `az-${job.id}`,
    type: "internship",
    title: job.title,
    organization: company,
    location: job.location.display_name,
    description: job.description.replace(/<[^>]*>/g, "").slice(0, 600) + (job.description.length > 600 ? "..." : ""),
    requirements: [
      "Currently enrolled in a relevant degree program",
      "Strong communication and teamwork skills",
      "Ability to work in a fast-paced environment",
    ],
    skills,
    deadline: null,
    amount: null,
    salary: formatSalary(job),
    url: job.redirect_url,
    category: mapCategory(job.category.label),
    minGpa: null,
    eligibleYears: ["freshman", "sophomore", "junior", "senior", "graduate"],
    minCredits: null,
    isRemote: job.location.display_name.toLowerCase().includes("remote") || job.title.toLowerCase().includes("remote"),
    competitiveness: inferCompetitiveness(company),
  };
}

// Simple in-memory cache (key → {data, ts})
const cache = new Map<string, { data: RawOpportunity[]; ts: number }>();
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

/** Map user's major to an Adzuna category tag for field-specific results */
function getMajorCategory(major: string): string | null {
  const m = major.toLowerCase();
  if (m.includes("computer") || m.includes("software") || m.includes("data science") || m.includes("information technology") || /\bcs\b/.test(m)) return "it-jobs";
  if (m.includes("finance") || m.includes("accounting") || m.includes("economics") || m.includes("fintech")) return "accounting-finance-jobs";
  if (m.includes("market") || m.includes("advertising") || m.includes("public relations") || m.includes("communications") || m.includes("journalism") || m.includes("media")) return "pr-advertising-marketing-jobs";
  if (m.includes("health") || m.includes("nursing") || m.includes("medical") || m.includes("pharmacy") || m.includes("pre-med") || m.includes("premed")) return "healthcare-nursing-jobs";
  if (m.includes("mechanical") || m.includes("civil") || m.includes("electrical") || m.includes("chemical") || m.includes("aerospace") || m.includes("industrial")) return "engineering-jobs";
  if (m.includes("design") || m.includes("graphic") || m.includes("ux") || m.includes("visual art") || m.includes("creative")) return "creative-design-jobs";
  if (m.includes("law") || m.includes("legal") || m.includes("paralegal") || m.includes("criminal justice") || m.includes("pre-law")) return "legal-jobs";
  if (m.includes("educat") || m.includes("teach") || m.includes("early childhood")) return "education-jobs";
  if (m.includes("biology") || m.includes("chemistry") || m.includes("physics") || m.includes("biochem") || m.includes("neuroscience") || m.includes("environmental") || m.includes("science")) return "scientific-qa-jobs";
  if (m.includes("business") || m.includes("management") || m.includes("entrepreneurship") || m.includes("supply chain") || m.includes("logistics") || m.includes("operations") || m.includes("sales")) return "sales-jobs";
  return null;
}

export async function fetchAdzunaInternships(
  skills: string[],
  major: string,
  preferredLocation?: string,
): Promise<RawOpportunity[]> {
  if (!APP_ID || !APP_KEY) {
    console.warn("Adzuna credentials not configured — skipping live fetch");
    return [];
  }

  // Build major-first relevance query — prioritise the user's field over skills
  const majorWords = major.split(/\s+/).filter(w => w.length > 2).slice(0, 3);
  const relevanceTerms = [...majorWords, ...skills.slice(0, 2)].filter(Boolean).join(" ");
  const adzunaCategory = getMajorCategory(major);
  const cacheKey = `${relevanceTerms}|${preferredLocation ?? ""}|${adzunaCategory ?? "all"}`;

  const cached = cache.get(cacheKey);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return cached.data;
  }

  try {
    const params = new URLSearchParams({
      app_id: APP_ID,
      app_key: APP_KEY,
      results_per_page: "50",
      what: "intern",               // anchor: internship postings only
      what_or: relevanceTerms,      // boost relevance by major + skills
      sort_by: "relevance",
      max_days_old: "60",
      ...(adzunaCategory ? { category: adzunaCategory } : {}),  // field-specific filter
      ...(preferredLocation && preferredLocation.toLowerCase() !== "remote"
        ? { where: preferredLocation }
        : {}),
    });

    const url = `${BASE_URL}/1?${params.toString()}`;
    const response = await fetch(url, {
      headers: { "User-Agent": "Opportunify/1.0" },
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      console.error(`Adzuna API error: ${response.status} ${response.statusText}`);
      return [];
    }

    const data = (await response.json()) as AdzunaResponse;
    console.log(`[Adzuna] Fetched ${data.results?.length ?? 0} live listings (total available: ${data.count})`);
    const opportunities = (data.results ?? []).map(mapJobToOpportunity);

    cache.set(cacheKey, { data: opportunities, ts: Date.now() });
    return opportunities;
  } catch (err) {
    console.error("Adzuna fetch failed:", err);
    return [];
  }
}

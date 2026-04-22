import { Layout } from "@/components/layout";
import { useGetOpportunity } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft, MapPin, Building2, Calendar, DollarSign, ExternalLink, CheckCircle2, AlertCircle, Clock, Zap, Target, Bookmark } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { useAppContext } from "@/context/AppContext";
import { useSaveOpportunity, useGetSavedOpportunities, useUnsaveOpportunity, getGetSavedOpportunitiesQueryKey } from "@workspace/api-client-react";
import { toast } from "sonner";
import { SaveOpportunityRequestOpportunityType } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";

export default function OpportunityDetail() {
  const { id } = useParams();
  const { studentProfile, sessionId, searchResult } = useAppContext();
  const queryClient = useQueryClient();
  
  const { data: apiOpportunity, isLoading, error } = useGetOpportunity(id || "");
  const saveMutation = useSaveOpportunity();
  const unsaveMutation = useUnsaveOpportunity();
  
  const { data: savedOpps } = useGetSavedOpportunities(
    { sessionId },
    { query: { enabled: !!sessionId } }
  );

  const isSaved = savedOpps?.some(s => s.opportunityId === id);
  const savedRecord = savedOpps?.find(s => s.opportunityId === id);

  // For live Adzuna listings (az- prefix), the API has no record — fall back to search result context
  const cachedOpportunity = searchResult?.opportunities?.find(o => o.id === id);
  const liveOpportunity = (error || !apiOpportunity) ? cachedOpportunity : null;
  const resolvedOpportunity = apiOpportunity ?? liveOpportunity;

  const handleToggleSave = () => {
    if (!resolvedOpportunity) return;
    
    if (isSaved && savedRecord) {
      unsaveMutation.mutate({ id: savedRecord.id }, {
        onSuccess: () => {
          toast.success("Opportunity removed from saved list");
          queryClient.invalidateQueries({ queryKey: getGetSavedOpportunitiesQueryKey({ sessionId }) });
        },
        onError: () => toast.error("Failed to remove opportunity")
      });
    } else {
      saveMutation.mutate({
        data: {
          sessionId,
          opportunityId: resolvedOpportunity.id,
          opportunityType: resolvedOpportunity.type as SaveOpportunityRequestOpportunityType,
          title: resolvedOpportunity.title,
          organization: resolvedOpportunity.organization
        }
      }, {
        onSuccess: () => {
          toast.success("Opportunity saved to your list!");
          queryClient.invalidateQueries({ queryKey: getGetSavedOpportunitiesQueryKey({ sessionId }) });
        },
        onError: () => toast.error("Failed to save opportunity")
      });
    }
  };

  if (isLoading && !cachedOpportunity) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-8">
          <Skeleton className="h-8 w-32 mb-8" />
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Skeleton className="h-64 w-full rounded-xl" />
              <Skeleton className="h-40 w-full rounded-xl" />
              <Skeleton className="h-40 w-full rounded-xl" />
            </div>
            <div className="space-y-6">
              <Skeleton className="h-80 w-full rounded-xl" />
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!resolvedOpportunity) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-24 text-center">
          <h2 className="text-2xl font-bold mb-4">Opportunity not found</h2>
          <Button asChild>
            <Link href="/results">Back to results</Link>
          </Button>
        </div>
      </Layout>
    );
  }

  const opportunity = resolvedOpportunity;  // alias for template readability below

  // Prefer scored data from search result context (has real match scores)
  const matchScore = cachedOpportunity?.matchScore ?? opportunity.matchScore;
  const interviewLikelihood = cachedOpportunity?.interviewLikelihood ?? opportunity.interviewLikelihood;
  const matchReasons = cachedOpportunity?.matchReasons?.length ? cachedOpportunity.matchReasons : opportunity.matchReasons ?? [];
  const gapAreas = cachedOpportunity?.gapAreas?.length ? cachedOpportunity.gapAreas : opportunity.gapAreas ?? [];

  const compColorMap: Record<string, string> = {
    low: "bg-green-500/10 text-green-500 border-green-500/20",
    medium: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    high: "bg-orange-500/10 text-orange-500 border-orange-500/20",
    very_high: "bg-red-500/10 text-red-500 border-red-500/20",
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-500";
    if (score >= 60) return "text-primary";
    if (score >= 40) return "text-orange-500";
    return "text-red-500";
  };

  // Deterministically check if a requirement is likely met based on student profile
  const checkRequirement = (req: string): boolean => {
    const reqLower = req.toLowerCase();
    if (studentProfile) {
      // Check skill match
      if (studentProfile.skills.some(s => reqLower.includes(s.toLowerCase()))) return true;
      // Check major match
      if (reqLower.includes(studentProfile.major.toLowerCase())) return true;
      // Check GPA match
      const gpaMatch = reqLower.match(/(\d+\.\d+)\s*gpa/);
      if (gpaMatch && studentProfile.gpa >= parseFloat(gpaMatch[1])) return true;
      // Check year match
      if (reqLower.includes(studentProfile.year)) return true;
    }
    // For requirements about general attributes (motivated, team player, etc.) default to met
    const softKeywords = ["motivated", "team", "communicat", "leadership", "passion", "eager", "willing", "ability to"];
    if (softKeywords.some(k => reqLower.includes(k))) return true;
    return false;
  };

  return (
    <Layout>
      <div className="bg-muted/10 border-b border-border/40 py-8 relative overflow-hidden">
        <div 
          className="absolute top-0 left-0 h-1 w-full z-10"
          style={{
            background: `linear-gradient(90deg, hsl(var(--primary)) ${matchScore}%, transparent ${matchScore}%)`,
          }}
        />
        
        <div className="container mx-auto px-4 relative z-20">
          <div className="flex justify-between items-start mb-6">
            <Button variant="ghost" size="sm" asChild className="-ml-3 text-muted-foreground hover:text-foreground">
              <Link href="/results" data-testid="link-back-results">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Results
              </Link>
            </Button>
            
            <Button 
              variant={isSaved ? "secondary" : "outline"}
              onClick={handleToggleSave}
              className={cn(isSaved && "text-primary border-primary/50")}
              data-testid="btn-toggle-save-detail"
            >
              <Bookmark className={cn("w-4 h-4 mr-2", isSaved && "fill-primary")} />
              {isSaved ? "Saved" : "Save"}
            </Button>
          </div>

          <div className="grid lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <Badge variant={opportunity.type === 'internship' ? 'default' : 'secondary'} className="uppercase text-xs tracking-wider font-bold px-3 py-1">
                  {opportunity.type}
                </Badge>
                <Badge variant="outline" className={cn("uppercase text-xs tracking-wider font-bold px-3 py-1", compColorMap[opportunity.competitiveness])}>
                  {opportunity.competitiveness.replace('_', ' ')} COMP
                </Badge>
                <Badge variant="outline" className="uppercase text-xs tracking-wider font-bold px-3 py-1 border-border bg-card">
                  {opportunity.category}
                </Badge>
              </div>
              
              <h1 className="text-4xl md:text-5xl font-black leading-[1.1] tracking-tight mb-6" data-testid="detail-title">
                {opportunity.title}
              </h1>
              
              <div className="flex flex-wrap items-center gap-6 text-muted-foreground">
                <div className="flex items-center gap-2 text-foreground/80">
                  <Building2 className="w-5 h-5 text-primary" />
                  <span className="font-bold text-lg">{opportunity.organization}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  <span>{opportunity.location} {opportunity.isRemote ? "(Remote)" : ""}</span>
                </div>
              </div>
            </div>
            
            <div className="lg:col-span-4">
              <Card className="bg-card/50 backdrop-blur border-border/50 overflow-hidden relative">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Your Match Score</div>
                    <Target className="w-5 h-5 text-primary" />
                  </div>
                  
                  <div className="flex items-baseline gap-2 mb-6">
                    <span className={cn("text-6xl font-black tabular-nums tracking-tighter", getScoreColor(matchScore))} data-testid="detail-match-score">
                      {matchScore}%
                    </span>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-muted-foreground">Interview Likelihood</span>
                        <span className="font-bold text-foreground">{interviewLikelihood}%</span>
                      </div>
                      <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${interviewLikelihood}%` }}
                          transition={{ duration: 1, ease: "easeOut" }}
                          className="h-full bg-primary"
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-12 gap-12">
          
          {/* Main Content */}
          <div className="lg:col-span-8 space-y-10">
            {/* Description */}
            <section>
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                <FileTextIcon className="w-6 h-6 text-primary" />
                About the Role
              </h2>
              <div className="prose prose-invert max-w-none text-muted-foreground leading-relaxed text-lg" data-testid="detail-description">
                {opportunity.description}
              </div>
            </section>

            {/* AI Analysis */}
            <section>
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                <Zap className="w-6 h-6 text-accent" />
                AI Match Analysis
              </h2>
              <div className="grid md:grid-cols-2 gap-6">
                <Card className="border-green-500/20 bg-green-500/5">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg text-green-500 flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5" /> Why You're a Fit
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3">
                      {matchReasons.map((reason, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-foreground/80">
                          <div className="w-1.5 h-1.5 rounded-full bg-green-500 mt-1.5 shrink-0" />
                          <span>{reason}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>

                <Card className="border-orange-500/20 bg-orange-500/5">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg text-orange-500 flex items-center gap-2">
                      <AlertCircle className="w-5 h-5" /> Areas to Improve
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3">
                      {gapAreas.map((gap, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-foreground/80">
                          <div className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-1.5 shrink-0" />
                          <span>{gap}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </section>

            {/* Requirements Checklist */}
            <section>
              <h2 className="text-2xl font-bold mb-4">Requirements Checklist</h2>
              <Card className="bg-card">
                <CardContent className="p-0 divide-y divide-border/50">
                  {opportunity.requirements.map((req, i) => {
                    const isMet = checkRequirement(req);
                    
                    return (
                      <div key={i} className="p-4 flex gap-4 items-start hover:bg-muted/30 transition-colors">
                        {isMet ? (
                          <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                        ) : (
                          <AlertCircle className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
                        )}
                        <span className={cn("text-sm", isMet ? "text-foreground" : "text-muted-foreground")}>
                          {req}
                        </span>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            </section>
            
            {/* Skills */}
            <section>
              <h2 className="text-2xl font-bold mb-4">Required Skills</h2>
              <div className="flex flex-wrap gap-2">
                {opportunity.skills.map((skill, i) => {
                  const studentHasSkill = studentProfile?.skills.some(s => s.toLowerCase() === skill.toLowerCase());
                  return (
                    <Badge 
                      key={i} 
                      variant={studentHasSkill ? "default" : "secondary"}
                      className={cn("px-3 py-1.5 text-sm", studentHasSkill && "bg-primary/20 text-primary hover:bg-primary/30 border border-primary/30")}
                    >
                      {skill} {studentHasSkill && <CheckCircle2 className="w-3.5 h-3.5 ml-1 inline-block" />}
                    </Badge>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 space-y-6">
              <Card className="border-border/50 shadow-lg">
                <CardContent className="p-6">
                  <div className="space-y-6">
                    {opportunity.deadline && (
                      <div>
                        <div className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-2">
                          <Calendar className="w-4 h-4" /> Deadline
                        </div>
                        <div className="text-lg font-bold text-foreground">
                          {format(new Date(opportunity.deadline), 'MMMM d, yyyy')}
                        </div>
                      </div>
                    )}
                    
                    {(opportunity.salary || opportunity.amount) && (
                      <div>
                        <div className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-2">
                          <DollarSign className="w-4 h-4" /> Compensation
                        </div>
                        <div className="text-xl font-mono text-green-500 font-bold">
                          {opportunity.salary || opportunity.amount}
                        </div>
                      </div>
                    )}
                    
                    <div>
                      <div className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-2">
                        <Clock className="w-4 h-4" /> Eligibility
                      </div>
                      <div className="space-y-2">
                        {opportunity.minGpa && (
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Min GPA:</span>
                            <span className="font-bold text-foreground">{opportunity.minGpa.toFixed(1)}</span>
                          </div>
                        )}
                        {opportunity.eligibleYears && opportunity.eligibleYears.length > 0 && (
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Years:</span>
                            <span className="font-bold text-foreground capitalize">{opportunity.eligibleYears.join(", ")}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 mt-6 border-t border-border/50 space-y-3">
                    <Button
                      className="w-full font-bold h-12 text-lg btn-glow"
                      data-testid="btn-apply-now"
                      onClick={() => {
                        const url = opportunity.url;
                        if (!url) return;
                        const opened = window.open(url, "_blank", "noopener,noreferrer");
                        if (!opened) {
                          // Popup blocked fallback — navigate top-level
                          window.location.href = url;
                        }
                      }}
                    >
                      Apply Now <ExternalLink className="w-5 h-5 ml-2" />
                    </Button>
                    {opportunity.url && (
                      <p className="text-xs text-muted-foreground text-center break-all">
                        <span className="opacity-50">Direct link: </span>
                        <a
                          href={opportunity.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline underline-offset-2 opacity-60 hover:opacity-100 transition-opacity"
                        >
                          {opportunity.url.replace(/\?.*/, "")}
                        </a>
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

function FileTextIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" x2="8" y1="13" y2="13" />
      <line x1="16" x2="8" y1="17" y2="17" />
      <line x1="10" x2="8" y1="9" y2="9" />
    </svg>
  )
}

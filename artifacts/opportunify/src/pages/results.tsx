import { Layout } from "@/components/layout";
import { useAppContext } from "@/context/AppContext";
import { Link, useLocation } from "wouter";
import { OpportunityCard } from "@/components/opportunity-card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, SlidersHorizontal, Info } from "lucide-react";
import { useState, useEffect } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";
import { useSaveOpportunity, useUnsaveOpportunity, useGetSavedOpportunities, getGetSavedOpportunitiesQueryKey } from "@workspace/api-client-react";
import { toast } from "sonner";
import { SaveOpportunityRequestOpportunityType } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

type SortOption = "matchDesc" | "matchAsc" | "deadline" | "competitiveness";

export default function Results() {
  const { searchResult, studentProfile, sessionId } = useAppContext();
  const [, setLocation] = useLocation();
  const [filter, setFilter] = useState<string>("all");
  const [sort, setSort] = useState<SortOption>("matchDesc");
  
  const queryClient = useQueryClient();
  const saveMutation = useSaveOpportunity();
  const unsaveMutation = useUnsaveOpportunity();

  const { data: savedOpps } = useGetSavedOpportunities(
    { sessionId },
    { query: { enabled: !!sessionId } }
  );

  // Redirect if no search results (use effect to avoid side-effect during render)
  useEffect(() => {
    if (!searchResult || !studentProfile) {
      setLocation("/");
    }
  }, [searchResult, studentProfile]);

  if (!searchResult || !studentProfile) {
    return null;
  }

  const isSaved = (id: string) => savedOpps?.some(s => s.opportunityId === id) ?? false;
  const getSavedRecord = (id: string) => savedOpps?.find(s => s.opportunityId === id);

  const handleSave = (id: string, type: string, title: string, organization: string) => {
    saveMutation.mutate({
      data: {
        sessionId,
        opportunityId: id,
        opportunityType: type as SaveOpportunityRequestOpportunityType,
        title,
        organization
      }
    }, {
      onSuccess: () => {
        toast.success("Opportunity saved to your list!");
        queryClient.invalidateQueries({ queryKey: getGetSavedOpportunitiesQueryKey({ sessionId }) });
      },
      onError: () => {
        toast.error("Failed to save opportunity.");
      }
    });
  };

  const handleUnsave = (opportunityId: string) => {
    const record = getSavedRecord(opportunityId);
    if (!record) return;
    unsaveMutation.mutate({ id: record.id }, {
      onSuccess: () => {
        toast.success("Removed from saved list");
        queryClient.invalidateQueries({ queryKey: getGetSavedOpportunitiesQueryKey({ sessionId }) });
      },
      onError: () => {
        toast.error("Failed to remove opportunity");
      }
    });
  };

  const compWeight = {
    low: 1,
    medium: 2,
    high: 3,
    very_high: 4
  };

  const filteredAndSorted = searchResult.opportunities
    .filter(opp => {
      if (filter === "all") return true;
      return opp.type === filter;
    })
    .sort((a, b) => {
      switch (sort) {
        case "matchDesc": return b.matchScore - a.matchScore;
        case "matchAsc": return a.matchScore - b.matchScore;
        case "deadline": 
          if (!a.deadline) return 1;
          if (!b.deadline) return -1;
          return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
        case "competitiveness":
          return compWeight[a.competitiveness as keyof typeof compWeight] - compWeight[b.competitiveness as keyof typeof compWeight];
        default: return 0;
      }
    });

  return (
    <Layout>
      <div className="relative bg-muted/5 border-b border-primary/10 py-10 overflow-hidden">
        <div className="absolute inset-0 dot-grid opacity-25 pointer-events-none" />
        <div className="absolute -top-1/2 right-[-8%] w-[550px] h-[550px] bg-primary/7 rounded-full blur-[130px] orb-a pointer-events-none" />
        <div className="absolute -bottom-1/2 left-[5%] w-[450px] h-[450px] bg-accent/6 rounded-full blur-[110px] orb-c pointer-events-none" />
        <div className="container mx-auto px-4 relative">
          <Button variant="ghost" size="sm" asChild className="mb-6 -ml-3 text-muted-foreground hover:text-foreground">
            <Link href="/" data-testid="link-back-home">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Profile
            </Link>
          </Button>

          <div className="grid md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-8">
              <h1 className="text-4xl lg:text-5xl font-black tracking-tight mb-4">
                Found{" "}
                <span className="gradient-text-animated tabular-nums">{searchResult.totalFound}</span>
                {" "}Matches
              </h1>
              <div className="flex flex-wrap gap-2">
                {studentProfile.skills.slice(0, 5).map(skill => (
                  <span key={skill} className="px-2.5 py-1 rounded-full bg-secondary text-secondary-foreground text-xs font-bold tracking-wider uppercase border border-border/50">
                    {skill}
                  </span>
                ))}
                {studentProfile.skills.length > 5 && (
                  <span className="px-2.5 py-1 rounded-full bg-muted text-muted-foreground text-xs font-bold tracking-wider uppercase">
                    +{studentProfile.skills.length - 5} more
                  </span>
                )}
              </div>
            </div>
            
            <div className="md:col-span-4">
              <Card className="bg-card/70 backdrop-blur-xl border-primary/20 card-premium relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/6 to-transparent pointer-events-none" />
                <CardContent className="p-4 flex items-center justify-between relative">
                  <div>
                    <div className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-1">Profile Strength</div>
                    <div className="text-3xl font-black text-neon-cyan stat-neon">{searchResult.profileStrength}%</div>
                  </div>
                  <div className="w-16 h-16 rounded-full border-4 border-muted flex items-center justify-center relative">
                     <svg className="absolute inset-0 w-full h-full -rotate-90">
                       <circle
                         cx="32"
                         cy="32"
                         r="28"
                         fill="none"
                         stroke="hsl(var(--primary))"
                         strokeWidth="4"
                         strokeDasharray={`${(searchResult.profileStrength / 100) * 176} 176`}
                         className="transition-all duration-1000 ease-out"
                       />
                     </svg>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
          
          {searchResult.profileInsights && searchResult.profileInsights.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 bg-primary/5 border border-primary/20 rounded-xl p-4 flex gap-3 items-start card-premium"
            >
              <Info className="w-5 h-5 text-primary shrink-0 mt-0.5 drop-shadow-[0_0_5px_hsl(var(--primary))]" />
              <div>
                <h4 className="font-black text-primary mb-1 uppercase tracking-widest text-xs">Intelligence Report</h4>
                <ul className="text-sm text-foreground/65 space-y-1 list-disc pl-4">
                  {searchResult.profileInsights.map((insight, i) => (
                    <li key={i}>{insight}</li>
                  ))}
                </ul>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <Tabs defaultValue="all" value={filter} onValueChange={setFilter} className="w-full sm:w-auto">
            <TabsList className="bg-muted/50 border border-border/50 p-1 h-auto">
              <TabsTrigger value="all" className="px-4 py-2 font-bold uppercase tracking-wider text-xs data-[state=active]:bg-background data-[state=active]:text-foreground" data-testid="tab-all">All</TabsTrigger>
              <TabsTrigger value="internship" className="px-4 py-2 font-bold uppercase tracking-wider text-xs data-[state=active]:bg-background data-[state=active]:text-foreground" data-testid="tab-internships">Internships</TabsTrigger>
              <TabsTrigger value="scholarship" className="px-4 py-2 font-bold uppercase tracking-wider text-xs data-[state=active]:bg-background data-[state=active]:text-foreground" data-testid="tab-scholarships">Scholarships</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <SlidersHorizontal className="w-4 h-4 text-muted-foreground" />
            <Select value={sort} onValueChange={(val: SortOption) => setSort(val)}>
              <SelectTrigger className="w-[180px] bg-background border-border/50 font-medium" data-testid="select-sort">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="matchDesc">Highest Match</SelectItem>
                <SelectItem value="matchAsc">Lowest Match</SelectItem>
                <SelectItem value="competitiveness">Least Competitive</SelectItem>
                <SelectItem value="deadline">Deadline (Soonest)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {filteredAndSorted.length === 0 ? (
          <div className="text-center py-24 bg-card/30 rounded-xl border border-dashed border-border/50">
            <div className="text-muted-foreground mb-2">No opportunities found for this filter.</div>
            <Button variant="link" onClick={() => setFilter('all')}>View all results</Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredAndSorted.map((opp, index) => (
              <OpportunityCard 
                key={opp.id} 
                opportunity={opp} 
                index={index} 
                onSave={handleSave}
                onUnsave={handleUnsave}
                isSaved={isSaved(opp.id)}
              />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}

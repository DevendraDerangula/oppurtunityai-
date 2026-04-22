import { Layout } from "@/components/layout";
import { useGetSavedOpportunities, useUnsaveOpportunity, getGetSavedOpportunitiesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAppContext } from "@/context/AppContext";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Bookmark, Building2, Calendar, ArrowRight, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

export default function Saved() {
  const { sessionId } = useAppContext();
  const queryClient = useQueryClient();
  
  const { data: savedOpps, isLoading } = useGetSavedOpportunities(
    { sessionId },
    { query: { enabled: !!sessionId } }
  );

  const unsaveMutation = useUnsaveOpportunity();

  const handleUnsave = (id: number) => {
    unsaveMutation.mutate({ id }, {
      onSuccess: () => {
        toast.success("Removed from saved list");
        queryClient.invalidateQueries({ queryKey: getGetSavedOpportunitiesQueryKey({ sessionId }) });
      },
      onError: () => toast.error("Failed to remove opportunity")
    });
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12">
        <div className="mb-10 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-black tracking-tight mb-2 flex items-center gap-3">
              <Bookmark className="w-8 h-8 text-primary fill-primary/20" />
              Saved Opportunities
            </h1>
            <p className="text-lg text-muted-foreground">
              Your shortlisted internships and scholarships.
            </p>
          </div>
          
          {savedOpps && savedOpps.length > 0 && (
            <Badge variant="secondary" className="text-lg px-4 py-1">
              <span className="font-black tabular-nums mr-1">{savedOpps.length}</span> Saved
            </Badge>
          )}
        </div>

        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => (
              <Skeleton key={i} className="h-48 w-full rounded-xl" />
            ))}
          </div>
        ) : !savedOpps || savedOpps.length === 0 ? (
          <div className="text-center py-24 bg-card/30 rounded-xl border border-dashed border-border/50 max-w-2xl mx-auto">
            <Bookmark className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">No saved opportunities</h3>
            <p className="text-muted-foreground mb-6">
              Run a profile search and bookmark opportunities you want to track here.
            </p>
            <Button asChild>
              <Link href="/">Search Opportunities</Link>
            </Button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {savedOpps.map((opp, index) => (
              <motion.div
                key={opp.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
              >
                <Card className="h-full flex flex-col group hover:border-primary/50 transition-colors bg-card hover:bg-card/80 border-border/50">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start mb-2">
                      <Badge variant={opp.opportunityType === 'internship' ? 'default' : 'secondary'} className="uppercase text-[10px] tracking-wider font-bold">
                        {opp.opportunityType}
                      </Badge>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 -mt-2 -mr-2"
                        onClick={() => handleUnsave(opp.id)}
                        data-testid={`btn-unsave-${opp.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                    <CardTitle className="text-lg font-bold leading-tight group-hover:text-primary transition-colors line-clamp-2" data-testid={`saved-title-${opp.id}`}>
                      {opp.title}
                    </CardTitle>
                  </CardHeader>
                  
                  <CardContent className="pb-4 flex-1">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                      <Building2 className="w-4 h-4 shrink-0" />
                      <span className="font-medium text-foreground/80 line-clamp-1">{opp.organization}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Calendar className="w-3.5 h-3.5 shrink-0" />
                      <span>Saved {format(new Date(opp.savedAt), 'MMM d, yyyy')}</span>
                    </div>
                  </CardContent>
                  
                  <CardFooter className="pt-0">
                    <Button asChild variant="secondary" className="w-full font-bold group/btn">
                      <Link href={`/opportunity/${opp.opportunityId}`} data-testid={`link-saved-detail-${opp.id}`}>
                        View Details 
                        <ArrowRight className="ml-2 w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                      </Link>
                    </Button>
                  </CardFooter>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}

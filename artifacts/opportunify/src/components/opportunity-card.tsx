import { Link } from "wouter";
import { Opportunity } from "@workspace/api-client-react/src/generated/api.schemas";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Building2, MapPin, Calendar, DollarSign, Clock, ArrowRight, AlertCircle, CheckCircle2, Bookmark } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";

interface OpportunityCardProps {
  opportunity: Opportunity;
  index?: number;
  onSave?: (id: string, type: string, title: string, org: string) => void;
  onUnsave?: (id: string) => void;
  isSaved?: boolean;
}

export function OpportunityCard({ opportunity, index = 0, onSave, onUnsave, isSaved }: OpportunityCardProps) {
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

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
    >
      <Card className="h-full flex flex-col group hover:border-primary/50 transition-colors bg-card hover:bg-card/80 border-border/50 relative overflow-hidden">
        {/* Neon accent bar based on match score */}
        <div 
          className="absolute top-0 left-0 h-1 w-full"
          style={{
            background: `linear-gradient(90deg, hsl(var(--primary)) ${opportunity.matchScore}%, transparent ${opportunity.matchScore}%)`,
            opacity: 0.8
          }}
        />
        
        <CardHeader className="pb-3 relative">
          <div className="flex justify-between items-start mb-2 gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge variant={opportunity.type === 'internship' ? 'default' : 'secondary'} className="uppercase text-[10px] tracking-wider font-bold">
                  {opportunity.type}
                </Badge>
                <Badge variant="outline" className={cn("uppercase text-[10px] tracking-wider font-bold", compColorMap[opportunity.competitiveness])}>
                  {opportunity.competitiveness.replace('_', ' ')} COMP
                </Badge>
                {opportunity.isRemote && (
                  <Badge variant="outline" className="border-primary/30 text-primary uppercase text-[10px] tracking-wider font-bold">
                    Remote
                  </Badge>
                )}
              </div>
              <CardTitle className="text-xl font-bold leading-tight group-hover:text-primary transition-colors line-clamp-2" data-testid={`card-title-${opportunity.id}`}>
                {opportunity.title}
              </CardTitle>
            </div>
            
            <div className="flex flex-col items-end shrink-0">
              <div className={cn("text-3xl font-black tabular-nums tracking-tighter", getScoreColor(opportunity.matchScore))}>
                {opportunity.matchScore}%
              </div>
              <div className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Match</div>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground mt-2">
            <div className="flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5" />
              <span className="font-medium text-foreground/80">{opportunity.organization}</span>
            </div>
            <div className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              <span>{opportunity.location}</span>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="pb-4 flex-1">
          <div className="grid grid-cols-2 gap-y-2 gap-x-4 mb-4 text-sm bg-muted/30 rounded-md p-3 border border-border/40">
            {opportunity.deadline && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="w-3.5 h-3.5" />
                <span className="font-medium text-foreground">
                  {format(new Date(opportunity.deadline), 'MMM d, yyyy')}
                </span>
              </div>
            )}
            
            {(opportunity.salary || opportunity.amount) && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <DollarSign className="w-3.5 h-3.5" />
                <span className="font-medium text-green-500 font-mono">
                  {opportunity.salary || opportunity.amount}
                </span>
              </div>
            )}
            
            <div className="flex items-center gap-2 text-muted-foreground col-span-2">
              <Clock className="w-3.5 h-3.5" />
              <span>Interview Chance: <span className="font-bold text-foreground">{opportunity.interviewLikelihood}%</span></span>
            </div>
          </div>
          
          {opportunity.matchReasons && opportunity.matchReasons.length > 0 && (
            <div className="mb-3">
              <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Why it matches</div>
              <ul className="space-y-1">
                {opportunity.matchReasons.slice(0, 2).map((r, i) => (
                  <li key={i} className="text-sm flex items-start gap-1.5 text-foreground/80">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary mt-0.5 shrink-0" />
                    <span className="line-clamp-1">{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          
          {opportunity.gapAreas && opportunity.gapAreas.length > 0 && (
            <div>
              <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Gap Areas</div>
              <ul className="space-y-1">
                {opportunity.gapAreas.slice(0, 1).map((g, i) => (
                  <li key={i} className="text-sm flex items-start gap-1.5 text-foreground/80">
                    <AlertCircle className="w-3.5 h-3.5 text-orange-500 mt-0.5 shrink-0" />
                    <span className="line-clamp-1">{g}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
        
        <CardFooter className="pt-0 flex gap-2">
          <Button asChild variant="default" className="w-full font-bold group/btn">
            <Link href={`/opportunity/${opportunity.id}`} data-testid={`link-details-${opportunity.id}`}>
              View Intel 
              <ArrowRight className="ml-2 w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
            </Link>
          </Button>
          {(onSave || onUnsave) && (
             <Button 
               variant={isSaved ? "secondary" : "outline"} 
               className={cn("px-3", isSaved && "text-primary border-primary/50")}
               onClick={() => {
                 if (isSaved && onUnsave) {
                   onUnsave(opportunity.id);
                 } else if (!isSaved && onSave) {
                   onSave(opportunity.id, opportunity.type, opportunity.title, opportunity.organization);
                 }
               }}
               data-testid={`btn-save-${opportunity.id}`}
             >
               <Bookmark className={cn("w-4 h-4", isSaved && "fill-primary")} />
             </Button>
          )}
        </CardFooter>
      </Card>
    </motion.div>
  );
}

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

function ScoreRing({ score }: { score: number }) {
  const r = 21;
  const circ = 2 * Math.PI * r;
  const filled = Math.max(0, Math.min(score, 100)) / 100 * circ;

  const color =
    score >= 80 ? "#22c55e" :
    score >= 60 ? "hsl(190 90% 55%)" :
    score >= 40 ? "#f97316" :
    "#ef4444";

  return (
    <div className="relative shrink-0 w-[76px] h-[76px]">
      <svg viewBox="0 0 50 50" className="w-full h-full -rotate-90">
        <circle
          cx="25" cy="25" r={r}
          fill="none"
          stroke="hsl(var(--border))"
          strokeWidth="2.5"
        />
        <circle
          cx="25" cy="25" r={r}
          fill="none"
          stroke={color}
          strokeWidth="2.5"
          strokeDasharray={`${filled} ${circ}`}
          strokeLinecap="round"
          style={{
            filter: `drop-shadow(0 0 5px ${color}) drop-shadow(0 0 10px ${color}88)`,
            transition: "stroke-dasharray 0.8s ease",
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className="text-[15px] font-black tabular-nums leading-none"
          style={{ color, filter: `drop-shadow(0 0 4px ${color}bb)` }}
        >
          {score}%
        </span>
        <span className="text-[8px] uppercase tracking-widest font-bold text-muted-foreground mt-0.5">
          Match
        </span>
      </div>
    </div>
  );
}

export function OpportunityCard({ opportunity, index = 0, onSave, onUnsave, isSaved }: OpportunityCardProps) {
  const compColorMap: Record<string, string> = {
    low: "bg-green-500/10 text-green-400 border-green-500/25",
    medium: "bg-blue-500/10 text-blue-400 border-blue-500/25",
    high: "bg-orange-500/10 text-orange-400 border-orange-500/25",
    very_high: "bg-red-500/10 text-red-400 border-red-500/25",
  };

  const isLive = opportunity.id.startsWith("az-");
  const matchScore = opportunity.matchScore ?? 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.04, ease: "easeOut" }}
      className="h-full"
    >
      <Card
        className={cn(
          "h-full flex flex-col group card-premium relative overflow-hidden",
          "bg-card/70 backdrop-blur-md border-border/40"
        )}
      >
        {/* Animated progress bar at top */}
        <div
          className="absolute top-0 left-0 right-0 h-[3px] z-10"
          style={{
            background: `linear-gradient(90deg, ${
              matchScore >= 80 ? "#22c55e" :
              matchScore >= 60 ? "hsl(190 90% 55%)" :
              matchScore >= 40 ? "#f97316" :
              "#ef4444"
            } ${matchScore}%, hsl(var(--border)) ${matchScore}%)`,
            boxShadow: matchScore > 50
              ? `0 0 10px ${matchScore >= 80 ? "#22c55e88" : "hsl(190 90% 55% / 0.4)"}`
              : undefined,
          }}
        />

        {/* Hover inner glow */}
        <div className="absolute inset-0 bg-gradient-to-b from-primary/4 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

        <CardHeader className="pb-3 pt-5 relative z-10">
          <div className="flex justify-between items-start gap-2">
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
                <Badge
                  variant={opportunity.type === "internship" ? "default" : "secondary"}
                  className="uppercase text-[9px] tracking-widest font-black px-2 py-0.5"
                >
                  {opportunity.type}
                </Badge>
                <Badge
                  variant="outline"
                  className={cn(
                    "uppercase text-[9px] tracking-widest font-black px-2 py-0.5",
                    compColorMap[opportunity.competitiveness]
                  )}
                >
                  {opportunity.competitiveness.replace("_", " ")}
                </Badge>
                {opportunity.isRemote && (
                  <Badge
                    variant="outline"
                    className="border-primary/30 text-primary bg-primary/5 uppercase text-[9px] tracking-widest font-black px-2 py-0.5"
                  >
                    Remote
                  </Badge>
                )}
                {isLive && (
                  <Badge
                    variant="outline"
                    className="border-green-500/30 text-green-400 bg-green-500/5 uppercase text-[9px] tracking-widest font-black px-2 py-0.5"
                  >
                    <span className="w-1.5 h-1.5 bg-green-400 rounded-full mr-1 animate-pulse inline-block" />
                    Live
                  </Badge>
                )}
              </div>

              <CardTitle
                className="text-sm font-bold leading-snug group-hover:text-primary transition-colors duration-200 line-clamp-2"
                data-testid={`card-title-${opportunity.id}`}
              >
                {opportunity.title}
              </CardTitle>
            </div>

            <ScoreRing score={matchScore} />
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground mt-1">
            <div className="flex items-center gap-1">
              <Building2 className="w-3 h-3 shrink-0" />
              <span className="font-semibold text-foreground/80 truncate max-w-[110px]">
                {opportunity.organization}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <MapPin className="w-3 h-3 shrink-0" />
              <span className="truncate max-w-[100px]">{opportunity.location}</span>
            </div>
          </div>
        </CardHeader>

        <CardContent className="pb-4 flex-1 relative z-10">
          <div className="grid grid-cols-2 gap-y-1.5 gap-x-3 mb-4 text-xs bg-muted/15 rounded-lg p-3 border border-border/25">
            {opportunity.deadline && (
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <Calendar className="w-3 h-3 shrink-0" />
                <span className="font-semibold text-foreground truncate">
                  {format(new Date(opportunity.deadline), "MMM d, yyyy")}
                </span>
              </div>
            )}

            {(opportunity.salary || opportunity.amount) && (
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <DollarSign className="w-3 h-3 shrink-0" />
                <span className="font-black text-green-400 font-mono truncate">
                  {opportunity.salary || opportunity.amount}
                </span>
              </div>
            )}

            <div className="flex items-center gap-1.5 text-muted-foreground col-span-2">
              <Clock className="w-3 h-3 shrink-0" />
              <span>
                Interview Chance:{" "}
                <span className="font-black text-foreground">{opportunity.interviewLikelihood}%</span>
              </span>
            </div>
          </div>

          {opportunity.matchReasons && opportunity.matchReasons.length > 0 && (
            <div className="mb-3">
              <div className="text-[10px] font-black text-primary/70 mb-1.5 uppercase tracking-widest flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-primary" />
                Why it matches
              </div>
              <ul className="space-y-1">
                {opportunity.matchReasons.slice(0, 2).map((r, i) => (
                  <li key={i} className="text-xs flex items-start gap-1.5 text-foreground/70">
                    <span className="w-1 h-1 rounded-full bg-primary mt-1.5 shrink-0 shadow-[0_0_4px_hsl(var(--primary))]" />
                    <span className="line-clamp-1">{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {opportunity.gapAreas && opportunity.gapAreas.length > 0 && (
            <div>
              <div className="text-[10px] font-black text-orange-500/70 mb-1.5 uppercase tracking-widest flex items-center gap-1">
                <AlertCircle className="w-3 h-3 text-orange-500" />
                Gap Areas
              </div>
              <ul className="space-y-1">
                {opportunity.gapAreas.slice(0, 1).map((g, i) => (
                  <li key={i} className="text-xs flex items-start gap-1.5 text-foreground/70">
                    <span className="w-1 h-1 rounded-full bg-orange-500 mt-1.5 shrink-0" />
                    <span className="line-clamp-1">{g}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>

        <CardFooter className="pt-0 flex gap-2 relative z-10">
          <Button
            asChild
            variant="default"
            className="w-full font-bold group/btn btn-glow text-sm h-9"
          >
            <Link
              href={`/opportunity/${opportunity.id}`}
              data-testid={`link-details-${opportunity.id}`}
            >
              View Intel
              <ArrowRight className="ml-1.5 w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
            </Link>
          </Button>
          {(onSave || onUnsave) && (
            <Button
              variant={isSaved ? "secondary" : "outline"}
              className={cn(
                "px-3 h-9 transition-all",
                isSaved && "text-primary border-primary/40 shadow-[0_0_12px_hsl(var(--primary)/0.3)]"
              )}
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

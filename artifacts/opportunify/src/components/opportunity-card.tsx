import { Link } from "wouter";
import { Opportunity } from "@workspace/api-client-react/src/generated/api.schemas";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, MapPin, Calendar, DollarSign, Clock, ArrowRight, AlertCircle, CheckCircle2, Bookmark } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { useState } from "react";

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
    score >= 40 ? "#f97316" : "#ef4444";

  return (
    <div className="relative shrink-0 w-[72px] h-[72px]">
      <svg viewBox="0 0 50 50" className="w-full h-full -rotate-90">
        <circle cx="25" cy="25" r={r} fill="none" stroke="hsl(var(--border))" strokeWidth="2.5" />
        <circle
          cx="25" cy="25" r={r} fill="none" stroke={color} strokeWidth="2.5"
          strokeDasharray={`${filled} ${circ}`} strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 6px ${color}) drop-shadow(0 0 12px ${color}88)` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[15px] font-black tabular-nums leading-none" style={{ color, filter: `drop-shadow(0 0 5px ${color}aa)` }}>
          {score}%
        </span>
        <span className="text-[8px] uppercase tracking-widest font-bold text-muted-foreground mt-0.5">Match</span>
      </div>
    </div>
  );
}

const compColor: Record<string, string> = {
  low: "bg-green-500/10 text-green-400 border-green-500/20",
  medium: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  high: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  very_high: "bg-red-500/10 text-red-400 border-red-500/20",
};

export function OpportunityCard({ opportunity, index = 0, onSave, onUnsave, isSaved }: OpportunityCardProps) {
  const score = opportunity.matchScore ?? 0;
  const isLive = opportunity.id.startsWith("az-");

  // 3-D tilt
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [10, -10]), { stiffness: 280, damping: 25 });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-10, 10]), { stiffness: 280, damping: 25 });

  // Mouse-tracking shine
  const [glowPos, setGlowPos] = useState({ x: 50, y: 50 });
  const [hovered, setHovered] = useState(false);

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - r.left - r.width / 2) / r.width);
    mouseY.set((e.clientY - r.top - r.height / 2) / r.height);
    setGlowPos({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };
  const onMouseLeave = () => { mouseX.set(0); mouseY.set(0); setHovered(false); };
  const onMouseEnter = () => setHovered(true);

  const scoreColor =
    score >= 80 ? "#22c55e" :
    score >= 60 ? "hsl(190 90% 55%)" :
    score >= 40 ? "#f97316" : "#ef4444";

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.04, ease: [0.215, 0.61, 0.355, 1] }}
      style={{ rotateX, rotateY, transformPerspective: 1100, transformStyle: "preserve-3d" }}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      onMouseEnter={onMouseEnter}
      className="h-full"
    >
      <Card className="h-full flex flex-col relative overflow-hidden border-border/30 bg-[hsl(230_40%_5%/0.85)] backdrop-blur-lg transition-all duration-300 group"
        style={{
          boxShadow: hovered
            ? `0 0 0 1px hsl(var(--primary) / 0.35), 0 0 30px hsl(var(--primary) / 0.18), 0 25px 60px rgba(0,0,0,0.55)`
            : "0 4px 20px rgba(0,0,0,0.3)",
        }}
      >
        {/* Mouse-follow shine */}
        <div
          className="absolute inset-0 pointer-events-none z-10 transition-opacity duration-300 rounded-[inherit]"
          style={{
            opacity: hovered ? 1 : 0,
            background: `radial-gradient(220px circle at ${glowPos.x}% ${glowPos.y}%, hsl(var(--primary) / 0.12), transparent 70%)`,
          }}
        />

        {/* Progress bar */}
        <div className="absolute top-0 left-0 right-0 h-[3px] z-20"
          style={{
            background: `linear-gradient(90deg, ${scoreColor} ${score}%, hsl(var(--border)) ${score}%)`,
            boxShadow: score > 50 ? `0 0 12px ${scoreColor}88` : undefined,
          }}
        />

        <CardHeader className="pb-3 pt-5 relative z-10">
          <div className="flex justify-between items-start gap-2">
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap gap-1.5 mb-2.5">
                <span className={cn("text-[9px] uppercase tracking-widest font-black px-2 py-0.5 rounded-full border",
                  opportunity.type === "internship"
                    ? "bg-primary/15 text-primary border-primary/25"
                    : "bg-accent/15 text-accent border-accent/25"
                )}>
                  {opportunity.type}
                </span>
                <span className={cn("text-[9px] uppercase tracking-widest font-black px-2 py-0.5 rounded-full border", compColor[opportunity.competitiveness])}>
                  {opportunity.competitiveness.replace("_", " ")}
                </span>
                {opportunity.isRemote && (
                  <span className="text-[9px] uppercase tracking-widest font-black px-2 py-0.5 rounded-full border border-primary/25 bg-primary/8 text-primary">
                    Remote
                  </span>
                )}
                {isLive && (
                  <span className="inline-flex items-center text-[9px] uppercase tracking-widest font-black px-2 py-0.5 rounded-full border border-green-500/25 bg-green-500/8 text-green-400">
                    <span className="w-1.5 h-1.5 bg-green-400 rounded-full mr-1 animate-pulse" />
                    Live
                  </span>
                )}
              </div>
              <CardTitle className="text-sm font-bold leading-snug line-clamp-2 group-hover:text-primary transition-colors duration-200" data-testid={`card-title-${opportunity.id}`}>
                {opportunity.title}
              </CardTitle>
            </div>
            <ScoreRing score={score} />
          </div>

          <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground mt-1.5">
            <span className="flex items-center gap-1">
              <Building2 className="w-3 h-3" />
              <span className="font-semibold text-foreground/75 truncate max-w-[110px]">{opportunity.organization}</span>
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              <span className="truncate max-w-[100px]">{opportunity.location}</span>
            </span>
          </div>
        </CardHeader>

        <CardContent className="pb-4 flex-1 relative z-10">
          <div className="bg-white/[0.03] border border-white/5 rounded-lg p-3 mb-4 grid grid-cols-2 gap-y-2 gap-x-3 text-xs">
            {opportunity.deadline && (
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Calendar className="w-3 h-3" />
                <span className="text-foreground font-semibold">{format(new Date(opportunity.deadline), "MMM d, yyyy")}</span>
              </span>
            )}
            {(opportunity.salary || opportunity.amount) && (
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <DollarSign className="w-3 h-3" />
                <span className="text-green-400 font-black font-mono">{opportunity.salary || opportunity.amount}</span>
              </span>
            )}
            <span className="flex items-center gap-1.5 text-muted-foreground col-span-2">
              <Clock className="w-3 h-3" />
              Interview Chance: <span className="text-foreground font-black ml-1">{opportunity.interviewLikelihood}%</span>
            </span>
          </div>

          {opportunity.matchReasons && opportunity.matchReasons.length > 0 && (
            <div className="mb-3">
              <p className="text-[9px] font-black text-primary/60 uppercase tracking-widest mb-1.5 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-primary" /> Why it matches
              </p>
              <ul className="space-y-1">
                {opportunity.matchReasons.slice(0, 2).map((r, i) => (
                  <li key={i} className="text-xs flex gap-1.5 text-foreground/65">
                    <span className="w-1 h-1 rounded-full bg-primary mt-1.5 shrink-0 shadow-[0_0_4px_hsl(var(--primary))]" />
                    <span className="line-clamp-1">{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {opportunity.gapAreas && opportunity.gapAreas.length > 0 && (
            <div>
              <p className="text-[9px] font-black text-orange-500/60 uppercase tracking-widest mb-1.5 flex items-center gap-1">
                <AlertCircle className="w-3 h-3 text-orange-500" /> Gap Areas
              </p>
              <ul className="space-y-1">
                {opportunity.gapAreas.slice(0, 1).map((g, i) => (
                  <li key={i} className="text-xs flex gap-1.5 text-foreground/65">
                    <span className="w-1 h-1 rounded-full bg-orange-500 mt-1.5 shrink-0" />
                    <span className="line-clamp-1">{g}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>

        <CardFooter className="pt-0 flex gap-2 relative z-10">
          <Button asChild variant="default" className="w-full font-bold group/btn btn-glow h-9 text-sm">
            <Link href={`/opportunity/${opportunity.id}`} data-testid={`link-details-${opportunity.id}`}>
              View Intel
              <ArrowRight className="ml-1.5 w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
            </Link>
          </Button>
          {(onSave || onUnsave) && (
            <Button
              variant={isSaved ? "secondary" : "outline"}
              className={cn("px-3 h-9 transition-all", isSaved && "text-primary border-primary/40 shadow-[0_0_14px_hsl(var(--primary)/0.35)]")}
              onClick={() => isSaved && onUnsave ? onUnsave(opportunity.id) : onSave?.(opportunity.id, opportunity.type, opportunity.title, opportunity.organization)}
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

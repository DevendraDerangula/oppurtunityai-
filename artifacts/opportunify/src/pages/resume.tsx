import { Layout } from "@/components/layout";
import { useState } from "react";
import { useAnalyzeResume } from "@workspace/api-client-react";
import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { FileText, Target, Loader2, CheckCircle2, AlertCircle, Zap, TrendingUp, AlertTriangle, Info } from "lucide-react";
import { ResumeAnalysis } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";

export default function Resume() {
  const { studentProfile } = useAppContext();
  const [resumeText, setResumeText] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);

  const analyzeMutation = useAnalyzeResume();

  const handleAnalyze = () => {
    if (!resumeText.trim()) return;

    analyzeMutation.mutate(
      {
        data: {
          resumeText,
          targetRole: targetRole || undefined,
          studentProfile: studentProfile || undefined,
        },
      },
      {
        onSuccess: (data) => {
          setAnalysis(data);
        },
      }
    );
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "critical": return "text-red-500 border-red-500/20 bg-red-500/10";
      case "high": return "text-orange-500 border-orange-500/20 bg-orange-500/10";
      case "medium": return "text-yellow-500 border-yellow-500/20 bg-yellow-500/10";
      case "low": return "text-blue-500 border-blue-500/20 bg-blue-500/10";
      default: return "text-muted-foreground border-border bg-muted/20";
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case "critical": return <AlertCircle className="w-4 h-4" />;
      case "high": return <AlertTriangle className="w-4 h-4" />;
      case "medium": return <TrendingUp className="w-4 h-4" />;
      case "low": return <Info className="w-4 h-4" />;
      default: return <Info className="w-4 h-4" />;
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-500";
    if (score >= 60) return "text-primary";
    if (score >= 40) return "text-orange-500";
    return "text-red-500";
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12">
        <div className="mb-10">
          <h1 className="text-4xl font-black tracking-tight mb-4 flex items-center gap-3">
            <FileText className="w-8 h-8 text-primary" />
            Resume Intelligence
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl">
            Paste your resume text to get an instant ATS compatibility score and actionable feedback based on real recruiter data.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-6">
            <Card className="bg-card/50 backdrop-blur border-border/50 shadow-xl">
              <CardHeader>
                <CardTitle>Input Data</CardTitle>
                <CardDescription>Paste your raw resume text below</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-foreground/80 flex items-center gap-2">
                    <Target className="w-4 h-4 text-primary" /> Target Role (Optional)
                  </label>
                  <Input 
                    placeholder="e.g. Software Engineering Intern" 
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    data-testid="input-target-role"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-foreground/80 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-primary" /> Resume Content
                  </label>
                  <Textarea 
                    placeholder="Paste your full resume text here..." 
                    className="min-h-[300px] font-mono text-sm resize-y"
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                    data-testid="textarea-resume"
                  />
                </div>

                <Button 
                  className="w-full font-bold h-12 text-lg" 
                  onClick={handleAnalyze}
                  disabled={!resumeText.trim() || analyzeMutation.isPending}
                  data-testid="btn-analyze"
                >
                  {analyzeMutation.isPending ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Scanning...
                    </>
                  ) : (
                    <>
                      <Zap className="w-5 h-5 mr-2" />
                      Run Analysis
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-7">
            {analysis ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="space-y-6"
              >
                {/* Score Header */}
                <Card className="bg-card/50 backdrop-blur border-border/50 shadow-xl overflow-hidden relative">
                  <div 
                    className="absolute top-0 left-0 h-1 w-full"
                    style={{
                      background: `linear-gradient(90deg, hsl(var(--primary)) ${analysis.atsScore}%, transparent ${analysis.atsScore}%)`,
                    }}
                  />
                  <CardContent className="p-8">
                    <div className="grid md:grid-cols-2 gap-8 items-center">
                      <div>
                        <div className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-2">Overall ATS Score</div>
                        <div className="flex items-baseline gap-2 mb-4">
                          <span className={cn("text-7xl font-black tabular-nums tracking-tighter", getScoreColor(analysis.atsScore))} data-testid="text-ats-score">
                            {analysis.atsScore}
                          </span>
                          <span className="text-xl text-muted-foreground font-bold">/ 100</span>
                        </div>
                        <Badge 
                          variant={analysis.isAtsFriendly ? "default" : "destructive"} 
                          className="uppercase tracking-wider font-bold"
                          data-testid="badge-ats-friendly"
                        >
                          {analysis.isAtsFriendly ? "ATS Friendly" : "Needs Formatting"}
                        </Badge>
                      </div>
                      
                      <div>
                        <p className="text-foreground/90 leading-relaxed font-medium" data-testid="text-overall-feedback">
                          "{analysis.overallFeedback}"
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Section Scores */}
                <div className="grid sm:grid-cols-2 gap-4">
                  {analysis.sectionScores.map((section, i) => (
                    <Card key={i} className="bg-card border-border/50">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-bold capitalize">{section.section}</span>
                          <span className={cn("font-black tabular-nums", getScoreColor(section.score))}>{section.score}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden mb-2">
                          <div 
                            className={cn("h-full", section.score >= 70 ? "bg-green-500" : section.score >= 40 ? "bg-orange-500" : "bg-red-500")}
                            style={{ width: `${section.score}%` }}
                          />
                        </div>
                        <p className="text-xs text-muted-foreground">{section.feedback}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Suggestions */}
                <Card className="bg-card border-border/50 shadow-xl">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <AlertCircle className="w-5 h-5 text-primary" /> Actionable Fixes
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {analysis.suggestions.map((s, i) => (
                        <div key={i} className={cn("p-4 rounded-lg border", getPriorityColor(s.priority))}>
                          <div className="flex gap-3">
                            <div className="mt-0.5 shrink-0">
                              {getPriorityIcon(s.priority)}
                            </div>
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-bold text-sm uppercase tracking-wider">{s.priority} Priority</span>
                                <span className="text-xs opacity-70 border-l border-current pl-2">{s.category}</span>
                              </div>
                              <p className="font-medium mb-1">{s.suggestion}</p>
                              <p className="text-sm opacity-80">Impact: {s.impact}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Keywords */}
                <div className="grid md:grid-cols-2 gap-6">
                  <Card className="bg-card border-border/50">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm uppercase tracking-wider text-green-500 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4" /> Keywords Found
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2">
                        {analysis.keywordsFound.map(kw => (
                          <Badge key={kw} variant="outline" className="border-green-500/30 text-green-500 bg-green-500/5">
                            {kw}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-card border-border/50">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm uppercase tracking-wider text-orange-500 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4" /> Missing Keywords
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2">
                        {analysis.keywordsMissing.map(kw => (
                          <Badge key={kw} variant="outline" className="border-orange-500/30 text-orange-500 bg-orange-500/5">
                            {kw}
                          </Badge>
                        ))}
                        {analysis.keywordsMissing.length === 0 && (
                          <span className="text-sm text-muted-foreground">Looking good!</span>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>

              </motion.div>
            ) : (
              <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-center p-8 bg-card/30 rounded-xl border border-dashed border-border/50">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <FileText className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-2">Waiting for Resume</h3>
                <p className="text-muted-foreground max-w-sm">
                  Paste your resume text and target role to get an instant, brutal analysis of your ATS compatibility.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}

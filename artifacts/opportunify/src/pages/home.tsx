import { Layout } from "@/components/layout";
import { useAppContext } from "@/context/AppContext";
import { StudentProfileOpportunityType, StudentProfileYear, useSearchOpportunities, useGetPlatformStats, useGetCategoryBreakdown } from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { useState, useEffect } from "react";
import { X, TrendingUp, Target, Users, Search, Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { motion } from "framer-motion";

const formSchema = z.object({
  gpa: z.number().min(0).max(4.0),
  year: z.enum(["freshman", "sophomore", "junior", "senior", "graduate"] as const),
  creditsCompleted: z.coerce.number().min(0).max(200),
  major: z.string().min(2, "Major is required"),
  skills: z.array(z.string()).min(1, "At least one skill is required"),
  preferredLocation: z.string().optional(),
  opportunityType: z.enum(["internship", "scholarship", "both"] as const),
});

export default function Home() {
  const { sessionId, setStudentProfile, setSearchResult } = useAppContext();
  const [, setLocation] = useLocation();
  const [skillInput, setSkillInput] = useState("");
  
  const searchMutation = useSearchOpportunities();
  const { data: stats } = useGetPlatformStats();
  const { data: categoryStats } = useGetCategoryBreakdown();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      gpa: 3.5,
      year: "junior",
      creditsCompleted: 60,
      major: "",
      skills: [],
      preferredLocation: "",
      opportunityType: "both",
    },
  });

  const addSkill = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && skillInput.trim()) {
      e.preventDefault();
      const currentSkills = form.getValues("skills");
      if (!currentSkills.includes(skillInput.trim())) {
        form.setValue("skills", [...currentSkills, skillInput.trim()], { shouldValidate: true });
      }
      setSkillInput("");
    }
  };

  const removeSkill = (skill: string) => {
    const currentSkills = form.getValues("skills");
    form.setValue("skills", currentSkills.filter(s => s !== skill), { shouldValidate: true });
  };

  function onSubmit(values: z.infer<typeof formSchema>) {
    const profile = {
      ...values,
      sessionId
    };
    setStudentProfile(profile);
    
    searchMutation.mutate({ data: profile }, {
      onSuccess: (data) => {
        setSearchResult(data);
        setLocation("/results");
      }
    });
  }

  return (
    <Layout>
      <div className="relative overflow-hidden">
        {/* Premium background layer */}
        <div className="absolute inset-0 dot-grid opacity-40 pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_55%_at_50%_-5%,hsl(var(--primary)/0.12),transparent)] pointer-events-none" />
        <div className="absolute top-[-15%] left-[-12%] w-[800px] h-[800px] bg-primary/8 rounded-full blur-[180px] orb-a pointer-events-none" />
        <div className="absolute bottom-[-25%] right-[-8%] w-[900px] h-[900px] bg-accent/7 rounded-full blur-[200px] orb-b pointer-events-none" />
        <div className="absolute top-[25%] right-[8%] w-[550px] h-[550px] bg-cyan-400/5 rounded-full blur-[130px] orb-c pointer-events-none" />
        <div className="absolute bottom-[5%] left-[15%] w-[450px] h-[450px] bg-violet-600/5 rounded-full blur-[120px] orb-d pointer-events-none" />
        
        <div className="container mx-auto px-4 py-16 lg:py-24 grid lg:grid-cols-12 gap-12 items-start relative z-10">
          
          {/* Left Column: Hero & Stats */}
          <div className="lg:col-span-5 space-y-12">
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/30 bg-primary/5 neon-badge w-fit">
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse shadow-[0_0_6px_hsl(var(--primary))]" />
                <span className="text-primary uppercase tracking-[0.18em] font-black text-[10px]">
                  Career Intelligence Platform
                </span>
              </div>
              <h1 className="text-5xl lg:text-6xl font-black leading-[1.1] tracking-tight">
                Don't guess.<br/>
                <span className="gradient-text-animated">
                  Know your odds.
                </span>
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed max-w-md">
                Stop applying into the void. Enter your profile and get brutally honest, data-driven matches for internships and scholarships.
              </p>
            </motion.div>

            {stats && (
              <motion.div 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="grid grid-cols-2 gap-4"
              >
                <Card className="bg-card/65 backdrop-blur-xl border-primary/20 card-premium relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/6 to-transparent pointer-events-none" />
                  <CardContent className="p-6 relative">
                    <div className="flex items-center gap-2 text-primary mb-2">
                      <Target className="w-5 h-5 drop-shadow-[0_0_5px_hsl(var(--primary))]" />
                      <span className="font-semibold text-sm">Avg. Match Score</span>
                    </div>
                    <div className="text-4xl font-black tabular-nums text-neon-cyan stat-neon">{stats.averageMatchScore}%</div>
                  </CardContent>
                </Card>
                <Card className="bg-card/65 backdrop-blur-xl border-accent/20 card-premium relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-accent/6 to-transparent pointer-events-none" />
                  <CardContent className="p-6 relative">
                    <div className="flex items-center gap-2 text-accent mb-2">
                      <Users className="w-5 h-5 drop-shadow-[0_0_5px_hsl(var(--accent))]" />
                      <span className="font-semibold text-sm">Students Helped</span>
                    </div>
                    <div
                      className="text-4xl font-black tabular-nums"
                      style={{ filter: "drop-shadow(0 0 7px hsl(var(--accent) / 0.7))" }}
                    >
                      {(stats.studentsHelped / 1000).toFixed(1)}k+
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-card/65 backdrop-blur-xl border-border/30 card-premium col-span-2 relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-r from-primary/4 via-transparent to-accent/4 pointer-events-none" />
                  <CardContent className="p-6 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-muted-foreground mb-1">
                        <BriefcaseIcon className="w-4 h-4" />
                        <span className="font-semibold text-sm">Active Opportunities</span>
                      </div>
                      <div className="text-2xl font-bold tabular-nums">
                        {stats.totalInternships + stats.totalScholarships}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-muted-foreground mb-1">Organizations</div>
                      <div className="text-2xl font-bold tabular-nums text-foreground/80">{stats.totalOrganizations}</div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {categoryStats && categoryStats.length > 0 && (
              <motion.div 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="pt-6"
              >
                <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-4">Top Categories</h3>
                <div className="h-[200px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryStats.slice(0, 5)} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                      <XAxis dataKey="category" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} axisLine={false} tickLine={false} />
                      <Tooltip 
                        cursor={{ fill: 'hsl(var(--muted)/0.5)' }}
                        contentStyle={{ backgroundColor: 'hsl(var(--popover))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                      />
                      <Bar dataKey="internships" stackId="a" fill="hsl(var(--primary))" radius={[0, 0, 4, 4]} />
                      <Bar dataKey="scholarships" stackId="a" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>
            )}
          </div>

          {/* Right Column: Search Form */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-7 relative"
          >
            <div className="absolute -inset-3 bg-gradient-to-br from-primary/18 via-accent/8 to-violet-500/12 rounded-3xl blur-2xl opacity-70" />
            <Card className="relative bg-card/85 backdrop-blur-2xl border-primary/15 shadow-2xl shadow-primary/8 rounded-2xl overflow-hidden">
              <div
                className="h-1.5 w-full"
                style={{
                  background: "linear-gradient(90deg, hsl(190 90% 55%), hsl(250 80% 65%), hsl(330 80% 60%), hsl(40 90% 60%), hsl(190 90% 55%))",
                  backgroundSize: "300% 100%",
                  animation: "gradient-shift 3.5s linear infinite",
                }}
              />
              <CardHeader>
                <CardTitle className="text-2xl font-bold flex items-center gap-2">
                  <TrendingUp className="w-6 h-6 text-primary" />
                  Run Your Profile
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      
                      {/* GPA Slider */}
                      <FormField
                        control={form.control}
                        name="gpa"
                        render={({ field }) => (
                          <FormItem className="col-span-1 md:col-span-2">
                            <div className="flex justify-between items-center mb-4">
                              <FormLabel className="text-base">Current GPA</FormLabel>
                              <span className="text-2xl font-black text-primary tabular-nums">{field.value.toFixed(2)}</span>
                            </div>
                            <FormControl>
                              <Slider
                                min={0}
                                max={4.0}
                                step={0.01}
                                value={[field.value]}
                                onValueChange={(vals) => field.onChange(vals[0])}
                                className="py-4"
                                data-testid="slider-gpa"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Year */}
                      <FormField
                        control={form.control}
                        name="year"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Academic Year</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-year">
                                  <SelectValue placeholder="Select year" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="freshman">Freshman</SelectItem>
                                <SelectItem value="sophomore">Sophomore</SelectItem>
                                <SelectItem value="junior">Junior</SelectItem>
                                <SelectItem value="senior">Senior</SelectItem>
                                <SelectItem value="graduate">Graduate</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Major */}
                      <FormField
                        control={form.control}
                        name="major"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Major / Field of Study</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g. Computer Science" {...field} data-testid="input-major" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Credits */}
                      <FormField
                        control={form.control}
                        name="creditsCompleted"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Credits Completed</FormLabel>
                            <FormControl>
                              <Input type="number" {...field} data-testid="input-credits" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Location */}
                      <FormField
                        control={form.control}
                        name="preferredLocation"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Preferred Location</FormLabel>
                            <FormControl>
                              <Input placeholder="City, State or Remote" {...field} data-testid="input-location" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Skills */}
                      <FormField
                        control={form.control}
                        name="skills"
                        render={({ field }) => (
                          <FormItem className="col-span-1 md:col-span-2">
                            <FormLabel>Hard Skills (Press Enter to add)</FormLabel>
                            <FormControl>
                              <div className="space-y-3">
                                <Input 
                                  placeholder="e.g. React, Python, Data Analysis..." 
                                  value={skillInput}
                                  onChange={(e) => setSkillInput(e.target.value)}
                                  onKeyDown={addSkill}
                                  data-testid="input-skills"
                                />
                                {field.value.length > 0 && (
                                  <div className="flex flex-wrap gap-2 p-3 bg-muted/30 rounded-md border border-border/50 min-h-[50px]">
                                    {field.value.map(skill => (
                                      <Badge key={skill} variant="secondary" className="flex items-center gap-1 py-1">
                                        {skill}
                                        <button 
                                          type="button" 
                                          onClick={() => removeSkill(skill)}
                                          className="text-muted-foreground hover:text-foreground rounded-full hover:bg-muted p-0.5 transition-colors"
                                        >
                                          <X className="w-3 h-3" />
                                        </button>
                                      </Badge>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Type */}
                      <FormField
                        control={form.control}
                        name="opportunityType"
                        render={({ field }) => (
                          <FormItem className="col-span-1 md:col-span-2">
                            <FormLabel>Target Opportunities</FormLabel>
                            <FormControl>
                              <RadioGroup
                                onValueChange={field.onChange}
                                defaultValue={field.value}
                                className="flex flex-col sm:flex-row gap-4 pt-2"
                              >
                                <FormItem className="flex items-center space-x-3 space-y-0 bg-muted/20 border border-border/50 rounded-lg p-4 flex-1 cursor-pointer has-[:checked]:border-primary has-[:checked]:bg-primary/5 transition-all">
                                  <FormControl>
                                    <RadioGroupItem value="internship" data-testid="radio-internship" />
                                  </FormControl>
                                  <FormLabel className="font-semibold cursor-pointer w-full">Internships</FormLabel>
                                </FormItem>
                                <FormItem className="flex items-center space-x-3 space-y-0 bg-muted/20 border border-border/50 rounded-lg p-4 flex-1 cursor-pointer has-[:checked]:border-primary has-[:checked]:bg-primary/5 transition-all">
                                  <FormControl>
                                    <RadioGroupItem value="scholarship" data-testid="radio-scholarship" />
                                  </FormControl>
                                  <FormLabel className="font-semibold cursor-pointer w-full">Scholarships</FormLabel>
                                </FormItem>
                                <FormItem className="flex items-center space-x-3 space-y-0 bg-muted/20 border border-border/50 rounded-lg p-4 flex-1 cursor-pointer has-[:checked]:border-primary has-[:checked]:bg-primary/5 transition-all">
                                  <FormControl>
                                    <RadioGroupItem value="both" data-testid="radio-both" />
                                  </FormControl>
                                  <FormLabel className="font-semibold cursor-pointer w-full">Both</FormLabel>
                                </FormItem>
                              </RadioGroup>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                    </div>

                    <Button 
                      type="submit" 
                      size="lg" 
                      className="w-full text-lg font-bold h-14 btn-glow" 
                      disabled={searchMutation.isPending}
                      data-testid="btn-submit-search"
                    >
                      {searchMutation.isPending ? (
                        <>
                          <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                          Processing Profile...
                        </>
                      ) : (
                        <>
                          <Search className="w-5 h-5 mr-2" />
                          Calculate Odds & Find Matches
                        </>
                      )}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </motion.div>
          
        </div>
      </div>
    </Layout>
  );
}

// Icon helper
function BriefcaseIcon(props: any) {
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
      <rect width="20" height="14" x="2" y="7" rx="2" ry="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
  )
}

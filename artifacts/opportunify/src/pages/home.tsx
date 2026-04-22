import { Layout } from "@/components/layout";
import { useAppContext } from "@/context/AppContext";
import { useSearchOpportunities, useGetPlatformStats, useGetCategoryBreakdown } from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useState, useEffect, useRef } from "react";
import { X, TrendingUp, Search, Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { motion, useInView } from "framer-motion";

const COMPANIES = [
  "Google","Apple","Amazon","Microsoft","Meta","Stripe","Airbnb","Netflix",
  "Figma","Anthropic","OpenAI","Nvidia","Bloomberg","Goldman Sachs","McKinsey",
  "Palantir","SpaceX","Citadel","Databricks","Coinbase","Adobe","Salesforce",
];

const formSchema = z.object({
  gpa: z.number().min(0).max(4.0),
  year: z.enum(["freshman", "sophomore", "junior", "senior", "graduate"] as const),
  creditsCompleted: z.coerce.number().min(0).max(200),
  major: z.string().min(2, "Major is required"),
  skills: z.array(z.string()).min(1, "At least one skill is required"),
  preferredLocation: z.string().optional(),
  opportunityType: z.enum(["internship", "scholarship", "both"] as const),
});

function AnimatedCounter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const [val, setVal] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  useEffect(() => {
    if (!inView) return;
    let startTs: number;
    const dur = 1400;
    const tick = (ts: number) => {
      if (!startTs) startTs = ts;
      const p = Math.min((ts - startTs) / dur, 1);
      const ease = 1 - Math.pow(1 - p, 4);
      setVal(Math.floor(ease * to));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [inView, to]);
  return <span ref={ref}>{val}{suffix}</span>;
}

export default function Home() {
  const { sessionId, setStudentProfile, setSearchResult } = useAppContext();
  const [, setLocation] = useLocation();
  const [skillInput, setSkillInput] = useState("");
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const heroRef = useRef<HTMLDivElement>(null);

  const searchMutation = useSearchOpportunities();
  const { data: stats } = useGetPlatformStats();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      gpa: 3.5, year: "junior", creditsCompleted: 60,
      major: "", skills: [], preferredLocation: "", opportunityType: "both",
    },
  });

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!heroRef.current) return;
    const r = heroRef.current.getBoundingClientRect();
    setMouse({
      x: (e.clientX - r.left - r.width / 2) / r.width,
      y: (e.clientY - r.top - r.height / 2) / r.height,
    });
  };

  const addSkill = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && skillInput.trim()) {
      e.preventDefault();
      const current = form.getValues("skills");
      if (!current.includes(skillInput.trim())) {
        form.setValue("skills", [...current, skillInput.trim()], { shouldValidate: true });
      }
      setSkillInput("");
    }
  };

  const removeSkill = (skill: string) => {
    form.setValue("skills", form.getValues("skills").filter(s => s !== skill), { shouldValidate: true });
  };

  function onSubmit(values: z.infer<typeof formSchema>) {
    const profile = { ...values, sessionId };
    setStudentProfile(profile);
    searchMutation.mutate({ data: profile }, {
      onSuccess: (data) => { setSearchResult(data); setLocation("/results"); }
    });
  }

  const ease = [0.215, 0.61, 0.355, 1] as const;

  return (
    <Layout>
      <div
        ref={heroRef}
        onMouseMove={handleMouseMove}
        className="relative min-h-screen overflow-hidden flex flex-col"
      >
        {/* ── Vivid mesh gradient background ── */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `
              radial-gradient(ellipse 75% 65% at 8% -5%, hsl(190 90% 55% / 0.32) 0%, transparent 55%),
              radial-gradient(ellipse 60% 55% at 92% 8%, hsl(250 80% 65% / 0.28) 0%, transparent 55%),
              radial-gradient(ellipse 80% 60% at 50% 115%, hsl(330 75% 55% / 0.2) 0%, transparent 55%)
            `,
          }}
        />
        <div className="absolute inset-0 dot-grid opacity-50 pointer-events-none" />

        {/* ── Mouse-following orbs ── */}
        <div
          className="absolute w-[700px] h-[700px] -top-[20%] -left-[15%] rounded-full pointer-events-none"
          style={{
            background: "radial-gradient(circle, hsl(190 90% 55% / 0.28) 0%, transparent 65%)",
            filter: "blur(50px)",
            transform: `translate(${mouse.x * 55}px, ${mouse.y * 40}px)`,
            transition: "transform 1s cubic-bezier(0.23, 1, 0.32, 1)",
          }}
        />
        <div
          className="absolute w-[600px] h-[600px] -bottom-[15%] -right-[10%] rounded-full pointer-events-none"
          style={{
            background: "radial-gradient(circle, hsl(250 80% 65% / 0.25) 0%, transparent 65%)",
            filter: "blur(50px)",
            transform: `translate(${-mouse.x * 40}px, ${-mouse.y * 30}px)`,
            transition: "transform 1.2s cubic-bezier(0.23, 1, 0.32, 1)",
          }}
        />
        <div
          className="absolute w-[400px] h-[400px] top-[45%] left-[35%] rounded-full pointer-events-none"
          style={{
            background: "radial-gradient(circle, hsl(330 80% 60% / 0.18) 0%, transparent 65%)",
            filter: "blur(40px)",
            transform: `translate(${mouse.x * 20}px, ${mouse.y * -20}px)`,
            transition: "transform 0.8s cubic-bezier(0.23, 1, 0.32, 1)",
          }}
        />

        {/* ── Main content ── */}
        <div className="container mx-auto px-4 py-16 lg:py-20 grid lg:grid-cols-12 gap-10 items-center relative z-10 flex-1">

          {/* LEFT: Hero */}
          <div className="lg:col-span-5 space-y-8">

            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.05, ease }}
            >
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/35 bg-primary/8 neon-badge">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse shadow-[0_0_8px_hsl(var(--primary))]" />
                <span className="text-primary uppercase tracking-[0.18em] font-black text-[10px]">Career Intelligence Platform</span>
              </div>
            </motion.div>

            {/* Hero headline — slide-up per word */}
            <div className="text-5xl lg:text-[4.5rem] xl:text-[5.5rem] font-black leading-[1.0] tracking-tight">
              <div className="overflow-hidden">
                {["Don't", "guess."].map((word, i) => (
                  <motion.span
                    key={word}
                    initial={{ y: "105%" }}
                    animate={{ y: 0 }}
                    transition={{ delay: 0.15 + i * 0.1, duration: 0.65, ease }}
                    className="inline-block mr-4"
                  >
                    {word}
                  </motion.span>
                ))}
              </div>
              <div className="overflow-hidden mt-1">
                {["Know", "your", "odds."].map((word, i) => (
                  <motion.span
                    key={word}
                    initial={{ y: "105%" }}
                    animate={{ y: 0 }}
                    transition={{ delay: 0.42 + i * 0.1, duration: 0.65, ease }}
                    className="inline-block mr-4 gradient-text-animated"
                  >
                    {word}
                  </motion.span>
                ))}
              </div>
            </div>

            {/* Subheadline */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.85, duration: 0.6, ease }}
              className="text-lg text-muted-foreground leading-relaxed max-w-md"
            >
              Stop applying into the void. Get{" "}
              <span className="text-foreground font-semibold">brutally honest, data-driven</span>{" "}
              match scores for internships and scholarships — in seconds.
            </motion.p>

            {/* Animated stats row */}
            {stats && (
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.05, duration: 0.6, ease }}
                className="grid grid-cols-3 gap-4 py-4 border-y border-border/30"
              >
                {[
                  { value: stats.averageMatchScore, suffix: "%", label: "Avg. Match", color: "text-neon-cyan" },
                  { value: Math.round((stats.studentsHelped || 12800) / 1000), suffix: "k+", label: "Students", color: "text-[hsl(250_80%_75%)]" },
                  { value: (stats.totalInternships || 0) + (stats.totalScholarships || 0), suffix: "", label: "Listings", color: "text-[hsl(330_80%_75%)]" },
                ].map(({ value, suffix, label, color }) => (
                  <div key={label} className="space-y-0.5">
                    <div className={`text-3xl font-black tabular-nums ${color}`} style={{ filter: "drop-shadow(0 0 8px currentColor)" }}>
                      <AnimatedCounter to={value} suffix={suffix} />
                    </div>
                    <div className="text-xs text-muted-foreground uppercase tracking-wider font-bold">{label}</div>
                  </div>
                ))}
              </motion.div>
            )}

            {/* Company marquee */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.3, duration: 0.8 }}
              className="space-y-3"
            >
              <p className="text-[10px] text-muted-foreground uppercase tracking-[0.15em] font-black">
                Live listings from
              </p>
              <div className="overflow-hidden relative">
                <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-background to-transparent z-10" />
                <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-background to-transparent z-10" />
                <div className="flex gap-8 marquee-track">
                  {[...COMPANIES, ...COMPANIES].map((c, i) => (
                    <span key={i} className="text-sm font-bold text-muted-foreground/50 whitespace-nowrap hover:text-muted-foreground/80 transition-colors">
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>

          {/* RIGHT: Form */}
          <motion.div
            initial={{ opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease }}
            className="lg:col-span-7 relative"
          >
            <div className="absolute -inset-4 rounded-3xl opacity-60" style={{
              background: "radial-gradient(ellipse at 50% 50%, hsl(190 90% 55% / 0.2) 0%, hsl(250 80% 65% / 0.12) 40%, transparent 70%)",
              filter: "blur(30px)",
            }} />

            <Card className="relative bg-[hsl(230_40%_5%/0.9)] backdrop-blur-2xl border-white/8 shadow-[0_24px_80px_rgba(0,0,0,0.6)] rounded-2xl overflow-hidden">
              <div
                className="h-[2px] w-full"
                style={{
                  background: "linear-gradient(90deg, hsl(190 90% 55%), hsl(250 80% 65%), hsl(330 80% 60%), hsl(40 90% 60%), hsl(190 90% 55%))",
                  backgroundSize: "300% 100%",
                  animation: "gradient-shift 3s linear infinite",
                }}
              />

              <CardHeader className="pb-4">
                <CardTitle className="text-xl font-bold flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary drop-shadow-[0_0_6px_hsl(var(--primary))]" />
                  Run Your Profile
                </CardTitle>
              </CardHeader>

              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                      {/* GPA */}
                      <FormField control={form.control} name="gpa" render={({ field }) => (
                        <FormItem className="col-span-full">
                          <div className="flex justify-between items-center mb-3">
                            <FormLabel className="text-sm font-semibold">Current GPA</FormLabel>
                            <span className="text-2xl font-black text-primary tabular-nums" style={{ filter: "drop-shadow(0 0 8px hsl(var(--primary) / 0.6))" }}>
                              {field.value.toFixed(2)}
                            </span>
                          </div>
                          <FormControl>
                            <Slider min={0} max={4.0} step={0.01} value={[field.value]} onValueChange={v => field.onChange(v[0])} data-testid="slider-gpa" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />

                      {/* Year */}
                      <FormField control={form.control} name="year" render={({ field }) => (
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
                      )} />

                      {/* Major */}
                      <FormField control={form.control} name="major" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Major / Field of Study</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g. Computer Science" {...field} data-testid="input-major" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />

                      {/* Credits */}
                      <FormField control={form.control} name="creditsCompleted" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Credits Completed</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} data-testid="input-credits" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />

                      {/* Location */}
                      <FormField control={form.control} name="preferredLocation" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Preferred Location</FormLabel>
                          <FormControl>
                            <Input placeholder="City, State or Remote" {...field} data-testid="input-location" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />

                      {/* Skills */}
                      <FormField control={form.control} name="skills" render={({ field }) => (
                        <FormItem className="col-span-full">
                          <FormLabel>Hard Skills <span className="text-muted-foreground font-normal">(press Enter)</span></FormLabel>
                          <FormControl>
                            <div className="space-y-3">
                              <Input
                                placeholder="e.g. React, Python, Data Analysis..."
                                value={skillInput}
                                onChange={e => setSkillInput(e.target.value)}
                                onKeyDown={addSkill}
                                data-testid="input-skills"
                              />
                              {field.value.length > 0 && (
                                <div className="flex flex-wrap gap-2 p-3 bg-muted/20 rounded-lg border border-border/40 min-h-[48px]">
                                  {field.value.map(skill => (
                                    <span key={skill} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/15 border border-primary/25 text-primary text-xs font-bold">
                                      {skill}
                                      <button type="button" onClick={() => removeSkill(skill)} className="hover:text-foreground transition-colors">
                                        <X className="w-3 h-3" />
                                      </button>
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />

                      {/* Type */}
                      <FormField control={form.control} name="opportunityType" render={({ field }) => (
                        <FormItem className="col-span-full">
                          <FormLabel>Target Opportunities</FormLabel>
                          <FormControl>
                            <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex gap-3 pt-1">
                              {[
                                { value: "internship", label: "Internships" },
                                { value: "scholarship", label: "Scholarships" },
                                { value: "both", label: "Both" },
                              ].map(opt => (
                                <FormItem key={opt.value} className="flex-1">
                                  <FormLabel className="cursor-pointer">
                                    <FormControl>
                                      <RadioGroupItem value={opt.value} className="sr-only" data-testid={`radio-${opt.value}`} />
                                    </FormControl>
                                    <div className={`flex items-center justify-center gap-2 rounded-xl p-3 border text-sm font-bold transition-all cursor-pointer
                                      ${field.value === opt.value
                                        ? "border-primary bg-primary/12 text-primary shadow-[0_0_20px_hsl(var(--primary)/0.25)]"
                                        : "border-border/50 bg-muted/20 text-muted-foreground hover:border-border hover:text-foreground"
                                      }`}>
                                      <span className={`w-2 h-2 rounded-full ${field.value === opt.value ? "bg-primary shadow-[0_0_8px_hsl(var(--primary))]" : "bg-muted-foreground/40"}`} />
                                      {opt.label}
                                    </div>
                                  </FormLabel>
                                </FormItem>
                              ))}
                            </RadioGroup>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                    </div>

                    <Button
                      type="submit"
                      size="lg"
                      className="w-full text-base font-black h-14 btn-glow tracking-wide"
                      disabled={searchMutation.isPending}
                      data-testid="btn-submit-search"
                    >
                      {searchMutation.isPending ? (
                        <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Scanning {stats ? stats.totalInternships + stats.totalScholarships : "60"}+ Opportunities...</>
                      ) : (
                        <><Search className="w-5 h-5 mr-2" /> Calculate My Odds</>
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

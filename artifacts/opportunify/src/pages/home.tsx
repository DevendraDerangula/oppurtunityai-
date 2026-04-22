import { Layout } from "@/components/layout";
import { useAppContext } from "@/context/AppContext";
import { useSearchOpportunities, useGetPlatformStats } from "@workspace/api-client-react";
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
import { X, GraduationCap, Sparkles, Search, Loader2, ChevronRight, ChevronLeft } from "lucide-react";
import { useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { motion, AnimatePresence, useInView } from "framer-motion";
import { cn } from "@/lib/utils";

const schema = z.object({
  gpa: z.number().min(0).max(4.0),
  year: z.enum(["freshman", "sophomore", "junior", "senior", "graduate"] as const),
  creditsCompleted: z.coerce.number().min(0).max(200),
  major: z.string().min(2, "Major is required"),
  skills: z.array(z.string()).min(1, "Add at least one skill"),
  preferredLocation: z.string().optional(),
  opportunityType: z.enum(["internship", "scholarship", "both"] as const),
});

const STEPS = [
  { num: 1, title: "Academic Profile", subtitle: "Your current academic standing", icon: GraduationCap, fields: ["gpa", "year", "major", "creditsCompleted"] as const },
  { num: 2, title: "Skills & Goals", subtitle: "What you bring to the table", icon: Sparkles, fields: ["skills", "preferredLocation"] as const },
  { num: 3, title: "Find Matches", subtitle: "Let AI do the heavy lifting", icon: Search, fields: ["opportunityType"] as const },
];

function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const [val, setVal] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  useEffect(() => {
    if (!inView) return;
    let t0: number;
    const dur = 1400;
    const tick = (ts: number) => {
      if (!t0) t0 = ts;
      const p = Math.min((ts - t0) / dur, 1);
      setVal(Math.floor((1 - Math.pow(1 - p, 4)) * to));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [inView, to]);
  return <span ref={ref}>{val}{suffix}</span>;
}

const ease = [0.215, 0.61, 0.355, 1] as const;

export default function Home() {
  const { sessionId, setStudentProfile, setSearchResult } = useAppContext();
  const [, setLocation] = useLocation();
  const [skillInput, setSkillInput] = useState("");
  const [step, setStep] = useState(1);

  const searchMutation = useSearchOpportunities();
  const { data: stats } = useGetPlatformStats();

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { gpa: 3.5, year: "junior", creditsCompleted: 60, major: "", skills: [], preferredLocation: "", opportunityType: "both" },
  });

  const goNext = async () => {
    const fields = STEPS[step - 1].fields as (keyof z.infer<typeof schema>)[];
    const ok = await form.trigger(fields);
    if (ok) setStep(s => Math.min(s + 1, 3));
  };

  const addSkill = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && skillInput.trim()) {
      e.preventDefault();
      const cur = form.getValues("skills");
      if (!cur.includes(skillInput.trim()))
        form.setValue("skills", [...cur, skillInput.trim()], { shouldValidate: true });
      setSkillInput("");
    }
  };

  const onSubmit = (values: z.infer<typeof schema>) => {
    const profile = { ...values, sessionId };
    setStudentProfile(profile);
    searchMutation.mutate({ data: profile }, {
      onSuccess: (data) => { setSearchResult(data); setLocation("/results"); },
    });
  };

  const totalListings = (stats?.totalInternships ?? 0) + (stats?.totalScholarships ?? 0);
  const currentStep = STEPS[step - 1];
  const StepIcon = currentStep.icon;

  return (
    <Layout>
      <div className="relative min-h-screen flex flex-col overflow-hidden">

        {/* Crosshatch grid background */}
        <div className="absolute inset-0 crosshatch-grid pointer-events-none" />

        {/* Radial glow at center */}
        <div className="absolute inset-0 pointer-events-none" style={{
          background: "radial-gradient(ellipse 80% 60% at 50% 40%, hsl(228 40% 12% / 0.8) 0%, transparent 70%)",
        }} />

        {/* ── Hero Section ── */}
        <div className="relative z-10 flex flex-col items-center justify-center text-center px-6 pt-16 pb-12 flex-1">

          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/15 bg-white/3 mb-10">
              <span className="w-1.5 h-1.5 rounded-full bg-primary" />
              <span className="text-[10px] font-black uppercase tracking-[0.22em] text-foreground/60">
                AI-Powered Career Matching
              </span>
            </div>
          </motion.div>

          {/* Headline */}
          <div className="overflow-hidden mb-4">
            <motion.h1
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.75, delay: 0.1, ease }}
              className="font-serif font-bold text-[clamp(3rem,7vw,5.5rem)] leading-[1.05] tracking-tight max-w-4xl"
            >
              Find your{" "}
              <em className="text-primary not-italic" style={{ fontStyle: "italic" }}>perfect</em>
            </motion.h1>
          </div>
          <div className="overflow-hidden mb-8">
            <motion.h1
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.75, delay: 0.22, ease }}
              className="font-serif font-bold text-[clamp(3rem,7vw,5.5rem)] leading-[1.05] tracking-tight max-w-4xl"
            >
              internship or scholarship
            </motion.h1>
          </div>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6, ease }}
            className="text-base text-muted-foreground max-w-lg leading-relaxed mb-12"
          >
            Enter your academic profile and let AI search the web for real opportunities matched to your skills, GPA, and goals — then ranked by best fit.
          </motion.p>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.6, ease }}
            className="flex items-center justify-center gap-12 mb-14"
          >
            <div className="text-center">
              <div className="text-2xl font-bold text-primary font-serif">
                {totalListings > 0 ? <><Counter to={totalListings} />+</> : "500+"}
              </div>
              <div className="text-xs text-muted-foreground mt-1 uppercase tracking-wider font-medium">Opportunities Indexed</div>
            </div>
            <div className="w-px h-8 bg-white/10" />
            <div className="text-center">
              <div className="text-2xl font-bold text-primary font-serif">Real-time</div>
              <div className="text-xs text-muted-foreground mt-1 uppercase tracking-wider font-medium">Web Search</div>
            </div>
            <div className="w-px h-8 bg-white/10" />
            <div className="text-center">
              <div className="text-2xl font-bold text-primary font-serif">AI</div>
              <div className="text-xs text-muted-foreground mt-1 uppercase tracking-wider font-medium">Match Scoring</div>
            </div>
          </motion.div>

          {/* Step indicators */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9, duration: 0.5 }}
            className="flex items-center gap-4"
          >
            {STEPS.map((s, i) => (
              <div key={s.num} className="flex items-center gap-4">
                <button
                  onClick={() => s.num < step + 1 && setStep(s.num)}
                  className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300",
                    step === s.num
                      ? "bg-primary text-primary-foreground shadow-[0_0_20px_hsl(43_82%_56%/0.4)]"
                      : step > s.num
                      ? "border border-primary/40 text-primary/60 cursor-pointer"
                      : "border border-white/15 text-muted-foreground cursor-not-allowed"
                  )}
                >
                  {s.num}
                </button>
                {i < STEPS.length - 1 && <div className="w-12 h-px bg-white/10" />}
              </div>
            ))}
          </motion.div>
        </div>

        {/* ── Form Card ── */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.7, ease }}
          className="relative z-10 w-full max-w-2xl mx-auto px-6 pb-12"
        >
          <Card className="border border-white/8 bg-card/95 backdrop-blur-2xl rounded-2xl shadow-[0_-4px_60px_rgba(0,0,0,0.5),0_24px_80px_rgba(0,0,0,0.6)] overflow-hidden">

            {/* Card header */}
            <div className="flex items-center gap-4 px-6 py-5 border-b border-white/6">
              <div className="w-11 h-11 rounded-xl bg-primary/15 border border-primary/20 flex items-center justify-center shrink-0">
                <StepIcon className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-bold text-base leading-tight">{currentStep.title}</h3>
                <p className="text-sm text-muted-foreground">{currentStep.subtitle}</p>
              </div>
              <div className="ml-auto text-xs text-muted-foreground font-medium">
                Step {step} of 3
              </div>
            </div>

            <CardContent className="p-6">
              <Form {...form}>
                <form onSubmit={(e) => { e.preventDefault(); if (step === 3) form.handleSubmit(onSubmit)(); }}>
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={step}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.25, ease: "easeOut" }}
                      className="space-y-5"
                    >

                      {/* ── STEP 1 ── */}
                      {step === 1 && (
                        <div className="grid grid-cols-2 gap-5">
                          <FormField control={form.control} name="gpa" render={({ field }) => (
                            <FormItem className="col-span-full">
                              <div className="flex justify-between mb-3">
                                <FormLabel className="text-sm font-semibold">Current GPA</FormLabel>
                                <span className="text-xl font-black tabular-nums text-primary">{field.value.toFixed(2)}</span>
                              </div>
                              <FormControl>
                                <Slider min={0} max={4.0} step={0.01} value={[field.value]} onValueChange={v => field.onChange(v[0])} data-testid="slider-gpa" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )} />

                          <FormField control={form.control} name="year" render={({ field }) => (
                            <FormItem>
                              <FormLabel>Academic Year</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl><SelectTrigger data-testid="select-year"><SelectValue /></SelectTrigger></FormControl>
                                <SelectContent>
                                  {["freshman","sophomore","junior","senior","graduate"].map(y => (
                                    <SelectItem key={y} value={y}>{y[0].toUpperCase() + y.slice(1)}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )} />

                          <FormField control={form.control} name="major" render={({ field }) => (
                            <FormItem>
                              <FormLabel>Major</FormLabel>
                              <FormControl><Input placeholder="e.g. Computer Science" {...field} data-testid="input-major" /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )} />

                          <FormField control={form.control} name="creditsCompleted" render={({ field }) => (
                            <FormItem className="col-span-full">
                              <FormLabel>Credits Completed</FormLabel>
                              <FormControl><Input type="number" {...field} data-testid="input-credits" /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )} />
                        </div>
                      )}

                      {/* ── STEP 2 ── */}
                      {step === 2 && (
                        <div className="space-y-5">
                          <FormField control={form.control} name="skills" render={({ field }) => (
                            <FormItem>
                              <FormLabel>Hard Skills <span className="text-muted-foreground font-normal">(press Enter to add)</span></FormLabel>
                              <FormControl>
                                <div className="space-y-2">
                                  <Input placeholder="React, Python, Data Analysis…" value={skillInput} onChange={e => setSkillInput(e.target.value)} onKeyDown={addSkill} data-testid="input-skills" />
                                  {field.value.length > 0 && (
                                    <div className="flex flex-wrap gap-1.5 p-3 bg-white/3 rounded-lg border border-white/6">
                                      {field.value.map(s => (
                                        <span key={s} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary/15 border border-primary/20 text-primary text-xs font-semibold">
                                          {s}
                                          <button type="button" onClick={() => form.setValue("skills", field.value.filter(x => x !== s), { shouldValidate: true })}>
                                            <X className="w-3 h-3 opacity-60 hover:opacity-100" />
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

                          <FormField control={form.control} name="preferredLocation" render={({ field }) => (
                            <FormItem>
                              <FormLabel>Preferred Location</FormLabel>
                              <FormControl><Input placeholder="City, State, or Remote" {...field} data-testid="input-location" /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )} />
                        </div>
                      )}

                      {/* ── STEP 3 ── */}
                      {step === 3 && (
                        <FormField control={form.control} name="opportunityType" render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-base font-semibold">I'm looking for</FormLabel>
                            <FormControl>
                              <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="grid grid-cols-3 gap-3 mt-3">
                                {[{ value: "internship", label: "Internships" }, { value: "scholarship", label: "Scholarships" }, { value: "both", label: "Both" }].map(opt => (
                                  <FormItem key={opt.value}>
                                    <FormLabel className="cursor-pointer">
                                      <FormControl><RadioGroupItem value={opt.value} className="sr-only" data-testid={`radio-${opt.value}`} /></FormControl>
                                      <div className={cn(
                                        "flex items-center justify-center gap-2 rounded-xl py-3 px-2 border text-sm font-semibold transition-all cursor-pointer select-none",
                                        field.value === opt.value
                                          ? "border-primary/50 bg-primary/12 text-primary"
                                          : "border-white/8 text-muted-foreground hover:border-white/18 hover:text-foreground"
                                      )}>
                                        <span className={cn("w-1.5 h-1.5 rounded-full", field.value === opt.value ? "bg-primary" : "bg-white/20")} />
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
                      )}

                    </motion.div>
                  </AnimatePresence>

                  {/* Navigation buttons */}
                  <div className="flex gap-3 mt-6">
                    {step > 1 && (
                      <Button type="button" variant="outline" onClick={() => setStep(s => s - 1)} className="border-white/10 hover:border-white/20">
                        <ChevronLeft className="w-4 h-4 mr-1" /> Back
                      </Button>
                    )}
                    {step < 3 ? (
                      <Button type="button" onClick={goNext} className="flex-1 font-bold h-11 btn-glow">
                        Continue <ChevronRight className="w-4 h-4 ml-1" />
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        onClick={() => form.handleSubmit(onSubmit)()}
                        disabled={searchMutation.isPending}
                        className="flex-1 font-bold h-11 btn-glow"
                        data-testid="btn-submit-search"
                      >
                        {searchMutation.isPending
                          ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Scanning opportunities…</>
                          : <><Search className="w-4 h-4 mr-2" /> Find My Matches</>}
                      </Button>
                    )}
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </Layout>
  );
}

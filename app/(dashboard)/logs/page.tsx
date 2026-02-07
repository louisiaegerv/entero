"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

import { createClient } from "@/lib/supabase/client";
import { 
  Plus, 
  Utensils, 
  Activity, 
  AlertCircle, 
  Camera,
  Mic,
  Clock,
  ChevronRight
} from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { formatRelativeTime, getBristolDescription, getBristolName, getBristolIndication } from "@/lib/utils";
import { getSystemPrompt, createContextMessage } from "@/lib/prompts";
import type { MealLog, BristolLog, SymptomLog } from "@/types";
import type { MealAnalysisSchema } from "@/utils/openrouter";
import { Sparkles, X, Loader2 } from "lucide-react";

const BRISTOL_TYPES = [
  { type: 1, emoji: "🌰", color: "bg-amber-700" },
  { type: 2, emoji: "🌭", color: "bg-amber-600" },
  { type: 3, emoji: "🥖", color: "bg-yellow-500" },
  { type: 4, emoji: "🥒", color: "bg-green-500" },
  { type: 5, emoji: "🍦", color: "bg-lime-500" },
  { type: 6, emoji: "🍮", color: "bg-orange-400" },
  { type: 7, emoji: "💧", color: "bg-blue-400" },
];

const SYMPTOMS = [
  "Bloating",
  "Gas",
  "Cramps",
  "Nausea",
  "Heartburn",
  "Diarrhea",
  "Constipation",
  "Fatigue",
  "Headache",
  "Skin Issues",
];

export default function LogsPage() {
  const [activeTab, setActiveTab] = useState("meals");
  const [meals, setMeals] = useState<MealLog[]>([]);
  const [bristolLogs, setBristolLogs] = useState<BristolLog[]>([]);
  const [symptomLogs, setSymptomLogs] = useState<SymptomLog[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [newMeal, setNewMeal] = useState({
    description: "",
    meal_type: "breakfast",
    notes: "",
  });
  const [selectedBristol, setSelectedBristol] = useState<number | null>(null);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [symptomSeverity, setSymptomSeverity] = useState<number>(3);
  
  // AI meal analysis state
  const [mealAnalysis, setMealAnalysis] = useState<MealAnalysisSchema | null>(null);
  const [analyzingMeal, setAnalyzingMeal] = useState(false);
  const [userMotility, setUserMotility] = useState<string | null>(null);

  const supabase = createClient();

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Load meals
      const { data: mealsData } = await supabase
        .from('meal_logs')
        .select('*')
        .eq('user_id', user.id)
        .order('logged_at', { ascending: false })
        .limit(20);

      if (mealsData) setMeals(mealsData);

      // Load Bristol logs
      const { data: bristolData } = await supabase
        .from('bristol_logs')
        .select('*')
        .eq('user_id', user.id)
        .order('logged_at', { ascending: false })
        .limit(20);

      if (bristolData) setBristolLogs(bristolData);

      // Load symptom logs
      const { data: symptomData } = await supabase
        .from('symptom_logs')
        .select('*')
        .eq('user_id', user.id)
        .order('logged_at', { ascending: false })
        .limit(20);

      if (symptomData) setSymptomLogs(symptomData);

    } catch (error) {
      console.error('Error loading logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadUserMotility = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: tests } = await supabase
        .from('transit_tests')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'completed')
        .order('created_at', { ascending: false })
        .limit(1);

      if (tests && tests.length > 0) {
        setUserMotility(tests[0].motility_score);
      }
    } catch (error) {
      console.error('Error loading user motility:', error);
    }
  };

  const analyzeMealWithAI = async () => {
    if (!newMeal.description.trim()) {
      toast.error("Please describe your meal first");
      return;
    }

    try {
      setAnalyzingMeal(true);
      await loadUserMotility();

      const systemPrompt = getSystemPrompt('meal_analysis');
      const contextMessage = createContextMessage(
        'meal_analysis',
        newMeal.description,
        { currentMotility: userMotility || 'normal' }
      );

      const response = await fetch("/api/openrouter", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash-lite-preview-09-2025",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: contextMessage },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "meal_analysis",
              strict: true,
              schema: {
                type: "object",
                properties: {
                  gut_friendliness_score: {
                    type: "number",
                    description: "Score from 0-100 indicating how gut-friendly this meal is",
                  },
                  potential_triggers: {
                    type: "array",
                    items: { type: "string" },
                    description: "List of ingredients that might trigger digestive issues",
                  },
                  benefits: {
                    type: "array",
                    items: { type: "string" },
                    description: "Health benefits of this meal for gut health",
                  },
                  recommendations: {
                    type: "string",
                    description: "Specific recommendations for improving this meal for gut health",
                  },
                  fiber_content: {
                    type: "string",
                    enum: ["low", "medium", "high"],
                    description: "Estimated fiber content of the meal",
                  },
                  inflammatory_risk: {
                    type: "string",
                    enum: ["low", "medium", "high"],
                    description: "Risk level of inflammation from this meal",
                  },
                },
                required: [
                  "gut_friendliness_score",
                  "potential_triggers",
                  "benefits",
                  "recommendations",
                  "fiber_content",
                  "inflammatory_risk",
                ],
              },
            },
          },
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to analyze meal");
      }

      const data = await response.json();
      const analysis = JSON.parse(data.content) as MealAnalysisSchema;
      setMealAnalysis(analysis);
      toast.success("Meal analyzed!");
    } catch (error) {
      console.error("Error analyzing meal:", error);
      toast.error("Failed to analyze meal. Please try again.");
    } finally {
      setAnalyzingMeal(false);
    }
  };

  const clearMealAnalysis = () => {
    setMealAnalysis(null);
  };

  const logMeal = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('meal_logs')
        .insert([
          {
            user_id: user.id,
            ...newMeal,
            logged_at: new Date().toISOString(),
          },
        ])
        .select()
        .single();

      if (error) throw error;

      setMeals([data, ...meals]);
      setNewMeal({ description: "", meal_type: "breakfast", notes: "" });
      toast.success("Meal logged!");
    } catch (error) {
      toast.error("Failed to log meal");
    }
  };

  const logBristol = async () => {
    if (!selectedBristol) return;

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('bristol_logs')
        .insert([
          {
            user_id: user.id,
            bristol_type: selectedBristol,
            logged_at: new Date().toISOString(),
          },
        ])
        .select()
        .single();

      if (error) throw error;

      setBristolLogs([data, ...bristolLogs]);
      setSelectedBristol(null);
      toast.success("Bristol scale logged!");
    } catch (error) {
      toast.error("Failed to log");
    }
  };

  const logSymptoms = async () => {
    if (selectedSymptoms.length === 0) return;

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('symptom_logs')
        .insert([
          {
            user_id: user.id,
            symptoms: selectedSymptoms,
            severity: symptomSeverity,
            logged_at: new Date().toISOString(),
          },
        ])
        .select()
        .single();

      if (error) throw error;

      setSymptomLogs([data, ...symptomLogs]);
      setSelectedSymptoms([]);
      setSymptomSeverity(3);
      toast.success("Symptoms logged!");
    } catch (error) {
      toast.error("Failed to log symptoms");
    }
  };

  const toggleSymptom = (symptom: string) => {
    setSelectedSymptoms(prev => 
      prev.includes(symptom) 
        ? prev.filter(s => s !== symptom)
        : [...prev, symptom]
    );
  };

  return (
    <div className="w-full">
      <div className="flex flex-col gap-6 w-full">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-entero-text">Logs</h1>
            <p className="text-entero-muted mt-1">
              Track your meals, bowel movements, and symptoms
            </p>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-white/50 rounded-2xl p-1">
              <TabsTrigger value="meals" className="gap-2 rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-sm">
                <Utensils className="w-4 h-4" />
                Meals
              </TabsTrigger>
              <TabsTrigger value="bristol" className="gap-2 rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-sm">
                <Activity className="w-4 h-4" />
                Bristol Scale
              </TabsTrigger>
              <TabsTrigger value="symptoms" className="gap-2 rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-sm">
                <AlertCircle className="w-4 h-4" />
                Symptoms
              </TabsTrigger>
            </TabsList>

          {/* Meals Tab */}
          <TabsContent value="meals" className="space-y-4">
            <Card className="card-glass">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-entero-text">
                  <Plus className="w-5 h-5" />
                  Log a Meal
                </CardTitle>
              </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>What did you eat?</Label>
                    <Textarea
                      placeholder="Describe your meal... (e.g., 'Oatmeal with blueberries and almond milk')"
                      value={newMeal.description}
                      onChange={(e) => {
                        setNewMeal({ ...newMeal, description: e.target.value });
                        if (mealAnalysis) clearMealAnalysis();
                      }}
                    />
                  </div>
                  
                  {/* AI Analysis Button */}
                  {newMeal.description && (
                    <Button
                      variant="outline"
                      onClick={analyzeMealWithAI}
                      disabled={analyzingMeal}
                      className="w-full gap-2 rounded-xl border-entero-accent/30 text-entero-accent hover:bg-entero-accent/5"
                    >
                      {analyzingMeal ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Analyzing with AI...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" />
                          Analyze Gut-Friendliness with AI
                        </>
                      )}
                    </Button>
                  )}
                  
                  {/* AI Analysis Results */}
                  {mealAnalysis && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="rounded-2xl bg-gradient-to-br from-entero-accent/5 to-entero-lavender/5 border border-entero-accent/20 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-entero-text flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-entero-accent" />
                          AI Analysis
                        </h4>
                        <button
                          onClick={clearMealAnalysis}
                          className="text-entero-muted hover:text-entero-text"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      
                      {/* Gut Friendliness Score */}
                      <div className="flex items-center gap-3">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold ${
                          mealAnalysis.gut_friendliness_score >= 70 ? 'bg-green-500' :
                          mealAnalysis.gut_friendliness_score >= 40 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}>
                          {mealAnalysis.gut_friendliness_score}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-entero-text">Gut-Friendliness Score</p>
                          <p className="text-xs text-entero-muted">
                            Fiber: {mealAnalysis.fiber_content} • Risk: {mealAnalysis.inflammatory_risk}
                          </p>
                        </div>
                      </div>
                      
                      {/* Benefits */}
                      {mealAnalysis.benefits.length > 0 && (
                        <div>
                          <p className="text-xs font-medium text-entero-muted mb-1">Benefits:</p>
                          <div className="flex flex-wrap gap-1">
                            {mealAnalysis.benefits.map((benefit, i) => (
                              <Badge key={i} variant="secondary" className="bg-green-500/10 text-green-700 text-xs">
                                {benefit}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {/* Potential Triggers */}
                      {mealAnalysis.potential_triggers.length > 0 && (
                        <div>
                          <p className="text-xs font-medium text-entero-muted mb-1">Potential Triggers:</p>
                          <div className="flex flex-wrap gap-1">
                            {mealAnalysis.potential_triggers.map((trigger, i) => (
                              <Badge key={i} variant="secondary" className="bg-orange-500/10 text-orange-700 text-xs">
                                {trigger}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {/* Recommendations */}
                      <p className="text-sm text-entero-text bg-white/50 rounded-lg p-2">
                        <span className="font-medium">Tip:</span> {mealAnalysis.recommendations}
                      </p>
                    </motion.div>
                  )}
                  
                  <div className="space-y-2">
                    <Label>Meal Type</Label>
                    <Select
                      value={newMeal.meal_type}
                      onValueChange={(v) => setNewMeal({ ...newMeal, meal_type: v })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="breakfast">Breakfast</SelectItem>
                        <SelectItem value="lunch">Lunch</SelectItem>
                        <SelectItem value="dinner">Dinner</SelectItem>
                        <SelectItem value="snack">Snack</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button 
                    onClick={logMeal} 
                    disabled={!newMeal.description} 
                    className="w-full rounded-full bg-entero-accent hover:bg-entero-violet text-white shadow-lg shadow-entero-accent/25 transition-all duration-200 hover:scale-[1.02]"
                  >
                    Log Meal
                  </Button>
                </CardContent>
              </Card>

            {/* Recent Meals */}
            <Card className="card-glass">
              <CardHeader>
                <CardTitle className="text-entero-text">Recent Meals</CardTitle>
              </CardHeader>
                <CardContent>
                  {meals.length === 0 ? (
                    <p className="text-center text-muted-foreground py-4">No meals logged yet</p>
                  ) : (
                    <div className="space-y-3">
                      {meals.map((meal) => (
                        <div key={meal.id} className="flex items-start gap-3 p-4 rounded-2xl bg-white/50 border border-black/5">
                          <Utensils className="w-4 h-4 text-primary mt-1" />
                          <div className="flex-1">
                            <p className="font-medium">{meal.description}</p>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <Badge variant="secondary" className="text-xs">
                                {meal.meal_type}
                              </Badge>
                              <span>{formatRelativeTime(meal.logged_at)}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

          {/* Bristol Scale Tab */}
          <TabsContent value="bristol" className="space-y-4">
            <Card className="card-glass">
              <CardHeader>
                <CardTitle className="text-entero-text">Log Bristol Stool Scale</CardTitle>
                <CardDescription className="text-entero-muted">
                  Select the type that best matches your most recent bowel movement
                </CardDescription>
              </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 gap-2">
                    {BRISTOL_TYPES.map((bristol) => (
                      <button
                        key={bristol.type}
                        onClick={() => setSelectedBristol(bristol.type)}
                        className={`flex items-center gap-4 p-4 rounded-lg border-2 transition-all ${
                          selectedBristol === bristol.type
                            ? "border-primary bg-primary/5"
                            : "border-transparent bg-muted/50 hover:bg-muted"
                        }`}
                      >
                        <div className={`w-12 h-12 ${bristol.color} rounded-lg flex items-center justify-center text-2xl`}>
                          {bristol.emoji}
                        </div>
                        <div className="text-left flex-1">
                          <p className="font-medium">Type {bristol.type}: {getBristolName(bristol.type)}</p>
                          <p className="text-sm text-muted-foreground">{getBristolDescription(bristol.type)}</p>
                        </div>
                        <Badge variant={bristol.type <= 2 ? 'destructive' : bristol.type >= 6 ? 'secondary' : 'default'}>
                          {getBristolIndication(bristol.type)}
                        </Badge>
                      </button>
                    ))}
                  </div>
                  <Button 
                    onClick={logBristol} 
                    disabled={!selectedBristol} 
                    className="w-full"
                  >
                    Log Bristol Scale
                  </Button>
                </CardContent>
              </Card>

              {/* Recent Bristol Logs */}
              <Card>
                <CardHeader>
                  <CardTitle>Recent Logs</CardTitle>
                </CardHeader>
                <CardContent>
                  {bristolLogs.length === 0 ? (
                    <p className="text-center text-muted-foreground py-4">No logs yet</p>
                  ) : (
                    <div className="space-y-3">
                      {bristolLogs.map((log) => (
                        <div key={log.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">
                              {BRISTOL_TYPES.find(b => b.type === log.bristol_type)?.emoji}
                            </span>
                            <div>
                              <p className="font-medium">Type {log.bristol_type}</p>
                              <p className="text-xs text-muted-foreground">
                                {formatRelativeTime(log.logged_at)}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Symptoms Tab */}
            <TabsContent value="symptoms" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Log Symptoms</CardTitle>
                  <CardDescription>
                    Track symptoms to identify patterns and triggers
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Select Symptoms</Label>
                    <div className="flex flex-wrap gap-2">
                      {SYMPTOMS.map((symptom) => (
                        <button
                          key={symptom}
                          onClick={() => toggleSymptom(symptom)}
                          className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                            selectedSymptoms.includes(symptom)
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted hover:bg-muted/80"
                          }`}
                        >
                          {symptom}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Severity (1-5)</Label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((level) => (
                        <button
                          key={level}
                          onClick={() => setSymptomSeverity(level)}
                          className={`w-10 h-10 rounded-lg font-semibold transition-colors ${
                            symptomSeverity === level
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted hover:bg-muted/80"
                          }`}
                        >
                          {level}
                        </button>
                      ))}
                    </div>
                  </div>
                  <Button 
                    onClick={logSymptoms} 
                    disabled={selectedSymptoms.length === 0} 
                    className="w-full"
                  >
                    Log Symptoms
                  </Button>
                </CardContent>
              </Card>

              {/* Recent Symptom Logs */}
              <Card>
                <CardHeader>
                  <CardTitle>Recent Symptoms</CardTitle>
                </CardHeader>
                <CardContent>
                  {symptomLogs.length === 0 ? (
                    <p className="text-center text-muted-foreground py-4">No symptoms logged</p>
                  ) : (
                    <div className="space-y-3">
                      {symptomLogs.map((log) => (
                        <div key={log.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                          <div>
                            <div className="flex flex-wrap gap-1 mb-1">
                              {log.symptoms.map((symptom) => (
                                <Badge key={symptom} variant="secondary" className="text-xs">
                                  {symptom}
                                </Badge>
                              ))}
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {formatRelativeTime(log.logged_at)}
                            </p>
                          </div>
                          <Badge variant={log.severity >= 4 ? 'destructive' : log.severity >= 3 ? 'secondary' : 'default'}>
                            Severity: {log.severity}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { createClient } from "@/lib/supabase/client";
import { 
  Clock, 
  Play, 
  CheckCircle2,
  Info, 
  Droplets, 
  Carrot,
  RotateCcw,
  Calendar,
  History,
  AlertCircle,
  Trash2,
  Pencil
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { getMotilityScore } from "@/lib/utils";
import type { TransitTest } from "@/types";

const MOTILITY_FACTS = [
  "The 'migrating motor complex' cleans your gut between meals - that's why spacing meals matters!",
  "Transit time affects nutrient absorption - too fast means less absorption.",
  "Stress can slow transit time by up to 50% through the gut-brain axis.",
  "Fiber types matter: soluble slows transit, insoluble speeds it up.",
  "The ideal transit time is 12-48 hours for optimal health.",
  "Blue dye is safe and commonly used in clinical transit time studies.",
  "Your gut microbiome can influence transit time by several hours.",
];

export default function TransitTestPage() {
  const [activeTest, setActiveTest] = useState<TransitTest | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showResults, setShowResults] = useState(false);
  const [currentFactIndex, setCurrentFactIndex] = useState(0);
  const [testHistory, setTestHistory] = useState<TransitTest[]>([]);
  const [testToDelete, setTestToDelete] = useState<TransitTest | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [testToEdit, setTestToEdit] = useState<TransitTest | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editDuration, setEditDuration] = useState("");
  const [editStartTime, setEditStartTime] = useState("");
  const [editTestType, setEditTestType] = useState<'blue_dye' | 'beet'>('blue_dye');
  
  // Manual entry states
  const [manualStartTime, setManualStartTime] = useState("");
  const [manualEndTime, setManualEndTime] = useState("");
  const [manualDuration, setManualDuration] = useState("");
  const [manualTestType, setManualTestType] = useState<'blue_dye' | 'beet'>('blue_dye');

  const supabase = createClient();

  useEffect(() => {
    loadTestData();
    const interval = setInterval(() => {
      setCurrentFactIndex((prev) => (prev + 1) % MOTILITY_FACTS.length);
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (activeTest && activeTest.status === 'in_progress') {
      interval = setInterval(() => {
        const start = new Date(activeTest.start_time).getTime();
        setElapsedTime(Date.now() - start);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [activeTest]);

  const loadTestData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: activeTests } = await supabase
        .from('transit_tests')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'in_progress')
        .order('created_at', { ascending: false })
        .limit(1);

      if (activeTests && activeTests.length > 0) {
        setActiveTest(activeTests[0]);
        const start = new Date(activeTests[0].start_time).getTime();
        setElapsedTime(Date.now() - start);
      }

      const { data: history } = await supabase
        .from('transit_tests')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'completed')
        .order('created_at', { ascending: false })
        .limit(10);

      if (history) {
        setTestHistory(history);
      }
    } catch (error) {
      console.error('Error loading test data:', error);
    } finally {
      setLoading(false);
    }
  };

  const startTest = async (testType: 'blue_dye' | 'beet') => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error("Please sign in to start a test");
        return;
      }

      const { data, error } = await supabase
        .from('transit_tests')
        .insert([
          {
            user_id: user.id,
            test_type: testType,
            start_time: new Date().toISOString(),
            status: 'in_progress',
          },
        ])
        .select()
        .single();

      if (error) throw error;

      setActiveTest(data);
      setElapsedTime(0);
      toast.success("Transit test started! Check your stool for color change.");
    } catch (error) {
      toast.error("Failed to start test");
      console.error(error);
    }
  };

  const endTest = async () => {
    if (!activeTest) return;

    try {
      const endTime = new Date().toISOString();
      const startTime = new Date(activeTest.start_time).getTime();
      const endTimeMs = new Date(endTime).getTime();
      const transitTimeHours = (endTimeMs - startTime) / (1000 * 60 * 60);

      const motilityInfo = getMotilityScore(transitTimeHours);

      const { data, error } = await supabase
        .from('transit_tests')
        .update({
          end_time: endTime,
          transit_time_hours: transitTimeHours,
          motility_score: motilityInfo.score,
          status: 'completed',
        })
        .eq('id', activeTest.id)
        .select()
        .single();

      if (error) throw error;

      setActiveTest(data);
      setShowResults(true);
      toast.success(`Test completed! Transit time: ${transitTimeHours.toFixed(1)} hours`);
      
      // Refresh history
      loadTestData();
    } catch (error) {
      toast.error("Failed to complete test");
      console.error(error);
    }
  };

  const cancelTest = async () => {
    if (!activeTest) return;

    try {
      await supabase
        .from('transit_tests')
        .update({ status: 'cancelled' })
        .eq('id', activeTest.id);

      setActiveTest(null);
      setElapsedTime(0);
      toast.info("Test cancelled");
    } catch (error) {
      toast.error("Failed to cancel test");
    }
  };

  // Manual entry for past tests
  const logPastTest = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error("Please sign in to log a test");
        return;
      }

      let transitTimeHours: number;
      let startTimeStr: string;
      let endTimeStr: string;

      // Calculate based on input method
      if (manualDuration) {
        // User entered duration directly
        transitTimeHours = parseFloat(manualDuration);
        if (isNaN(transitTimeHours) || transitTimeHours <= 0) {
          toast.error("Please enter a valid duration");
          return;
        }
        // Use current time minus duration as start time
        const now = new Date();
        const start = new Date(now.getTime() - transitTimeHours * 60 * 60 * 1000);
        startTimeStr = start.toISOString();
        endTimeStr = now.toISOString();
      } else if (manualStartTime && manualEndTime) {
        // User entered start and end times
        const start = new Date(manualStartTime);
        const end = new Date(manualEndTime);
        
        if (isNaN(start.getTime()) || isNaN(end.getTime())) {
          toast.error("Please enter valid dates");
          return;
        }
        
        if (end <= start) {
          toast.error("End time must be after start time");
          return;
        }
        
        transitTimeHours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
        startTimeStr = start.toISOString();
        endTimeStr = end.toISOString();
      } else {
        toast.error("Please enter either duration OR start and end times");
        return;
      }

      const motilityInfo = getMotilityScore(transitTimeHours);

      const { data, error } = await supabase
        .from('transit_tests')
        .insert([
          {
            user_id: user.id,
            test_type: manualTestType,
            start_time: startTimeStr,
            end_time: endTimeStr,
            transit_time_hours: transitTimeHours,
            motility_score: motilityInfo.score,
            status: 'completed',
          },
        ])
        .select()
        .single();

      if (error) throw error;

      toast.success(`Test logged! Transit time: ${transitTimeHours.toFixed(1)} hours`);
      
      // Clear form
      setManualStartTime("");
      setManualEndTime("");
      setManualDuration("");
      
      // Show results
      setActiveTest(data);
      setShowResults(true);
      
      // Refresh history
      loadTestData();
    } catch (error) {
      toast.error("Failed to log test");
      console.error(error);
    }
  };

  const formatElapsedTime = (ms: number) => {
    const hours = Math.floor(ms / (1000 * 60 * 60));
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((ms % (1000 * 60)) / 1000);
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const dismissResults = () => {
    setShowResults(false);
    setActiveTest(null);
    setElapsedTime(0);
  };

  const deleteTest = async () => {
    if (!testToDelete) return;

    try {
      setIsDeleting(true);
      const { error } = await supabase
        .from('transit_tests')
        .delete()
        .eq('id', testToDelete.id);

      if (error) throw error;

      setTestHistory(prev => prev.filter(t => t.id !== testToDelete.id));
      toast.success("Test deleted successfully");
      setTestToDelete(null);
    } catch (error) {
      toast.error("Failed to delete test");
      console.error(error);
    } finally {
      setIsDeleting(false);
    }
  };

  const openEditDialog = (test: TransitTest) => {
    setTestToEdit(test);
    setEditDuration(test.transit_time_hours?.toString() || "");
    setEditStartTime(test.start_time ? new Date(test.start_time).toISOString().slice(0, 16) : "");
    setEditTestType(test.test_type);
  };

  const saveEdit = async () => {
    if (!testToEdit) return;

    const transitTimeHours = parseFloat(editDuration);
    if (isNaN(transitTimeHours) || transitTimeHours <= 0) {
      toast.error("Please enter a valid duration");
      return;
    }

    const startTime = new Date(editStartTime);
    if (isNaN(startTime.getTime())) {
      toast.error("Please enter a valid start time");
      return;
    }

    try {
      setIsEditing(true);
      
      // Recalculate motility score based on new duration
      const motilityInfo = getMotilityScore(transitTimeHours);
      
      // Calculate new end time based on start time and duration
      const newEndTime = new Date(startTime.getTime() + transitTimeHours * 60 * 60 * 1000);

      const { error } = await supabase
        .from('transit_tests')
        .update({
          start_time: startTime.toISOString(),
          end_time: newEndTime.toISOString(),
          transit_time_hours: transitTimeHours,
          motility_score: motilityInfo.score,
          test_type: editTestType,
        })
        .eq('id', testToEdit.id);

      if (error) throw error;

      // Update local state
      setTestHistory(prev => prev.map(t => 
        t.id === testToEdit.id 
          ? { 
              ...t, 
              start_time: startTime.toISOString(),
              end_time: newEndTime.toISOString(),
              transit_time_hours: transitTimeHours,
              motility_score: motilityInfo.score,
              test_type: editTestType,
            }
          : t
      ));
      
      toast.success("Test updated successfully");
      setTestToEdit(null);
    } catch (error) {
      toast.error("Failed to update test");
      console.error(error);
    } finally {
      setIsEditing(false);
    }
  };

  // Calculate current elapsed hours for the active test
  const getCurrentElapsedHours = () => {
    if (!activeTest) return 0;
    const start = new Date(activeTest.start_time).getTime();
    const now = Date.now();
    return (now - start) / (1000 * 60 * 60);
  };

  if (loading) {
    return (
      <div className="animate-pulse h-96 bg-white/50 rounded-3xl" />
    );
  }

  return (
    <div className="w-full">
      <div className="flex flex-col gap-6 w-full">
        {/* Header */}
        <div className="mb-2">
          <h1 className="text-4xl font-bold tracking-tight text-entero-text">Smart Transit Testing</h1>
          <p className="text-entero-muted mt-1">
            Track your gut transit time to understand your motility
          </p>
        </div>

        {/* Active Test Timer */}
        {activeTest && activeTest.status === 'in_progress' && !showResults && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <Card className="card-glass border-entero-accent/20">
              <CardContent className="p-8">
                <div className="text-center">
                  <div className="inline-flex items-center gap-2 mb-4">
                    <span className="relative flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-entero-accent opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-entero-accent"></span>
                    </span>
                    <Badge variant="secondary" className="bg-entero-accent/10 text-entero-accent border-0">Test In Progress</Badge>
                  </div>

                  <div className="text-6xl md:text-8xl font-mono font-bold tracking-tighter mb-6 text-entero-text">
                    {formatElapsedTime(elapsedTime)}
                  </div>

                  <p className="text-entero-muted mb-2">
                    Started {new Date(activeTest.start_time).toLocaleString()}
                  </p>
                  
                  <p className="text-sm text-entero-muted mb-6">
                    Elapsed: {getCurrentElapsedHours().toFixed(1)} hours
                  </p>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentFactIndex}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="bg-white/50 rounded-2xl p-4 mb-6 max-w-lg mx-auto border border-black/5"
                    >
                      <div className="flex items-start gap-3">
                        <Info className="w-5 h-5 text-entero-accent flex-shrink-0 mt-0.5" />
                        <p className="text-sm text-left text-entero-text">{MOTILITY_FACTS[currentFactIndex]}</p>
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  <div className="flex flex-col gap-3 justify-center max-w-md mx-auto">
                    <Button 
                      onClick={endTest} 
                      size="lg" 
                      className="gap-2 rounded-full bg-entero-accent hover:bg-entero-violet text-white shadow-lg shadow-entero-accent/25"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      I See the Color Change - End Test
                    </Button>
                    
                    <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-3">
                      <p className="text-sm text-yellow-700 flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                        <span>
                          Don&apos;t worry if you can&apos;t click immediately! 
                          The test records your actual end time when you click this button.
                        </span>
                      </p>
                    </div>
                    
                    <Button variant="outline" onClick={cancelTest} size="lg" className="rounded-full border-black/10">
                      Cancel Test
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Test Results */}
        {showResults && activeTest?.status === 'completed' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="card-glass border-green-500/30 bg-green-500/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-entero-text">
                  <CheckCircle2 className="w-6 h-6 text-green-500" />
                  Test Complete!
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-6">
                  <div className="text-5xl font-bold mb-2 text-entero-text">
                    {typeof activeTest.transit_time_hours === 'number' 
                      ? activeTest.transit_time_hours.toFixed(1) 
                      : '0.0'}h
                  </div>
                  <Badge className="text-lg px-4 py-1 rounded-full" variant={
                    activeTest.motility_score === 'normal' ? 'default' :
                    activeTest.motility_score === 'slow' ? 'secondary' : 'destructive'
                  }>
                    {activeTest.motility_score === 'normal' ? 'Normal Motility' :
                     activeTest.motility_score === 'slow' ? 'Slow Motility' : 'Fast Motility'}
                  </Badge>
                  <div className="mt-4 text-sm text-entero-muted">
                    <p>Start: {activeTest.start_time ? new Date(activeTest.start_time).toLocaleString() : 'N/A'}</p>
                    <p>End: {activeTest.end_time ? new Date(activeTest.end_time).toLocaleString() : 'N/A'}</p>
                  </div>
                  <p className="text-entero-muted mt-4 max-w-md mx-auto">
                    {activeTest.motility_score === 'normal' 
                      ? "Great! Your transit time is in the optimal range (12-48 hours)."
                      : activeTest.motility_score === 'slow'
                      ? "Your transit time is slower than optimal. Try increasing fiber and hydration."
                      : "Your transit time is faster than optimal. Consider foods that slow transit."}
                  </p>
                </div>
              </CardContent>
              <CardFooter className="justify-center">
                <Button 
                  onClick={dismissResults}
                  className="rounded-full bg-entero-accent hover:bg-entero-violet"
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Start New Test
                </Button>
              </CardFooter>
            </Card>
          </motion.div>
        )}

        {/* New Test Options */}
        {!activeTest && !showResults && (
          <Tabs defaultValue="live" className="w-full">
            <TabsList className="grid w-full grid-cols-3 bg-white/50 rounded-2xl p-1">
              <TabsTrigger value="live" className="gap-2 rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-sm">
                <Play className="w-4 h-4" />
                Live Test
              </TabsTrigger>
              <TabsTrigger value="manual" className="gap-2 rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-sm">
                <Calendar className="w-4 h-4" />
                Log Past Test
              </TabsTrigger>
              <TabsTrigger value="history" className="gap-2 rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-sm">
                <History className="w-4 h-4" />
                History
              </TabsTrigger>
            </TabsList>

            {/* Live Test Tab */}
            <TabsContent value="live" className="space-y-4">
              <Tabs defaultValue="blue-dye" className="w-full">
                <TabsList className="grid w-full grid-cols-2 bg-white/50 rounded-2xl p-1">
                  <TabsTrigger value="blue-dye" className="gap-2 rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-sm">
                    <Droplets className="w-4 h-4" />
                    Blue Dye Test
                  </TabsTrigger>
                  <TabsTrigger value="beet" className="gap-2 rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-sm">
                    <Carrot className="w-4 h-4" />
                    Beet Test
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="blue-dye">
                  <Card className="card-glass">
                    <CardHeader>
                      <CardTitle className="text-entero-text">Blue Dye Transit Test</CardTitle>
                      <CardDescription className="text-entero-muted">
                        The clinical standard for measuring gut transit time
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <h4 className="font-semibold text-entero-text">Instructions:</h4>
                        <ol className="list-decimal list-inside space-y-2 text-sm text-entero-muted">
                          <li>Mix 1 teaspoon of blue food coloring with water</li>
                          <li>Drink on an empty stomach (morning is best)</li>
                          <li>Click &quot;Start Test&quot; to begin the timer</li>
                          <li>Check your stool for blue/green color over the next 24-72 hours</li>
                          <li>When you see blue, click &quot;I See the Color Change - End Test&quot;</li>
                        </ol>
                      </div>
                      <div className="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-4">
                        <div className="flex items-start gap-2">
                          <Info className="w-4 h-4 text-blue-500 mt-0.5" />
                          <p className="text-sm text-blue-700 dark:text-blue-300">
                            Blue dye is safe and commonly used in clinical studies. 
                            Normal transit time is 12-48 hours. You can close the app - 
                            the timer keeps running in the background!
                          </p>
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter>
                      <Button 
                        onClick={() => startTest('blue_dye')} 
                        className="w-full gap-2 rounded-full bg-entero-accent hover:bg-entero-violet text-white shadow-lg shadow-entero-accent/25 transition-all duration-200 hover:scale-[1.02]"
                      >
                        <Play className="w-4 h-4" />
                        Start Blue Dye Test Now
                      </Button>
                    </CardFooter>
                  </Card>
                </TabsContent>

                <TabsContent value="beet">
                  <Card className="card-glass">
                    <CardHeader>
                      <CardTitle className="text-entero-text">Beet Transit Test</CardTitle>
                      <CardDescription className="text-entero-muted">
                        Natural alternative using beetroot
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <h4 className="font-semibold text-entero-text">Instructions:</h4>
                        <ol className="list-decimal list-inside space-y-2 text-sm text-entero-muted">
                          <li>Eat 1 cup of cooked beets or drink 8oz beet juice</li>
                          <li>Do this on an empty stomach</li>
                          <li>Click &quot;Start Test&quot; to begin the timer</li>
                          <li>Check your stool for red/purple color over the next 24-72 hours</li>
                          <li>When you see red, click &quot;I See the Color Change - End Test&quot;</li>
                        </ol>
                      </div>
                      <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4">
                        <div className="flex items-start gap-2">
                          <Info className="w-4 h-4 text-red-500 mt-0.5" />
                          <p className="text-sm text-red-700 dark:text-red-300">
                            Beets contain betalains that give a distinct red color to stool. 
                            Don&apos;t be alarmed by the red color - it&apos;s completely normal!
                          </p>
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter>
                      <Button 
                        onClick={() => startTest('beet')} 
                        className="w-full gap-2 rounded-full bg-entero-accent hover:bg-entero-violet text-white shadow-lg shadow-entero-accent/25 transition-all duration-200 hover:scale-[1.02]"
                      >
                        <Play className="w-4 h-4" />
                        Start Beet Test Now
                      </Button>
                    </CardFooter>
                  </Card>
                </TabsContent>
              </Tabs>
            </TabsContent>

            {/* Manual Entry Tab */}
            <TabsContent value="manual">
              <Card className="card-glass">
                <CardHeader>
                  <CardTitle className="text-entero-text">Log a Past Test</CardTitle>
                  <CardDescription className="text-entero-muted">
                    Already completed a transit test? Log it here without waiting.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Test Type</Label>
                    <Tabs value={manualTestType} onValueChange={(v) => setManualTestType(v as 'blue_dye' | 'beet')} className="w-full">
                      <TabsList className="grid w-full grid-cols-2 bg-white/50 rounded-2xl p-1">
                        <TabsTrigger value="blue_dye" className="gap-2 rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-sm">
                          <Droplets className="w-4 h-4" />
                          Blue Dye
                        </TabsTrigger>
                        <TabsTrigger value="beet" className="gap-2 rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-sm">
                          <Carrot className="w-4 h-4" />
                          Beet
                        </TabsTrigger>
                      </TabsList>
                    </Tabs>
                  </div>

                  <div className="space-y-4 pt-4 border-t border-black/5">
                    <p className="text-sm font-medium text-entero-text">Option 1: Enter Duration</p>
                    <div className="space-y-2">
                      <Label htmlFor="duration">Duration (hours)</Label>
                      <Input
                        id="duration"
                        type="number"
                        step="0.1"
                        placeholder="e.g., 28.5"
                        value={manualDuration}
                        onChange={(e) => {
                          setManualDuration(e.target.value);
                          setManualStartTime("");
                          setManualEndTime("");
                        }}
                        className="rounded-xl"
                      />
                      <p className="text-xs text-entero-muted">
                        Enter the total hours it took to see the color change
                      </p>
                    </div>
                  </div>

                  <div className="relative py-2">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-black/10"></div>
                    </div>
                    <div className="relative flex justify-center">
                      <span className="bg-white px-2 text-xs text-entero-muted">OR</span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <p className="text-sm font-medium text-entero-text">Option 2: Enter Start and End Times</p>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="startTime">Start Time</Label>
                        <Input
                          id="startTime"
                          type="datetime-local"
                          value={manualStartTime}
                          onChange={(e) => {
                            setManualStartTime(e.target.value);
                            setManualDuration("");
                          }}
                          className="rounded-xl"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="endTime">End Time (when you saw color)</Label>
                        <Input
                          id="endTime"
                          type="datetime-local"
                          value={manualEndTime}
                          onChange={(e) => {
                            setManualEndTime(e.target.value);
                            setManualDuration("");
                          }}
                          className="rounded-xl"
                        />
                      </div>
                    </div>
                  </div>

                  <Button 
                    onClick={logPastTest}
                    className="w-full gap-2 rounded-full bg-entero-accent hover:bg-entero-violet text-white shadow-lg shadow-entero-accent/25 transition-all duration-200 hover:scale-[1.02]"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Log Test Result
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            {/* History Tab */}
            <TabsContent value="history">
              <Card className="card-glass">
                <CardHeader>
                  <CardTitle className="text-entero-text">Test History</CardTitle>
                  <CardDescription className="text-entero-muted">
                    Your previous transit time tests
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {testHistory.length === 0 ? (
                    <div className="text-center py-8">
                      <Clock className="w-12 h-12 text-entero-muted mx-auto mb-3" />
                      <p className="text-entero-muted">No tests completed yet</p>
                      <p className="text-sm text-entero-muted mt-1">
                        Start a live test or log a past test to see your history
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {testHistory.map((test) => (
                        <div
                          key={test.id}
                          className="flex items-center justify-between p-4 rounded-2xl bg-white/50 border border-black/5 group"
                        >
                          <div className="flex items-center gap-3">
                            {test.test_type === 'blue_dye' ? (
                              <Droplets className="w-5 h-5 text-blue-500" />
                            ) : (
                              <Carrot className="w-5 h-5 text-red-500" />
                            )}
                            <div>
                              <p className="font-medium text-entero-text">
                                {typeof test.transit_time_hours === 'number' 
                                  ? `${test.transit_time_hours.toFixed(1)} hours`
                                  : 'Unknown duration'}
                              </p>
                              <p className="text-xs text-entero-muted">
                                {new Date(test.created_at).toLocaleDateString()} • {test.test_type === 'blue_dye' ? 'Blue Dye' : 'Beet'}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className="rounded-full" variant={
                              test.motility_score === 'normal' ? 'default' :
                              test.motility_score === 'slow' ? 'secondary' : 'destructive'
                            }>
                              {test.motility_score || 'unknown'}
                            </Badge>
                            <button
                              onClick={() => openEditDialog(test)}
                              className="p-2 rounded-full text-entero-muted hover:text-entero-accent hover:bg-entero-accent/10 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                              title="Edit test"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setTestToDelete(test)}
                              className="p-2 rounded-full text-entero-muted hover:text-red-500 hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                              title="Delete test"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!testToDelete} onOpenChange={(open) => !open && setTestToDelete(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-entero-text">
              <Trash2 className="w-5 h-5 text-red-500" />
              Delete Test Result
            </DialogTitle>
            <DialogDescription className="text-entero-muted">
              Are you sure you want to delete this transit test? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          
          {testToDelete && (
            <div className="bg-white/50 rounded-xl p-4 border border-black/5">
              <div className="flex items-center gap-3">
                {testToDelete.test_type === 'blue_dye' ? (
                  <Droplets className="w-5 h-5 text-blue-500" />
                ) : (
                  <Carrot className="w-5 h-5 text-red-500" />
                )}
                <div>
                  <p className="font-medium text-entero-text">
                    {typeof testToDelete.transit_time_hours === 'number' 
                      ? `${testToDelete.transit_time_hours.toFixed(1)} hours`
                      : 'Unknown duration'}
                  </p>
                  <p className="text-xs text-entero-muted">
                    {new Date(testToDelete.created_at).toLocaleDateString()} • {testToDelete.test_type === 'blue_dye' ? 'Blue Dye' : 'Beet'}
                  </p>
                </div>
              </div>
            </div>
          )}
          
          <DialogFooter className="flex gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setTestToDelete(null)}
              disabled={isDeleting}
              className="rounded-full flex-1 sm:flex-none"
            >
              Cancel
            </Button>
            <Button
              onClick={deleteTest}
              disabled={isDeleting}
              className="rounded-full bg-red-500 hover:bg-red-600 text-white flex-1 sm:flex-none"
            >
              {isDeleting ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!testToEdit} onOpenChange={(open) => !open && setTestToEdit(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-entero-text">
              <Pencil className="w-5 h-5 text-entero-accent" />
              Edit Test Result
            </DialogTitle>
            <DialogDescription className="text-entero-muted">
              Update the transit time and test type for this entry.
            </DialogDescription>
          </DialogHeader>
          
          {testToEdit && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Test Type</Label>
                <Tabs value={editTestType} onValueChange={(v) => setEditTestType(v as 'blue_dye' | 'beet')} className="w-full">
                  <TabsList className="grid w-full grid-cols-2 bg-white/50 rounded-2xl p-1">
                    <TabsTrigger value="blue_dye" className="gap-2 rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-sm">
                      <Droplets className="w-4 h-4" />
                      Blue Dye
                    </TabsTrigger>
                    <TabsTrigger value="beet" className="gap-2 rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-sm">
                      <Carrot className="w-4 h-4" />
                      Beet
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>

              <div className="space-y-2">
                <Label htmlFor="editStartTime">Start Time</Label>
                <Input
                  id="editStartTime"
                  type="datetime-local"
                  value={editStartTime}
                  onChange={(e) => setEditStartTime(e.target.value)}
                  className="rounded-xl"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="editDuration">Duration (hours)</Label>
                <Input
                  id="editDuration"
                  type="number"
                  step="0.1"
                  placeholder="e.g., 28.5"
                  value={editDuration}
                  onChange={(e) => setEditDuration(e.target.value)}
                  className="rounded-xl"
                />
                <p className="text-xs text-entero-muted">
                  The end time will be automatically recalculated based on start time + duration.
                </p>
              </div>
            </div>
          )}
          
          <DialogFooter className="flex gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setTestToEdit(null)}
              disabled={isEditing}
              className="rounded-full flex-1 sm:flex-none"
            >
              Cancel
            </Button>
            <Button
              onClick={saveEdit}
              disabled={isEditing || !editDuration}
              className="rounded-full bg-entero-accent hover:bg-entero-violet text-white flex-1 sm:flex-none"
            >
              {isEditing ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

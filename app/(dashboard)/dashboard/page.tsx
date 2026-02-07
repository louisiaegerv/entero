"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/client";
import { 
  Activity, 
  ChefHat, 
  Clock, 
  MessageCircle, 
  Utensils,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Sparkles
} from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import type { TransitTest, MealLog, BristolLog, DashboardStats } from "@/types";
import { formatDuration, getMotilityScore } from "@/lib/utils";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [activeTest, setActiveTest] = useState<TransitTest | null>(null);
  const [stats, setStats] = useState<DashboardStats>({
    total_meals_logged_7d: 0,
    symptom_count_7d: 0,
  });
  const [recentLogs, setRecentLogs] = useState<(MealLog | BristolLog)[]>([]);

  const supabase = createClient();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Get active transit test
      const { data: activeTests } = await supabase
        .from('transit_tests')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'in_progress')
        .order('created_at', { ascending: false })
        .limit(1);

      if (activeTests && activeTests.length > 0) {
        setActiveTest(activeTests[0]);
      }

      // Get latest completed transit test
      const { data: latestTest } = await supabase
        .from('transit_tests')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'completed')
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      // Get average transit time from last 7 days
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      
      const { data: recentTests } = await supabase
        .from('transit_tests')
        .select('transit_time_hours')
        .eq('user_id', user.id)
        .eq('status', 'completed')
        .gte('created_at', sevenDaysAgo.toISOString())
        .order('created_at', { ascending: false });

      const avgTransitTime = recentTests && recentTests.length > 0
        ? recentTests.reduce((sum, t) => sum + (t.transit_time_hours || 0), 0) / recentTests.length
        : null;

      // Get latest Bristol log
      const { data: latestBristol } = await supabase
        .from('bristol_logs')
        .select('*')
        .eq('user_id', user.id)
        .order('logged_at', { ascending: false })
        .limit(1)
        .single();

      // Get average Bristol from last 7 days
      const { data: recentBristols } = await supabase
        .from('bristol_logs')
        .select('bristol_type')
        .eq('user_id', user.id)
        .gte('logged_at', sevenDaysAgo.toISOString());

      const avgBristol = recentBristols && recentBristols.length > 0
        ? recentBristols.reduce((sum, b) => sum + b.bristol_type, 0) / recentBristols.length
        : null;

      // Get meals logged in last 7 days
      const { data: meals7d, count: mealsCount } = await supabase
        .from('meal_logs')
        .select('*', { count: 'exact' })
        .eq('user_id', user.id)
        .gte('logged_at', sevenDaysAgo.toISOString());

      // Get symptoms logged in last 7 days
      const { data: symptoms7d, count: symptomsCount } = await supabase
        .from('symptom_logs')
        .select('*', { count: 'exact' })
        .eq('user_id', user.id)
        .gte('logged_at', sevenDaysAgo.toISOString());

      setStats({
        latest_transit_time: latestTest?.transit_time_hours || undefined,
        average_transit_time_7d: avgTransitTime || undefined,
        latest_bristol_type: latestBristol?.bristol_type || undefined,
        average_bristol_7d: avgBristol || undefined,
        total_meals_logged_7d: mealsCount || 0,
        symptom_count_7d: symptomsCount || 0,
        current_motility_score: latestTest?.motility_score || undefined,
      });

      // Get recent meal logs
      const { data: recentMeals } = await supabase
        .from('meal_logs')
        .select('*')
        .eq('user_id', user.id)
        .order('logged_at', { ascending: false })
        .limit(5);

      setRecentLogs(recentMeals || []);

    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getElapsedTime = () => {
    if (!activeTest) return 0;
    const start = new Date(activeTest.start_time).getTime();
    return Math.floor((Date.now() - start) / 1000 / 60); // minutes
  };

  const elapsedMinutes = getElapsedTime();
  const motilityInfo = stats.latest_transit_time ? getMotilityScore(stats.latest_transit_time) : null;

  if (loading) {
    return (
      <div className="space-y-6 w-full">
        <div className="animate-pulse space-y-4 w-full">
          <div className="h-10 w-48 bg-entero-accent/20 rounded-2xl" />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-36 bg-white/50 rounded-3xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      className="flex flex-col gap-8 w-full"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Welcome Header */}
      <motion.div
        variants={itemVariants}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-entero-text">
            Dashboard
          </h1>
          <p className="text-entero-muted mt-1">
            Welcome back! Here&apos;s your gut health overview.
          </p>
        </div>
        <Link href="/transit-test">
          <Button className="gap-2 rounded-full bg-entero-accent hover:bg-entero-violet text-white shadow-lg shadow-entero-accent/25 transition-all duration-200 hover:scale-[1.02] hover:-translate-y-0.5">
            <Clock className="w-4 h-4" />
            {activeTest ? "View Active Test" : "Start Transit Test"}
          </Button>
        </Link>
      </motion.div>

      {/* Active Test Card */}
      {activeTest && (
        <motion.div variants={itemVariants}>
          <Card className="card-glass border-entero-accent/20 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-entero-accent/5 to-entero-lavender/5" />
            <CardContent className="relative p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-entero-accent to-entero-violet flex items-center justify-center shadow-lg shadow-entero-accent/30 animate-pulse">
                    <Clock className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg text-entero-text">
                      Transit Test In Progress
                    </h3>
                    <p className="text-sm text-entero-muted">
                      Started {formatDuration(elapsedMinutes / 60)} ago
                    </p>
                  </div>
                </div>
                <Link href="/transit-test">
                  <Button className="rounded-full bg-entero-accent hover:bg-entero-violet shadow-lg shadow-entero-accent/25">
                    Continue Test
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Stats Grid */}
      <motion.div
        variants={itemVariants}
        className="grid gap-5 md:grid-cols-2 lg:grid-cols-4"
      >
        {[
          {
            title: "Latest Transit Time",
            value: stats.latest_transit_time ? `${stats.latest_transit_time}h` : "No data",
            subtitle: motilityInfo ? motilityInfo.label : "Take a test to see results",
            icon: Clock,
            color: "from-entero-lavender to-entero-accent",
          },
          {
            title: "Meals Logged (7d)",
            value: stats.total_meals_logged_7d,
            subtitle: stats.total_meals_logged_7d > 0 ? "Keep logging!" : "Start tracking meals",
            icon: Utensils,
            color: "from-green-400 to-emerald-500",
          },
          {
            title: "Avg Bristol Type",
            value: stats.average_bristol_7d ? `Type ${stats.average_bristol_7d.toFixed(1)}` : "No data",
            subtitle: stats.average_bristol_7d ? "Normal range" : "Log your first Bristol scale",
            icon: Activity,
            color: "from-amber-400 to-orange-500",
          },
          {
            title: "Symptoms (7d)",
            value: stats.symptom_count_7d,
            subtitle: stats.symptom_count_7d === 0 ? "Great week!" : "Track to identify triggers",
            icon: AlertCircle,
            color: "from-rose-400 to-pink-500",
          },
        ].map((stat, index) => (
          <Card key={index} className="card-glass-hover overflow-hidden group">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-medium text-entero-muted">
                {stat.title}
              </CardTitle>
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg opacity-90 group-hover:scale-110 transition-transform duration-300`}>
                <stat.icon className="h-5 w-5 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-entero-text">
                {stat.value}
              </div>
              <p className="text-xs text-entero-muted mt-1">
                {stat.subtitle}
              </p>
            </CardContent>
          </Card>
        ))}
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        variants={itemVariants}
        className="grid gap-5 md:grid-cols-2"
      >
        <Card className="card-glass-hover overflow-hidden">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center shadow-lg">
                <ChefHat className="w-6 h-6 text-white" />
              </div>
              <div>
                <CardTitle className="text-xl text-entero-text">
                  Smart Recipes
                </CardTitle>
                <CardDescription className="text-entero-muted">
                  Recipes tailored to your current motility state
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-entero-muted mb-5">
              {motilityInfo?.score === 'slow' 
                ? "Try our 'Binding Breakfast Bowl' - perfect for slow motility"
                : motilityInfo?.score === 'fast'
                ? "Try our 'Slow-It-Down Stew' - helps calm fast transit"
                : "Your motility is normal! Explore balanced recipes."}
            </p>
            <Link href="/recipes">
              <Button variant="outline" className="w-full gap-2 rounded-xl border-black/10 hover:bg-entero-accent/5 hover:border-entero-accent/30 transition-all">
                Browse Recipes
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="card-glass-hover overflow-hidden">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-entero-accent to-entero-violet flex items-center justify-center shadow-lg shadow-entero-accent/30">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <CardTitle className="text-xl text-entero-text">
                  AI Chat
                </CardTitle>
                <CardDescription className="text-entero-muted">
                  Get personalized gut health insights
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-entero-muted mb-5">
              Ask questions about your symptoms, get food recommendations, or 
              understand your transit time results with our AI assistant.
            </p>
            <Link href="/chat">
              <Button className="w-full gap-2 rounded-full bg-entero-accent hover:bg-entero-violet text-white shadow-lg shadow-entero-accent/25 transition-all duration-200 hover:scale-[1.02]">
                <MessageCircle className="w-4 h-4" />
                Start Chat
              </Button>
            </Link>
          </CardContent>
        </Card>
      </motion.div>

      {/* Recent Activity */}
      <motion.div variants={itemVariants}>
        <Card className="card-glass">
          <CardHeader>
            <CardTitle className="text-xl text-entero-text">Recent Activity</CardTitle>
            <CardDescription className="text-entero-muted">
              Your latest logs and entries
            </CardDescription>
          </CardHeader>
          <CardContent>
            {recentLogs.length === 0 ? (
              <div className="text-center py-10">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-entero-accent/10 flex items-center justify-center">
                  <Activity className="w-8 h-8 text-entero-accent" />
                </div>
                <p className="text-entero-muted mb-3">No recent activity</p>
                <Link href="/logs">
                  <Button variant="link" className="text-entero-accent">
                    Start logging
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between p-4 rounded-2xl bg-white/50 border border-black/5 hover:bg-white/80 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-entero-lavender to-entero-accent flex items-center justify-center">
                        <Utensils className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="font-medium text-entero-text">
                          {(log as MealLog).description || "Activity logged"}
                        </p>
                        <p className="text-xs text-entero-muted">
                          {new Date(log.logged_at).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}

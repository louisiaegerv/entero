"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Activity, Brain, ChefHat, Clock, LineChart, Microscope } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Background } from "@/components/background";

const features = [
  {
    icon: Clock,
    title: "Smart Transit Testing",
    description: "Track your gut transit time with guided protocols and visual timers. Understand your motility score.",
  },
  {
    icon: Brain,
    title: "AI-Powered Insights",
    description: "Get personalized recommendations based on your unique gut profile and symptom patterns.",
  },
  {
    icon: ChefHat,
    title: "Smart Recipe Generator",
    description: "Recipes tailored to your current motility state - whether you need to speed up or slow down.",
  },
  {
    icon: Activity,
    title: "Bristol Scale Logger",
    description: "Simple visual tracking of stool consistency to monitor your digestive health over time.",
  },
  {
    icon: Microscope,
    title: "Food Impact Scanner",
    description: "Scan meals to get instant gut-friendliness scores and ingredient analysis.",
  },
  {
    icon: LineChart,
    title: "Progress Dashboard",
    description: "Visualize your gut health journey with comprehensive charts and metrics.",
  },
];

export default function LandingPage() {
  return (
    <Background showGrid={true}>
      <div className="min-h-screen">
        {/* Navigation */}
        <nav className="flex items-center justify-between p-6 max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-entero-lavender to-entero-accent flex items-center justify-center shadow-lg shadow-entero-accent/30">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-entero-text">Entero</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/auth/login">
              <Button variant="ghost" className="text-entero-muted hover:text-entero-text">
                Sign In
              </Button>
            </Link>
            <Link href="/auth/signup">
              <Button className="rounded-full bg-entero-accent hover:bg-entero-violet text-white shadow-lg shadow-entero-accent/25 transition-all duration-200 hover:scale-[1.02]">
                Get Started
              </Button>
            </Link>
          </div>
        </nav>

        {/* Hero Section */}
        <section className="px-6 py-20 max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-entero-accent/10 text-entero-accent text-sm font-medium mb-8">
              <SparklesIcon className="w-4 h-4" />
              Gut health tracking reimagined
            </div>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 text-entero-text">
              Understand Your Gut
              <br />
              <span className="text-gradient">Before It Hurts</span>
            </h1>
            <p className="text-xl text-entero-muted max-w-2xl mx-auto mb-10">
              The only app that tracks your transit time to predict symptoms before they start. 
              Log what you tolerate, not just what you ate.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/auth/signup">
                <Button size="lg" className="gap-2 rounded-full bg-entero-accent hover:bg-entero-violet text-white shadow-xl shadow-entero-accent/30 transition-all duration-200 hover:scale-[1.02] px-8">
                  <Activity className="w-5 h-5" />
                  Start My Gut Reset
                </Button>
              </Link>
              <Link href="/auth/login">
                <Button size="lg" variant="outline" className="rounded-full border-black/10 hover:bg-entero-accent/5 px-8">
                  I Already Have an Account
                </Button>
              </Link>
            </div>
          </motion.div>
        </section>

        {/* Features Grid */}
        <section className="px-6 py-20 max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-entero-text">
              Your Complete Gut Health Toolkit
            </h2>
            <p className="text-entero-muted max-w-xl mx-auto">
              From transit time testing to AI-powered meal analysis, Entero gives you everything 
              you need to understand and optimize your digestive health.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card className="h-full card-glass-hover group">
                  <CardContent className="p-6">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-entero-lavender to-entero-accent flex items-center justify-center mb-5 shadow-lg shadow-entero-accent/20 group-hover:scale-110 transition-transform duration-300">
                      <feature.icon className="w-7 h-7 text-white" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2 text-entero-text">
                      {feature.title}
                    </h3>
                    <p className="text-entero-muted text-sm leading-relaxed">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section className="px-6 py-20">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4 text-entero-text">
                How It Works
              </h2>
              <p className="text-entero-muted">
                A simple 3-step process to understand your gut health
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  step: "01",
                  title: "Take the Test",
                  description: "Complete a simple transit time test using blue dye or beets.",
                },
                {
                  step: "02",
                  title: "Log Daily",
                  description: "Track meals, symptoms, and Bristol scale readings with minimal effort.",
                },
                {
                  step: "03",
                  title: "Get Insights",
                  description: "Our AI analyzes patterns and provides personalized recommendations.",
                },
              ].map((item, index) => (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 + index * 0.1 }}
                  className="text-center"
                >
                  <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-entero-lavender to-entero-accent flex items-center justify-center mx-auto mb-5 shadow-xl shadow-entero-accent/20">
                    <span className="text-2xl font-bold text-white">{item.step}</span>
                  </div>
                  <h3 className="text-lg font-semibold mb-2 text-entero-text">
                    {item.title}
                  </h3>
                  <p className="text-entero-muted text-sm">
                    {item.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="px-6 py-20 max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
          >
            <Card className="overflow-hidden border-0 shadow-2xl">
              <div className="absolute inset-0 bg-gradient-to-br from-entero-accent to-entero-violet" />
              <CardContent className="relative p-12 md:p-16 text-center">
                <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white">
                  Ready to Understand Your Gut?
                </h2>
                <p className="text-white/80 max-w-xl mx-auto mb-8">
                  Join thousands of users who have transformed their digestive health with Entero.
                  Start your free transit test today.
                </p>
                <Link href="/auth/signup">
                  <Button size="lg" className="gap-2 rounded-full bg-white text-entero-accent hover:bg-white/90 shadow-xl transition-all duration-200 hover:scale-[1.02] px-8">
                    <Activity className="w-5 h-5" />
                    Start My Gut Reset
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </motion.div>
        </section>

        {/* Footer */}
        <footer className="px-6 py-8 border-t border-black/5">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-entero-lavender to-entero-accent flex items-center justify-center">
                <Activity className="w-4 h-4 text-white" />
              </div>
              <span className="font-semibold text-entero-text">Entero</span>
            </div>
            <p className="text-sm text-entero-muted">
              © 2024 Entero. All rights reserved.
            </p>
          </div>
        </footer>
      </div>
    </Background>
  );
}

function SparklesIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
      <path d="M5 3v4" />
      <path d="M19 17v4" />
      <path d="M3 5h4" />
      <path d="M17 19h4" />
    </svg>
  );
}

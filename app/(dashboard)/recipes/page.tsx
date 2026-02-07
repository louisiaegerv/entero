"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

import { createClient } from "@/lib/supabase/client";
import { 
  ChefHat, 
  Clock, 
  Flame, 
  Leaf, 
  Info, 
  ArrowRight,
  Heart,
  Share2,
  RefreshCw,
  Sparkles
} from "lucide-react";
import { motion } from "framer-motion";
import type { Recipe, TransitTest } from "@/types";
import { toast } from "sonner";

const MOCK_RECIPES: Recipe[] = [
  // Slow Motility Recipes
  {
    id: "1",
    name: "Binding Breakfast Bowl",
    description: "A fiber-rich breakfast designed to add bulk and promote regular movement",
    motility_mode: "slow",
    meal_type: "breakfast",
    ingredients: [
      "1/2 cup steel-cut oats",
      "1 tbsp chia seeds",
      "1/2 banana, sliced",
      "1 tbsp ground flaxseed",
      "1/4 cup blueberries",
      "1 cup almond milk",
      "1 tsp honey",
    ],
    instructions: [
      "Cook oats with almond milk for 15-20 minutes until creamy",
      "Stir in chia seeds and flaxseed",
      "Top with banana slices and blueberries",
      "Drizzle with honey and serve warm",
    ],
    prep_time: 5,
    cook_time: 20,
    gut_friendly_score: 95,
    tags: ["high-fiber", "omega-3", "antioxidants"],
  },
  {
    id: "2",
    name: "Slow-It-Down Stew",
    description: "Comforting root vegetable stew with psyllium for gentle bulk",
    motility_mode: "fast",
    meal_type: "dinner",
    ingredients: [
      "2 sweet potatoes, cubed",
      "3 carrots, sliced",
      "1 onion, diced",
      "2 cups vegetable broth",
      "1 tsp psyllium husk",
      "1 tsp turmeric",
      "Fresh herbs",
    ],
    instructions: [
      "Sauté onion until soft",
      "Add vegetables and broth, simmer 30 minutes",
      "Stir in psyllium husk at the end",
      "Season with turmeric and herbs",
    ],
    prep_time: 15,
    cook_time: 35,
    gut_friendly_score: 92,
    tags: ["comfort-food", "anti-inflammatory", "soluble-fiber"],
  },
  {
    id: "3",
    name: "Gentle Green Smoothie",
    description: "Easy-to-digest smoothie that's kind to sensitive guts",
    motility_mode: "slow",
    meal_type: "breakfast",
    ingredients: [
      "1 cup spinach",
      "1/2 ripe banana",
      "1/2 cup coconut water",
      "1 tbsp almond butter",
      "1/4 tsp ginger",
      "Ice cubes",
    ],
    instructions: [
      "Blend all ingredients until smooth",
      "Add more coconut water if too thick",
      "Serve immediately for best nutrients",
    ],
    prep_time: 5,
    cook_time: 0,
    gut_friendly_score: 88,
    tags: ["easy-digest", "hydrating", "gentle"],
  },
  {
    id: "4",
    name: "Soothing Rice Porridge",
    description: "Classic congee-style porridge perfect for irritated guts",
    motility_mode: "fast",
    meal_type: "breakfast",
    ingredients: [
      "1 cup white rice",
      "4 cups water",
      "1 inch ginger, sliced",
      "1 tbsp bone broth powder",
      "Soft boiled egg (optional)",
      "Green onions",
    ],
    instructions: [
      "Rinse rice and simmer with water for 45 minutes",
      "Add ginger and bone broth",
      "Cook until porridge consistency",
      "Top with egg and green onions",
    ],
    prep_time: 5,
    cook_time: 50,
    gut_friendly_score: 90,
    tags: ["easy-digest", "comfort-food", "healing"],
  },
  {
    id: "5",
    name: "Mediterranean Bowl",
    description: "Balanced bowl with foods that support normal motility",
    motility_mode: "normal",
    meal_type: "lunch",
    ingredients: [
      "1/2 cup quinoa",
      "1 cup roasted vegetables",
      "1/4 cup hummus",
      "2 tbsp olive oil",
      "Lemon juice",
      "Fresh herbs",
      "Feta cheese (optional)",
    ],
    instructions: [
      "Cook quinoa according to package",
      "Roast vegetables with olive oil",
      "Assemble bowl with hummus",
      "Dress with lemon and herbs",
    ],
    prep_time: 10,
    cook_time: 25,
    gut_friendly_score: 94,
    tags: ["mediterranean", "balanced", "healthy-fats"],
  },
  {
    id: "6",
    name: "Salmon & Asparagus",
    description: "Omega-3 rich dinner that supports gut health",
    motility_mode: "normal",
    meal_type: "dinner",
    ingredients: [
      "6 oz salmon fillet",
      "1 bunch asparagus",
      "1 tbsp olive oil",
      "Lemon",
      "Dill",
      "Garlic (optional)",
    ],
    instructions: [
      "Preheat oven to 400°F",
      "Season salmon and asparagus",
      "Bake 12-15 minutes",
      "Finish with lemon and dill",
    ],
    prep_time: 10,
    cook_time: 15,
    gut_friendly_score: 96,
    tags: ["omega-3", "anti-inflammatory", "protein-rich"],
  },
];

export default function RecipesPage() {
  const [recipes, setRecipes] = useState<Recipe[]>(MOCK_RECIPES);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [userMotility, setUserMotility] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState("recommended");

  const supabase = createClient();

  useEffect(() => {
    loadUserMotility();
  }, []);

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

  const getRecommendedRecipes = () => {
    if (!userMotility) return recipes;
    return recipes.filter(r => r.motility_mode === userMotility || r.motility_mode === 'normal');
  };

  const toggleFavorite = (recipeId: string) => {
    setFavorites(prev => 
      prev.includes(recipeId) 
        ? prev.filter(id => id !== recipeId)
        : [...prev, recipeId]
    );
    toast.success(favorites.includes(recipeId) ? "Removed from favorites" : "Added to favorites");
  };

  const swapRecipe = (recipe: Recipe) => {
    // Simulate swapping with a similar recipe
    const alternatives = recipes.filter(r => 
      r.motility_mode === recipe.motility_mode && 
      r.meal_type === recipe.meal_type &&
      r.id !== recipe.id
    );
    if (alternatives.length > 0) {
      const random = alternatives[Math.floor(Math.random() * alternatives.length)];
      setSelectedRecipe(random);
      toast.success("Recipe swapped!");
    } else {
      toast.info("No alternatives available for this category");
    }
  };

  const RecipeCard = ({ recipe }: { recipe: Recipe }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
    >
      <Card className="h-full flex flex-col overflow-hidden group cursor-pointer" onClick={() => setSelectedRecipe(recipe)}>
        <div className={`h-32 bg-gradient-to-br ${
          recipe.motility_mode === 'slow' ? 'from-amber-500/20 to-orange-500/20' :
          recipe.motility_mode === 'fast' ? 'from-blue-500/20 to-cyan-500/20' :
          'from-green-500/20 to-emerald-500/20'
        } flex items-center justify-center`}>
          <ChefHat className="w-12 h-12 text-muted-foreground/50" />
        </div>
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between">
            <div>
              <Badge variant="secondary" className="mb-2">
                {recipe.meal_type}
              </Badge>
              <CardTitle className="text-lg">{recipe.name}</CardTitle>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={(e) => { e.stopPropagation(); toggleFavorite(recipe.id); }}
            >
              <Heart className={`w-4 h-4 ${favorites.includes(recipe.id) ? 'fill-red-500 text-red-500' : ''}`} />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="flex-1">
          <p className="text-sm text-muted-foreground mb-3">{recipe.description}</p>
          <div className="flex flex-wrap gap-1 mb-3">
            {recipe.tags.slice(0, 3).map(tag => (
              <span key={tag} className="text-xs px-2 py-0.5 bg-muted rounded-full">
                {tag}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {recipe.prep_time + recipe.cook_time}m
            </span>
            <span className="flex items-center gap-1">
              <Sparkles className="w-4 h-4 text-amber-500" />
              {recipe.gut_friendly_score}% gut-friendly
            </span>
          </div>
        </CardContent>
        <CardFooter className="pt-0">
          <Badge variant={
            recipe.motility_mode === 'slow' ? 'secondary' :
            recipe.motility_mode === 'fast' ? 'default' :
            'outline'
          }>
            For {recipe.motility_mode} motility
          </Badge>
        </CardFooter>
      </Card>
    </motion.div>
  );

  return (
    <div className="w-full">
      <div className="flex flex-col gap-6 w-full">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-entero-text">Smart Recipes</h1>
            <p className="text-entero-muted mt-1">
              {userMotility 
                ? `Recipes tailored for your ${userMotility} motility`
                : "Take a transit test to get personalized recipes"}
            </p>
          </div>
          {userMotility && (
            <Badge className="text-lg px-4 py-2 rounded-full bg-entero-accent/10 text-entero-accent border-entero-accent/20">
              Your mode: {userMotility}
            </Badge>
          )}
        </div>

          {/* Recipe Categories */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="recommended">
                <Sparkles className="w-4 h-4 mr-2" />
                For You
              </TabsTrigger>
              <TabsTrigger value="slow">Slow Motility</TabsTrigger>
              <TabsTrigger value="normal">Normal</TabsTrigger>
              <TabsTrigger value="fast">Fast Motility</TabsTrigger>
            </TabsList>

            <TabsContent value="recommended" className="mt-6">
              {userMotility ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {getRecommendedRecipes().map(recipe => (
                    <RecipeCard key={recipe.id} recipe={recipe} />
                  ))}
                </div>
              ) : (
                <Card className="p-12 text-center">
                  <Sparkles className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">Get Personalized Recipes</h3>
                  <p className="text-muted-foreground mb-4">
                    Complete a transit test to unlock recipes tailored to your motility
                  </p>
                  <Button onClick={() => window.location.href = '/transit-test'}>
                    Start Transit Test
                  </Button>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="slow" className="mt-6">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {recipes.filter(r => r.motility_mode === 'slow').map(recipe => (
                  <RecipeCard key={recipe.id} recipe={recipe} />
                ))}
              </div>
            </TabsContent>

            <TabsContent value="normal" className="mt-6">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {recipes.filter(r => r.motility_mode === 'normal').map(recipe => (
                  <RecipeCard key={recipe.id} recipe={recipe} />
                ))}
              </div>
            </TabsContent>

            <TabsContent value="fast" className="mt-6">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {recipes.filter(r => r.motility_mode === 'fast').map(recipe => (
                  <RecipeCard key={recipe.id} recipe={recipe} />
                ))}
              </div>
            </TabsContent>
          </Tabs>

          {/* Recipe Detail Dialog */}
          <Dialog open={!!selectedRecipe} onOpenChange={() => setSelectedRecipe(null)}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              {selectedRecipe && (
                <>
                  <DialogHeader>
                    <div className="flex items-center gap-2 mb-2">
                      <Badge>{selectedRecipe.meal_type}</Badge>
                      <Badge variant={
                        selectedRecipe.motility_mode === 'slow' ? 'secondary' :
                        selectedRecipe.motility_mode === 'fast' ? 'default' :
                        'outline'
                      }>
                        {selectedRecipe.motility_mode} motility
                      </Badge>
                    </div>
                    <DialogTitle className="text-2xl">{selectedRecipe.name}</DialogTitle>
                    <DialogDescription>{selectedRecipe.description}</DialogDescription>
                  </DialogHeader>

                  <div className="space-y-6 py-4">
                    {/* Stats */}
                    <div className="flex gap-4">
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="w-4 h-4 text-muted-foreground" />
                        <span>Prep: {selectedRecipe.prep_time}m</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Flame className="w-4 h-4 text-muted-foreground" />
                        <span>Cook: {selectedRecipe.cook_time}m</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Sparkles className="w-4 h-4 text-amber-500" />
                        <span>{selectedRecipe.gut_friendly_score}% gut-friendly</span>
                      </div>
                    </div>

                    {/* Ingredients */}
                    <div>
                      <h4 className="font-semibold mb-3 flex items-center gap-2">
                        <Leaf className="w-4 h-4" />
                        Ingredients
                      </h4>
                      <ul className="space-y-2">
                        {selectedRecipe.ingredients.map((ingredient, i) => (
                          <li key={i} className="flex items-center gap-2 text-sm">
                            <span className="w-1.5 h-1.5 bg-primary rounded-full" />
                            {ingredient}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Instructions */}
                    <div>
                      <h4 className="font-semibold mb-3">Instructions</h4>
                      <ol className="space-y-3">
                        {selectedRecipe.instructions.map((step, i) => (
                          <li key={i} className="flex gap-3 text-sm">
                            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-medium">
                              {i + 1}
                            </span>
                            <span className="pt-0.5">{step}</span>
                          </li>
                        ))}
                      </ol>
                    </div>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-2">
                      {selectedRecipe.tags.map(tag => (
                        <span key={tag} className="text-xs px-2 py-1 bg-muted rounded-full">
                          #{tag}
                        </span>
                      ))}
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 pt-4 border-t">
                      <Button 
                        variant="outline" 
                        className="flex-1 gap-2"
                        onClick={() => swapRecipe(selectedRecipe)}
                      >
                        <RefreshCw className="w-4 h-4" />
                        Swap This
                      </Button>
                      <Button 
                        variant="outline" 
                        size="icon"
                        onClick={() => toggleFavorite(selectedRecipe.id)}
                      >
                        <Heart className={`w-4 h-4 ${favorites.includes(selectedRecipe.id) ? 'fill-red-500 text-red-500' : ''}`} />
                      </Button>
                      <Button variant="outline" size="icon">
                        <Share2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

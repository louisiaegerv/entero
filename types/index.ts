export type MotilityScore = 'slow' | 'normal' | 'fast';

export interface TransitTest {
  id: string;
  user_id: string;
  start_time: string;
  end_time?: string;
  test_type: 'blue_dye' | 'beet';
  transit_time_hours?: number;
  motility_score?: MotilityScore;
  status: 'in_progress' | 'completed' | 'cancelled';
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface MealLog {
  id: string;
  user_id: string;
  logged_at: string;
  meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  description: string;
  photo_url?: string;
  ingredients?: string[];
  gut_friendliness_score?: number;
  ai_analysis?: string;
  symptoms?: string[];
  created_at: string;
}

export interface BristolLog {
  id: string;
  user_id: string;
  logged_at: string;
  bristol_type: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  notes?: string;
  color?: string;
  has_blood?: boolean;
  mucus_present?: boolean;
  created_at: string;
}

export interface ChatSession {
  id: string;
  user_id: string;
  title: string;
  model_used?: string;
  created_at: string;
  updated_at: string;
}

export interface ChatMessage {
  id: string;
  user_id: string;
  session_id?: string;
  role: 'user' | 'assistant';
  content: string;
  context?: {
    latest_transit_time?: number;
    recent_bristol_average?: number;
    recent_symptoms?: string[];
    model_used?: string;
  };
  created_at: string;
}

export interface Recipe {
  id: string;
  name: string;
  description: string;
  motility_mode: 'slow' | 'fast' | 'normal';
  meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  ingredients: string[];
  instructions: string[];
  prep_time: number;
  cook_time: number;
  gut_friendly_score: number;
  tags: string[];
  image_url?: string;
}

export interface UserProfile {
  id: string;
  email: string;
  full_name?: string;
  subscription_tier: 'free' | 'prime';
  subscription_expires_at?: string;
  current_motility_score?: MotilityScore;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface SymptomLog {
  id: string;
  user_id: string;
  logged_at: string;
  symptoms: string[];
  severity: 1 | 2 | 3 | 4 | 5;
  notes?: string;
  related_meal_id?: string;
  created_at: string;
}

export interface DashboardStats {
  latest_transit_time?: number;
  average_transit_time_7d?: number;
  latest_bristol_type?: number;
  average_bristol_7d?: number;
  total_meals_logged_7d: number;
  symptom_count_7d: number;
  current_motility_score?: MotilityScore;
}

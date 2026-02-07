-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- User Profiles table
CREATE TABLE user_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    full_name TEXT,
    subscription_tier TEXT DEFAULT 'free' CHECK (subscription_tier IN ('free', 'prime')),
    subscription_expires_at TIMESTAMPTZ,
    current_motility_score TEXT CHECK (current_motility_score IN ('slow', 'normal', 'fast')),
    onboarding_completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Transit Tests table
CREATE TABLE transit_tests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ,
    test_type TEXT NOT NULL CHECK (test_type IN ('blue_dye', 'beet')),
    transit_time_hours DECIMAL(8,2),
    motility_score TEXT CHECK (motility_score IN ('slow', 'normal', 'fast')),
    status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'cancelled')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Meal Logs table
CREATE TABLE meal_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    logged_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    meal_type TEXT NOT NULL CHECK (meal_type IN ('breakfast', 'lunch', 'dinner', 'snack')),
    description TEXT NOT NULL,
    photo_url TEXT,
    ingredients TEXT[],
    gut_friendliness_score INTEGER CHECK (gut_friendliness_score >= 0 AND gut_friendliness_score <= 100),
    ai_analysis TEXT,
    symptoms TEXT[],
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Bristol Logs table
CREATE TABLE bristol_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    logged_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    bristol_type INTEGER NOT NULL CHECK (bristol_type >= 1 AND bristol_type <= 7),
    notes TEXT,
    color TEXT,
    has_blood BOOLEAN DEFAULT FALSE,
    mucus_present BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Symptom Logs table
CREATE TABLE symptom_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    logged_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    symptoms TEXT[] NOT NULL,
    severity INTEGER NOT NULL CHECK (severity >= 1 AND severity <= 5),
    notes TEXT,
    related_meal_id UUID REFERENCES meal_logs(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Chat Messages table
CREATE TABLE chat_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
    content TEXT NOT NULL,
    context JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Recipes table (for custom user recipes)
CREATE TABLE user_recipes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    motility_mode TEXT CHECK (motility_mode IN ('slow', 'fast', 'normal')),
    meal_type TEXT CHECK (meal_type IN ('breakfast', 'lunch', 'dinner', 'snack')),
    ingredients TEXT[] NOT NULL,
    instructions TEXT[] NOT NULL,
    prep_time INTEGER,
    cook_time INTEGER,
    tags TEXT[],
    is_favorite BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for better query performance
CREATE INDEX idx_transit_tests_user_id ON transit_tests(user_id);
CREATE INDEX idx_transit_tests_status ON transit_tests(status);
CREATE INDEX idx_meal_logs_user_id ON meal_logs(user_id);
CREATE INDEX idx_meal_logs_logged_at ON meal_logs(logged_at);
CREATE INDEX idx_bristol_logs_user_id ON bristol_logs(user_id);
CREATE INDEX idx_bristol_logs_logged_at ON bristol_logs(logged_at);
CREATE INDEX idx_symptom_logs_user_id ON symptom_logs(user_id);
CREATE INDEX idx_symptom_logs_logged_at ON symptom_logs(logged_at);
CREATE INDEX idx_chat_messages_user_id ON chat_messages(user_id);
CREATE INDEX idx_chat_messages_created_at ON chat_messages(created_at);

-- Row Level Security (RLS) Policies
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE transit_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE meal_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE bristol_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE symptom_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_recipes ENABLE ROW LEVEL SECURITY;

-- User Profiles: Users can only see and edit their own profile
CREATE POLICY "Users can view own profile" 
    ON user_profiles FOR SELECT 
    USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" 
    ON user_profiles FOR UPDATE 
    USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" 
    ON user_profiles FOR INSERT 
    WITH CHECK (auth.uid() = id);

-- Transit Tests: Users can only see and manage their own tests
CREATE POLICY "Users can view own transit tests" 
    ON transit_tests FOR SELECT 
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create own transit tests" 
    ON transit_tests FOR INSERT 
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own transit tests" 
    ON transit_tests FOR UPDATE 
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own transit tests" 
    ON transit_tests FOR DELETE 
    USING (auth.uid() = user_id);

-- Meal Logs: Users can only see and manage their own logs
CREATE POLICY "Users can view own meal logs" 
    ON meal_logs FOR SELECT 
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create own meal logs" 
    ON meal_logs FOR INSERT 
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own meal logs" 
    ON meal_logs FOR UPDATE 
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own meal logs" 
    ON meal_logs FOR DELETE 
    USING (auth.uid() = user_id);

-- Bristol Logs: Users can only see and manage their own logs
CREATE POLICY "Users can view own bristol logs" 
    ON bristol_logs FOR SELECT 
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create own bristol logs" 
    ON bristol_logs FOR INSERT 
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own bristol logs" 
    ON bristol_logs FOR UPDATE 
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own bristol logs" 
    ON bristol_logs FOR DELETE 
    USING (auth.uid() = user_id);

-- Symptom Logs: Users can only see and manage their own logs
CREATE POLICY "Users can view own symptom logs" 
    ON symptom_logs FOR SELECT 
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create own symptom logs" 
    ON symptom_logs FOR INSERT 
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own symptom logs" 
    ON symptom_logs FOR UPDATE 
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own symptom logs" 
    ON symptom_logs FOR DELETE 
    USING (auth.uid() = user_id);

-- Chat Messages: Users can only see and manage their own messages
CREATE POLICY "Users can view own chat messages" 
    ON chat_messages FOR SELECT 
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create own chat messages" 
    ON chat_messages FOR INSERT 
    WITH CHECK (auth.uid() = user_id);

-- User Recipes: Users can only see and manage their own recipes
CREATE POLICY "Users can view own recipes" 
    ON user_recipes FOR SELECT 
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create own recipes" 
    ON user_recipes FOR INSERT 
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own recipes" 
    ON user_recipes FOR UPDATE 
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own recipes" 
    ON user_recipes FOR DELETE 
    USING (auth.uid() = user_id);

-- Function to update user profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO user_profiles (id, email, full_name)
    VALUES (
        NEW.id, 
        NEW.email,
        NEW.raw_user_meta_data->>'full_name'
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on signup
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_user_profiles_updated_at BEFORE UPDATE ON user_profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_transit_tests_updated_at BEFORE UPDATE ON transit_tests
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_meal_logs_updated_at BEFORE UPDATE ON meal_logs
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_recipes_updated_at BEFORE UPDATE ON user_recipes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

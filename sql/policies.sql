-- ============================================================================
-- QUIZMASTER - ROW LEVEL SECURITY (RLS) POLICIES
-- Database: Supabase PostgreSQL
-- ============================================================================

-- 1. ENABLE ROW LEVEL SECURITY ON ALL TABLES
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.answer_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_attempt_answers ENABLE ROW LEVEL SECURITY;

-- Helper function: Check if current user is admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'admin'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- 1. PROFILES POLICIES
-- ============================================================================
-- Anyone can read public profile data (for leaderboards and author attribution)
CREATE POLICY "Public profiles are viewable by everyone"
    ON public.profiles FOR SELECT
    USING (true);

-- Users can update their own profile
CREATE POLICY "Users can update their own profile"
    ON public.profiles FOR UPDATE
    USING (auth.uid() = id);

-- Admins can update any profile (e.g. change roles)
CREATE POLICY "Admins can update any profile"
    ON public.profiles FOR UPDATE
    USING (public.is_admin());

-- ============================================================================
-- 2. CATEGORIES POLICIES
-- ============================================================================
-- Everyone (students and guests) can view categories
CREATE POLICY "Categories are readable by everyone"
    ON public.categories FOR SELECT
    USING (true);

-- Only admins can insert, update, or delete categories
CREATE POLICY "Admins can insert categories"
    ON public.categories FOR INSERT
    WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update categories"
    ON public.categories FOR UPDATE
    USING (public.is_admin());

CREATE POLICY "Admins can delete categories"
    ON public.categories FOR DELETE
    USING (public.is_admin());

-- ============================================================================
-- 3. QUESTIONS POLICIES
-- ============================================================================
-- Questions are viewable by anyone (note: correct answers are NOT stored here)
CREATE POLICY "Questions are readable by everyone"
    ON public.questions FOR SELECT
    USING (true);

-- Only admins can manage questions
CREATE POLICY "Admins can insert questions"
    ON public.questions FOR INSERT
    WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update questions"
    ON public.questions FOR UPDATE
    USING (public.is_admin());

CREATE POLICY "Admins can delete questions"
    ON public.questions FOR DELETE
    USING (public.is_admin());

-- ============================================================================
-- 4. ANSWER_KEYS POLICIES (CRITICAL SECURITY BOUNDARY)
-- ============================================================================
-- Ordinary students CANNOT select answer keys under any circumstances.
-- Only admins or server-side service role can read or write answer keys.
CREATE POLICY "Only admins can view answer keys"
    ON public.answer_keys FOR SELECT
    USING (public.is_admin());

CREATE POLICY "Only admins can insert answer keys"
    ON public.answer_keys FOR INSERT
    WITH CHECK (public.is_admin());

CREATE POLICY "Only admins can update answer keys"
    ON public.answer_keys FOR UPDATE
    USING (public.is_admin());

CREATE POLICY "Only admins can delete answer keys"
    ON public.answer_keys FOR DELETE
    USING (public.is_admin());

-- ============================================================================
-- 5. QUIZ_ATTEMPTS POLICIES
-- ============================================================================
-- Students can view their own attempts, admins can view all attempts
CREATE POLICY "Users can view own attempts"
    ON public.quiz_attempts FOR SELECT
    USING (auth.uid() = user_id OR public.is_admin());

-- Leaderboard: allow reading scores and user_id for leaderboard ranking
CREATE POLICY "Allow public reading of completed attempts for leaderboard"
    ON public.quiz_attempts FOR SELECT
    USING (true);

-- Authenticated students can insert attempts
CREATE POLICY "Users can insert own attempts"
    ON public.quiz_attempts FOR INSERT
    WITH CHECK (auth.uid() = user_id OR public.is_admin());

-- ============================================================================
-- 6. QUIZ_ATTEMPT_ANSWERS POLICIES
-- ============================================================================
-- Students can view answers for their own attempts
CREATE POLICY "Users can view own attempt answers"
    ON public.quiz_attempt_answers FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.quiz_attempts
            WHERE public.quiz_attempts.id = quiz_attempt_answers.attempt_id
            AND (public.quiz_attempts.user_id = auth.uid() OR public.is_admin())
        )
    );

-- Insert attempt answers
CREATE POLICY "Users can insert own attempt answers"
    ON public.quiz_attempt_answers FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.quiz_attempts
            WHERE public.quiz_attempts.id = quiz_attempt_answers.attempt_id
            AND (public.quiz_attempts.user_id = auth.uid() OR public.is_admin())
        )
    );

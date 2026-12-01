-- ============================================================================
-- QUIZMASTER - OPTIONAL RLS & ADMIN POLICIES MIGRATION
-- File: sql/migration_policies_and_functions.sql
-- Purpose:
--   NOTE: Most backend operations (quiz grading via answer_keys, inserting
--   quiz_attempts/quiz_attempt_answers, leaderboard aggregation, admin CRUD)
--   work WITHOUT database changes once SUPABASE_SERVICE_ROLE_KEY is set in .env.
--
--   Run this migration ONLY if you also want authenticated admin users (with
--   profiles.role = 'admin') to manage categories/questions/answer_keys under
--   strict RLS, and to expose a safe leaderboard query.
-- ============================================================================

-- Helper: verify caller is an admin using auth.uid()
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public, pg_temp
STABLE
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'admin'
    );
$$;

-- 1. CATEGORIES: Admin INSERT / UPDATE / DELETE
DROP POLICY IF EXISTS "Admins can insert categories" ON public.categories;
CREATE POLICY "Admins can insert categories"
    ON public.categories FOR INSERT
    TO authenticated
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update categories" ON public.categories;
CREATE POLICY "Admins can update categories"
    ON public.categories FOR UPDATE
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete categories" ON public.categories;
CREATE POLICY "Admins can delete categories"
    ON public.categories FOR DELETE
    TO authenticated
    USING (public.is_admin());

-- 2. QUESTIONS: Admin INSERT / UPDATE / DELETE
DROP POLICY IF EXISTS "Admins can insert questions" ON public.questions;
CREATE POLICY "Admins can insert questions"
    ON public.questions FOR INSERT
    TO authenticated
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update questions" ON public.questions;
CREATE POLICY "Admins can update questions"
    ON public.questions FOR UPDATE
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete questions" ON public.questions;
CREATE POLICY "Admins can delete questions"
    ON public.questions FOR DELETE
    TO authenticated
    USING (public.is_admin());

-- 3. ANSWER_KEYS: Strictly admin-only (never readable by students)
DROP POLICY IF EXISTS "Admins can manage answer keys" ON public.answer_keys;
CREATE POLICY "Admins can manage answer keys"
    ON public.answer_keys FOR ALL
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- 4. PROFILES & QUIZ_ATTEMPTS: Admin read policies for auditing
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
CREATE POLICY "Admins can view all profiles"
    ON public.profiles FOR SELECT
    TO authenticated
    USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can view all attempts" ON public.quiz_attempts;
CREATE POLICY "Admins can view all attempts"
    ON public.quiz_attempts FOR SELECT
    TO authenticated
    USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can view all attempt answers" ON public.quiz_attempt_answers;
CREATE POLICY "Admins can view all attempt answers"
    ON public.quiz_attempt_answers FOR SELECT
    TO authenticated
    USING (public.is_admin());

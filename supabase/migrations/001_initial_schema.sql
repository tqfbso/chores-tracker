-- =============================================================================
-- Family Chores Tracker - Initial Schema
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Tables
-- -----------------------------------------------------------------------------

-- families table
CREATE TABLE public.families (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL DEFAULT 'Our Family',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- profiles table (extends auth.users)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  family_id UUID NOT NULL REFERENCES public.families(id),
  display_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('parent', 'kid')),
  avatar_emoji TEXT DEFAULT '😊',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_profiles_family_id ON public.profiles(family_id);

-- chores table
CREATE TABLE public.chores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id UUID NOT NULL REFERENCES public.families(id),
  created_by UUID NOT NULL REFERENCES public.profiles(id),
  description TEXT NOT NULL,
  chore_date DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'paid')),
  amount_cents INTEGER,
  approved_by UUID REFERENCES public.profiles(id),
  approved_at TIMESTAMPTZ,
  paid_by UUID REFERENCES public.profiles(id),
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_chores_family_id ON public.chores(family_id);
CREATE INDEX idx_chores_created_by ON public.chores(created_by);
CREATE INDEX idx_chores_status ON public.chores(status);

-- -----------------------------------------------------------------------------
-- 2. Views
-- -----------------------------------------------------------------------------

-- leaderboard_stats view
CREATE OR REPLACE VIEW public.leaderboard_stats AS
SELECT
  p.id AS kid_id,
  p.display_name,
  p.avatar_emoji,
  p.family_id,
  COUNT(c.id) FILTER (WHERE c.status IN ('approved', 'paid')) AS total_chores_done,
  COALESCE(SUM(c.amount_cents) FILTER (WHERE c.status = 'paid'), 0) AS total_earned_cents,
  COALESCE(SUM(c.amount_cents) FILTER (WHERE c.status = 'approved'), 0) AS pending_payment_cents
FROM public.profiles p
LEFT JOIN public.chores c ON c.created_by = p.id
WHERE p.role = 'kid'
GROUP BY p.id, p.display_name, p.avatar_emoji, p.family_id;

-- -----------------------------------------------------------------------------
-- 3. Row Level Security
-- -----------------------------------------------------------------------------

ALTER TABLE public.families ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chores ENABLE ROW LEVEL SECURITY;

-- Families: members can view their family
CREATE POLICY "Family members can view their family" ON public.families FOR SELECT
  USING (id = (SELECT family_id FROM public.profiles WHERE id = auth.uid()));

-- Profiles: family members can see each other
CREATE POLICY "Family members can view profiles" ON public.profiles FOR SELECT
  USING (family_id = (SELECT family_id FROM public.profiles WHERE id = auth.uid()));

CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE
  USING (id = auth.uid()) WITH CHECK (id = auth.uid());

-- Chores: family can view
CREATE POLICY "Family members can view chores" ON public.chores FOR SELECT
  USING (family_id = (SELECT family_id FROM public.profiles WHERE id = auth.uid()));

-- Kids can insert their own chores
CREATE POLICY "Kids can add their own chores" ON public.chores FOR INSERT
  WITH CHECK (
    created_by = auth.uid()
    AND family_id = (SELECT family_id FROM public.profiles WHERE id = auth.uid())
  );

-- Kids can update their own PENDING chores (edit before approval)
CREATE POLICY "Kids can update own pending chores" ON public.chores FOR UPDATE
  USING (
    created_by = auth.uid()
    AND status = 'pending'
    AND EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'kid')
  )
  WITH CHECK (
    created_by = auth.uid()
    AND status = 'pending'
  );

-- Kids can delete their own PENDING chores
CREATE POLICY "Kids can delete own pending chores" ON public.chores FOR DELETE
  USING (
    created_by = auth.uid()
    AND status = 'pending'
    AND EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'kid')
  );

-- Parents can update any family chore (approve, set amount, mark paid)
CREATE POLICY "Parents can update family chores" ON public.chores FOR UPDATE
  USING (
    family_id = (SELECT family_id FROM public.profiles WHERE id = auth.uid())
    AND EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'parent')
  );

-- -----------------------------------------------------------------------------
-- 4. Triggers
-- -----------------------------------------------------------------------------

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER set_updated_at_profiles
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER set_updated_at_chores
  BEFORE UPDATE ON public.chores
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- Auto-create profile on signup
-- This trigger fires when a new user is created in auth.users.
-- It reads display_name, role, family_id, and avatar_emoji from
-- the user's raw_user_meta_data (passed during signup).
-- If family_id is not provided, a new family is auto-created via gen_random_uuid().
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name, role, family_id, avatar_emoji)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.email),
    COALESCE(NEW.raw_user_meta_data->>'role', 'kid'),
    COALESCE((NEW.raw_user_meta_data->>'family_id')::UUID, gen_random_uuid()),
    COALESCE(NEW.raw_user_meta_data->>'avatar_emoji', '😊')
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

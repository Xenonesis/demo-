-- ARC App - Indexes, RLS Policies, Functions, Triggers
-- Run after add_missing_columns.sql

-- INDEXES (wrapped safely)
DO $$ BEGIN CREATE INDEX IF NOT EXISTS idx_quests_author ON quests(author_id); EXCEPTION WHEN undefined_column OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE INDEX IF NOT EXISTS idx_quests_created ON quests(created_at DESC); EXCEPTION WHEN undefined_column OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE INDEX IF NOT EXISTS idx_quests_status ON quests(status); EXCEPTION WHEN undefined_column OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE INDEX IF NOT EXISTS idx_quests_source ON quests(source_quest_id); EXCEPTION WHEN undefined_column OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE INDEX IF NOT EXISTS idx_legendary_interest_quest ON legendary_interest(quest_id); EXCEPTION WHEN undefined_column OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE INDEX IF NOT EXISTS idx_lore_logs_quest ON lore_logs(quest_id); EXCEPTION WHEN undefined_column OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE INDEX IF NOT EXISTS idx_lore_logs_author ON lore_logs(author_id); EXCEPTION WHEN undefined_column OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE INDEX IF NOT EXISTS idx_lore_logs_created ON lore_logs(created_at DESC); EXCEPTION WHEN undefined_column OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE INDEX IF NOT EXISTS idx_lore_log_likes_log ON lore_log_likes(lore_log_id); EXCEPTION WHEN undefined_column OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE INDEX IF NOT EXISTS idx_lore_log_likes_user ON lore_log_likes(user_id); EXCEPTION WHEN undefined_column OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE INDEX IF NOT EXISTS idx_lore_log_comments_log ON lore_log_comments(lore_log_id); EXCEPTION WHEN undefined_column OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE INDEX IF NOT EXISTS idx_lore_log_comments_user ON lore_log_comments(user_id); EXCEPTION WHEN undefined_column OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE INDEX IF NOT EXISTS idx_bucket_list_user ON bucket_list(user_id); EXCEPTION WHEN undefined_column OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE INDEX IF NOT EXISTS idx_user_follows_follower ON user_follows(follower_id); EXCEPTION WHEN undefined_column OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE INDEX IF NOT EXISTS idx_user_follows_following ON user_follows(following_id); EXCEPTION WHEN undefined_column OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE INDEX IF NOT EXISTS idx_quest_tag_relations_quest ON quest_tag_relations(quest_id); EXCEPTION WHEN undefined_column OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE INDEX IF NOT EXISTS idx_quest_tag_relations_tag ON quest_tag_relations(tag_id); EXCEPTION WHEN undefined_column OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE INDEX IF NOT EXISTS idx_digital_products_quest ON digital_products(quest_id); EXCEPTION WHEN undefined_column OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE INDEX IF NOT EXISTS idx_digital_products_creator ON digital_products(creator_id); EXCEPTION WHEN undefined_column OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE INDEX IF NOT EXISTS idx_product_purchases_buyer ON digital_product_purchases(buyer_id); EXCEPTION WHEN undefined_column OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE INDEX IF NOT EXISTS idx_creator_subs_subscriber ON creator_subscriptions(subscriber_id); EXCEPTION WHEN undefined_column OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE INDEX IF NOT EXISTS idx_creator_subs_creator ON creator_subscriptions(creator_id); EXCEPTION WHEN undefined_column OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE INDEX IF NOT EXISTS idx_creator_subs_status ON creator_subscriptions(status); EXCEPTION WHEN undefined_column OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE INDEX IF NOT EXISTS idx_user_badges_user ON user_badges(user_id); EXCEPTION WHEN undefined_column OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE INDEX IF NOT EXISTS idx_messages_sender ON messages(sender_id); EXCEPTION WHEN undefined_column OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE INDEX IF NOT EXISTS idx_messages_recipient ON messages(recipient_id); EXCEPTION WHEN undefined_column OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE INDEX IF NOT EXISTS idx_tips_sender ON tips(sender_id); EXCEPTION WHEN undefined_column OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE INDEX IF NOT EXISTS idx_tips_recipient ON tips(recipient_id); EXCEPTION WHEN undefined_column OR undefined_table THEN NULL; END $$;

-- ENABLE RLS (safe)
DO $$ BEGIN ALTER TABLE profiles ENABLE ROW LEVEL SECURITY; EXCEPTION WHEN undefined_table THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE quests ENABLE ROW LEVEL SECURITY; EXCEPTION WHEN undefined_table THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE legendary_quests ENABLE ROW LEVEL SECURITY; EXCEPTION WHEN undefined_table THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE legendary_interest ENABLE ROW LEVEL SECURITY; EXCEPTION WHEN undefined_table THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE lore_logs ENABLE ROW LEVEL SECURITY; EXCEPTION WHEN undefined_table THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE lore_log_likes ENABLE ROW LEVEL SECURITY; EXCEPTION WHEN undefined_table THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE lore_log_comments ENABLE ROW LEVEL SECURITY; EXCEPTION WHEN undefined_table THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE bucket_list ENABLE ROW LEVEL SECURITY; EXCEPTION WHEN undefined_table THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE user_follows ENABLE ROW LEVEL SECURITY; EXCEPTION WHEN undefined_table THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE quest_tags ENABLE ROW LEVEL SECURITY; EXCEPTION WHEN undefined_table THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE quest_tag_relations ENABLE ROW LEVEL SECURITY; EXCEPTION WHEN undefined_table THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE digital_products ENABLE ROW LEVEL SECURITY; EXCEPTION WHEN undefined_table THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE digital_product_purchases ENABLE ROW LEVEL SECURITY; EXCEPTION WHEN undefined_table THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY; EXCEPTION WHEN undefined_table THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE creator_subscriptions ENABLE ROW LEVEL SECURITY; EXCEPTION WHEN undefined_table THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE badges ENABLE ROW LEVEL SECURITY; EXCEPTION WHEN undefined_table THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY; EXCEPTION WHEN undefined_table THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE user_stats ENABLE ROW LEVEL SECURITY; EXCEPTION WHEN undefined_table THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE messages ENABLE ROW LEVEL SECURITY; EXCEPTION WHEN undefined_table THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE tips ENABLE ROW LEVEL SECURITY; EXCEPTION WHEN undefined_table THEN NULL; END $$;

-- DROP EXISTING POLICIES
DO $$ 
DECLARE r RECORD;
BEGIN
  FOR r IN (SELECT policyname, tablename FROM pg_policies WHERE schemaname = 'public') LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON %I', r.policyname, r.tablename);
  END LOOP;
END $$;

-- PROFILES POLICIES
DO $$ BEGIN CREATE POLICY "profiles_select" ON profiles FOR SELECT USING (true); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "profiles_insert" ON profiles FOR INSERT WITH CHECK (auth.uid() = id); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "profiles_update" ON profiles FOR UPDATE USING (auth.uid() = id); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- QUESTS POLICIES
DO $$ BEGIN CREATE POLICY "quests_select" ON quests FOR SELECT USING (true); EXCEPTION WHEN duplicate_object OR undefined_column THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "quests_insert" ON quests FOR INSERT WITH CHECK (auth.uid() = author_id); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "quests_update" ON quests FOR UPDATE USING (auth.uid() = author_id); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "quests_delete" ON quests FOR DELETE USING (auth.uid() = author_id); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- LEGENDARY QUESTS POLICIES
DO $$ BEGIN CREATE POLICY "legendary_quests_select" ON legendary_quests FOR SELECT USING (true); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;

-- LEGENDARY INTEREST POLICIES
DO $$ BEGIN CREATE POLICY "legendary_interest_select" ON legendary_interest FOR SELECT USING (auth.uid() = user_id); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "legendary_interest_insert" ON legendary_interest FOR INSERT WITH CHECK (auth.uid() = user_id OR user_id IS NULL); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;

-- LORE LOGS POLICIES
DO $$ BEGIN CREATE POLICY "lore_logs_select" ON lore_logs FOR SELECT USING (true); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "lore_logs_insert" ON lore_logs FOR INSERT WITH CHECK (auth.uid() = author_id); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "lore_logs_update" ON lore_logs FOR UPDATE USING (auth.uid() = author_id); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "lore_logs_delete" ON lore_logs FOR DELETE USING (auth.uid() = author_id); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- LORE LOG LIKES POLICIES
DO $$ BEGIN CREATE POLICY "lore_log_likes_select" ON lore_log_likes FOR SELECT USING (true); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "lore_log_likes_insert" ON lore_log_likes FOR INSERT WITH CHECK (auth.uid() = user_id); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "lore_log_likes_delete" ON lore_log_likes FOR DELETE USING (auth.uid() = user_id); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;

-- LORE LOG COMMENTS POLICIES
DO $$ BEGIN CREATE POLICY "lore_log_comments_select" ON lore_log_comments FOR SELECT USING (true); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "lore_log_comments_insert" ON lore_log_comments FOR INSERT WITH CHECK (auth.uid() = user_id); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "lore_log_comments_update" ON lore_log_comments FOR UPDATE USING (auth.uid() = user_id); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "lore_log_comments_delete" ON lore_log_comments FOR DELETE USING (auth.uid() = user_id); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;

-- BUCKET LIST POLICIES
DO $$ BEGIN CREATE POLICY "bucket_list_select" ON bucket_list FOR SELECT USING (auth.uid() = user_id); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "bucket_list_insert" ON bucket_list FOR INSERT WITH CHECK (auth.uid() = user_id); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "bucket_list_delete" ON bucket_list FOR DELETE USING (auth.uid() = user_id); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;

-- USER FOLLOWS POLICIES
DO $$ BEGIN CREATE POLICY "user_follows_select" ON user_follows FOR SELECT USING (true); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "user_follows_insert" ON user_follows FOR INSERT WITH CHECK (auth.uid() = follower_id); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "user_follows_delete" ON user_follows FOR DELETE USING (auth.uid() = follower_id); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;

-- QUEST TAGS POLICIES
DO $$ BEGIN CREATE POLICY "quest_tags_select" ON quest_tags FOR SELECT USING (true); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "quest_tags_insert" ON quest_tags FOR INSERT WITH CHECK (auth.uid() IS NOT NULL); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;

-- QUEST TAG RELATIONS POLICIES
DO $$ BEGIN CREATE POLICY "quest_tag_relations_select" ON quest_tag_relations FOR SELECT USING (true); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;

-- DIGITAL PRODUCTS POLICIES
DO $$ BEGIN CREATE POLICY "digital_products_select" ON digital_products FOR SELECT USING (true); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "digital_products_insert" ON digital_products FOR INSERT WITH CHECK (auth.uid() = creator_id); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "digital_products_update" ON digital_products FOR UPDATE USING (auth.uid() = creator_id); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "digital_products_delete" ON digital_products FOR DELETE USING (auth.uid() = creator_id); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;

-- DIGITAL PRODUCT PURCHASES POLICIES
DO $$ BEGIN CREATE POLICY "digital_product_purchases_select" ON digital_product_purchases FOR SELECT USING (auth.uid() = buyer_id); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "digital_product_purchases_insert" ON digital_product_purchases FOR INSERT WITH CHECK (auth.uid() = buyer_id); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;

-- USER PREFERENCES POLICIES
-- Allow anyone to read user preferences (for viewing creator profiles)
DO $$ BEGIN CREATE POLICY "user_preferences_select" ON user_preferences FOR SELECT USING (true); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "user_preferences_insert" ON user_preferences FOR INSERT WITH CHECK (auth.uid() = user_id); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "user_preferences_update" ON user_preferences FOR UPDATE USING (auth.uid() = user_id); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;

-- CREATOR SUBSCRIPTIONS POLICIES
DO $$ BEGIN CREATE POLICY "creator_subscriptions_select" ON creator_subscriptions FOR SELECT USING (auth.uid() = subscriber_id OR auth.uid() = creator_id); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "creator_subscriptions_insert" ON creator_subscriptions FOR INSERT WITH CHECK (auth.uid() = subscriber_id); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "creator_subscriptions_update" ON creator_subscriptions FOR UPDATE USING (auth.uid() = subscriber_id); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;

-- BADGES POLICIES
DO $$ BEGIN CREATE POLICY "badges_select" ON badges FOR SELECT USING (true); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;

-- USER BADGES POLICIES
DO $$ BEGIN CREATE POLICY "user_badges_select" ON user_badges FOR SELECT USING (true); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;

-- USER STATS POLICIES
DO $$ BEGIN CREATE POLICY "user_stats_select" ON user_stats FOR SELECT USING (true); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "user_stats_insert" ON user_stats FOR INSERT WITH CHECK (auth.uid() = user_id); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "user_stats_update" ON user_stats FOR UPDATE USING (auth.uid() = user_id); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;

-- MESSAGES POLICIES
DO $$ BEGIN CREATE POLICY "messages_select" ON messages FOR SELECT USING (auth.uid() = sender_id OR auth.uid() = recipient_id); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "messages_insert" ON messages FOR INSERT WITH CHECK (auth.uid() = sender_id); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "messages_update" ON messages FOR UPDATE USING (auth.uid() = recipient_id); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;

-- TIPS POLICIES
DO $$ BEGIN CREATE POLICY "tips_select" ON tips FOR SELECT USING (auth.uid() = sender_id OR auth.uid() = recipient_id); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE POLICY "tips_insert" ON tips FOR INSERT WITH CHECK (auth.uid() = sender_id); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;

-- FUNCTIONS
CREATE OR REPLACE FUNCTION update_updated_at() RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION handle_new_user() RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, username, full_name) VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', SPLIT_PART(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'full_name', '')
  ) ON CONFLICT (id) DO NOTHING;
  INSERT INTO user_stats (user_id) VALUES (NEW.id) ON CONFLICT (user_id) DO NOTHING;
  INSERT INTO user_preferences (user_id) VALUES (NEW.id) ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
EXCEPTION WHEN undefined_table THEN RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION update_follow_counts() RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE user_stats SET following_count = following_count + 1 WHERE user_id = NEW.follower_id;
    UPDATE user_stats SET followers_count = followers_count + 1 WHERE user_id = NEW.following_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE user_stats SET following_count = GREATEST(0, following_count - 1) WHERE user_id = OLD.follower_id;
    UPDATE user_stats SET followers_count = GREATEST(0, followers_count - 1) WHERE user_id = OLD.following_id;
  END IF;
  RETURN NULL;
EXCEPTION WHEN undefined_table THEN RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION update_badge_count() RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE user_stats SET badges_earned = badges_earned + 1 WHERE user_id = NEW.user_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE user_stats SET badges_earned = GREATEST(0, badges_earned - 1) WHERE user_id = OLD.user_id;
  END IF;
  RETURN NULL;
EXCEPTION WHEN undefined_table THEN RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP FUNCTION IF EXISTS get_lore_log_comments(UUID, UUID);
CREATE FUNCTION get_lore_log_comments(p_lore_log_id UUID, p_requesting_user_id UUID)
RETURNS TABLE (id UUID, lore_log_id UUID, user_id UUID, content TEXT, created_at TIMESTAMPTZ, username TEXT, avatar_url TEXT) AS $$
BEGIN
  RETURN QUERY SELECT c.id, c.lore_log_id, c.user_id, c.content, c.created_at, p.username, p.avatar_url
  FROM lore_log_comments c JOIN profiles p ON c.user_id = p.id
  WHERE c.lore_log_id = p_lore_log_id ORDER BY c.created_at ASC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Quest clone stats function (returns clone count and recent cloners for a quest)
DROP FUNCTION IF EXISTS get_quest_clone_stats(UUID);
CREATE FUNCTION get_quest_clone_stats(p_quest_id UUID)
RETURNS TABLE (total_clones BIGINT, recent_cloners JSONB) AS $
BEGIN
  RETURN QUERY
  SELECT 
    COUNT(DISTINCT q.launched_by)::BIGINT as total_clones,
    COALESCE(
      jsonb_agg(
        jsonb_build_object(
          'id', p.id,
          'username', p.username,
          'full_name', p.full_name,
          'avatar_url', p.avatar_url
        )
        ORDER BY q.created_at DESC
      ) FILTER (WHERE p.id IS NOT NULL),
      '[]'::jsonb
    ) as recent_cloners
  FROM quests q
  LEFT JOIN profiles p ON q.launched_by = p.id
  WHERE q.source_quest_id = p_quest_id
    AND q.is_clone = true
    AND q.launched_by IS NOT NULL;
END;
$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION get_quest_clone_stats(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION get_quest_clone_stats(UUID) TO anon;

-- TRIGGERS (safe drop and create)
DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
DROP TRIGGER IF EXISTS update_quests_updated_at ON quests;
DROP TRIGGER IF EXISTS update_lore_logs_updated_at ON lore_logs;
DROP TRIGGER IF EXISTS update_digital_products_updated_at ON digital_products;
DROP TRIGGER IF EXISTS update_user_preferences_updated_at ON user_preferences;
DROP TRIGGER IF EXISTS update_creator_subscriptions_updated_at ON creator_subscriptions;
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP TRIGGER IF EXISTS on_follow_change ON user_follows;
DROP TRIGGER IF EXISTS on_badge_change ON user_badges;

DO $$ BEGIN CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at(); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE TRIGGER update_quests_updated_at BEFORE UPDATE ON quests FOR EACH ROW EXECUTE FUNCTION update_updated_at(); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE TRIGGER update_lore_logs_updated_at BEFORE UPDATE ON lore_logs FOR EACH ROW EXECUTE FUNCTION update_updated_at(); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE TRIGGER update_digital_products_updated_at BEFORE UPDATE ON digital_products FOR EACH ROW EXECUTE FUNCTION update_updated_at(); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE TRIGGER update_user_preferences_updated_at BEFORE UPDATE ON user_preferences FOR EACH ROW EXECUTE FUNCTION update_updated_at(); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE TRIGGER update_creator_subscriptions_updated_at BEFORE UPDATE ON creator_subscriptions FOR EACH ROW EXECUTE FUNCTION update_updated_at(); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION handle_new_user(); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TRIGGER on_follow_change AFTER INSERT OR DELETE ON user_follows FOR EACH ROW EXECUTE FUNCTION update_follow_counts(); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;
DO $$ BEGIN CREATE TRIGGER on_badge_change AFTER INSERT OR DELETE ON user_badges FOR EACH ROW EXECUTE FUNCTION update_badge_count(); EXCEPTION WHEN duplicate_object OR undefined_table THEN NULL; END $$;

-- SEED BADGES
INSERT INTO badges (name, description, icon_emoji, rarity)
SELECT name, description, icon_emoji, rarity FROM (VALUES
  ('First Quest', 'Completed your first quest', '🎯', 'common'),
  ('Storyteller', 'Posted 10 lore logs', '📖', 'common'),
  ('Explorer', 'Completed 5 quests', '🧭', 'uncommon'),
  ('Adventurer', 'Completed 10 quests', '⚔️', 'uncommon'),
  ('Trailblazer', 'Created a quest cloned 10 times', '🔥', 'rare'),
  ('Legend', 'Completed 50 quests', '👑', 'epic'),
  ('Mythic', 'Completed a legendary quest', '✨', 'legendary'),
  ('Social Butterfly', 'Gained 100 followers', '🦋', 'rare'),
  ('Generous Soul', 'Sent 10 tips', '💝', 'uncommon'),
  ('Creator', 'Earned your first tip', '💰', 'common')
) AS v(name, description, icon_emoji, rarity)
WHERE NOT EXISTS (SELECT 1 FROM badges LIMIT 1);

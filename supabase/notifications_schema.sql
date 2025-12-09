-- Create follows table if it doesn't exist
CREATE TABLE IF NOT EXISTS follows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  follower_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  following_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(follower_id, following_id)
);

-- Create indexes for follows
CREATE INDEX IF NOT EXISTS idx_follows_follower_id ON follows(follower_id);
CREATE INDEX IF NOT EXISTS idx_follows_following_id ON follows(following_id);

-- Enable RLS on follows
ALTER TABLE follows ENABLE ROW LEVEL SECURITY;

-- RLS Policies for follows
DROP POLICY IF EXISTS "follows_select" ON follows;
CREATE POLICY "follows_select" ON follows FOR SELECT USING (true);

DROP POLICY IF EXISTS "follows_insert" ON follows;
CREATE POLICY "follows_insert" ON follows FOR INSERT WITH CHECK (auth.uid() = follower_id);

DROP POLICY IF EXISTS "follows_delete" ON follows;
CREATE POLICY "follows_delete" ON follows FOR DELETE USING (auth.uid() = follower_id);

-- Create notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  actor_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('like', 'comment', 'follow', 'quest_clone', 'mention')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  reference_id UUID, -- ID of the related item (quest, lore_log, comment, etc.)
  reference_type TEXT, -- Type of the reference (quest, lore_log, comment, etc.)
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at);

-- Enable RLS
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Users can only see their own notifications
DROP POLICY IF EXISTS "notifications_select" ON notifications;
CREATE POLICY "notifications_select" ON notifications 
  FOR SELECT 
  USING (auth.uid() = user_id);

-- Users can update their own notifications (mark as read)
DROP POLICY IF EXISTS "notifications_update" ON notifications;
CREATE POLICY "notifications_update" ON notifications 
  FOR UPDATE 
  USING (auth.uid() = user_id);

-- Only the system can insert notifications (via triggers)
DROP POLICY IF EXISTS "notifications_insert" ON notifications;
CREATE POLICY "notifications_insert" ON notifications 
  FOR INSERT 
  WITH CHECK (true);

-- Users can delete their own notifications
DROP POLICY IF EXISTS "notifications_delete" ON notifications;
CREATE POLICY "notifications_delete" ON notifications 
  FOR DELETE 
  USING (auth.uid() = user_id);

-- Function to create notification
CREATE OR REPLACE FUNCTION create_notification(
  p_user_id UUID,
  p_actor_id UUID,
  p_type TEXT,
  p_title TEXT,
  p_message TEXT,
  p_reference_id UUID DEFAULT NULL,
  p_reference_type TEXT DEFAULT NULL
) RETURNS UUID AS $$
DECLARE
  v_notification_id UUID;
BEGIN
  -- Don't create notification if user is the actor (don't notify yourself)
  IF p_user_id = p_actor_id THEN
    RETURN NULL;
  END IF;

  -- Insert notification
  INSERT INTO notifications (
    user_id,
    actor_id,
    type,
    title,
    message,
    reference_id,
    reference_type
  ) VALUES (
    p_user_id,
    p_actor_id,
    p_type,
    p_title,
    p_message,
    p_reference_id,
    p_reference_type
  ) RETURNING id INTO v_notification_id;

  RETURN v_notification_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger function for like notifications
CREATE OR REPLACE FUNCTION notify_lore_log_like() RETURNS TRIGGER AS $$
DECLARE
  v_author_id UUID;
  v_actor_name TEXT;
  v_lore_log_content TEXT;
BEGIN
  -- Get lore log author
  SELECT author_id, content INTO v_author_id, v_lore_log_content
  FROM lore_logs
  WHERE id = NEW.lore_log_id;

  -- Get actor name
  SELECT full_name INTO v_actor_name
  FROM profiles
  WHERE id = NEW.user_id;

  -- Create notification
  PERFORM create_notification(
    v_author_id,
    NEW.user_id,
    'like',
    'New Like',
    v_actor_name || ' liked your lore log',
    NEW.lore_log_id,
    'lore_log'
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger function for comment notifications
CREATE OR REPLACE FUNCTION notify_lore_log_comment() RETURNS TRIGGER AS $$
DECLARE
  v_author_id UUID;
  v_actor_name TEXT;
  v_comment_preview TEXT;
BEGIN
  -- Get lore log author
  SELECT author_id INTO v_author_id
  FROM lore_logs
  WHERE id = NEW.lore_log_id;

  -- Get actor name
  SELECT full_name INTO v_actor_name
  FROM profiles
  WHERE id = NEW.user_id;

  -- Get comment preview (first 50 characters)
  v_comment_preview := SUBSTRING(NEW.content FROM 1 FOR 50);
  IF LENGTH(NEW.content) > 50 THEN
    v_comment_preview := v_comment_preview || '...';
  END IF;

  -- Create notification
  PERFORM create_notification(
    v_author_id,
    NEW.user_id,
    'comment',
    'New Comment',
    v_actor_name || ' commented: "' || v_comment_preview || '"',
    NEW.lore_log_id,
    'lore_log'
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger function for follow notifications
CREATE OR REPLACE FUNCTION notify_follow() RETURNS TRIGGER AS $$
DECLARE
  v_follower_name TEXT;
BEGIN
  -- Get follower name
  SELECT full_name INTO v_follower_name
  FROM profiles
  WHERE id = NEW.follower_id;

  -- Create notification
  PERFORM create_notification(
    NEW.following_id,
    NEW.follower_id,
    'follow',
    'New Follower',
    v_follower_name || ' started following you',
    NEW.follower_id,
    'profile'
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create triggers
DROP TRIGGER IF EXISTS trigger_notify_lore_log_like ON lore_log_likes;
CREATE TRIGGER trigger_notify_lore_log_like
  AFTER INSERT ON lore_log_likes
  FOR EACH ROW
  EXECUTE FUNCTION notify_lore_log_like();

DROP TRIGGER IF EXISTS trigger_notify_lore_log_comment ON lore_log_comments;
CREATE TRIGGER trigger_notify_lore_log_comment
  AFTER INSERT ON lore_log_comments
  FOR EACH ROW
  EXECUTE FUNCTION notify_lore_log_comment();

DROP TRIGGER IF EXISTS trigger_notify_follow ON follows;
CREATE TRIGGER trigger_notify_follow
  AFTER INSERT ON follows
  FOR EACH ROW
  EXECUTE FUNCTION notify_follow();

-- Function to get unread notification count
CREATE OR REPLACE FUNCTION get_unread_notification_count(p_user_id UUID)
RETURNS INTEGER AS $$
BEGIN
  RETURN (
    SELECT COUNT(*)::INTEGER
    FROM notifications
    WHERE user_id = p_user_id
    AND is_read = FALSE
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to mark notifications as read
CREATE OR REPLACE FUNCTION mark_notifications_read(p_user_id UUID, p_notification_ids UUID[])
RETURNS BOOLEAN AS $$
BEGIN
  UPDATE notifications
  SET is_read = TRUE, updated_at = now()
  WHERE user_id = p_user_id
  AND id = ANY(p_notification_ids);
  
  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to mark all notifications as read
CREATE OR REPLACE FUNCTION mark_all_notifications_read(p_user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  UPDATE notifications
  SET is_read = TRUE, updated_at = now()
  WHERE user_id = p_user_id
  AND is_read = FALSE;
  
  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

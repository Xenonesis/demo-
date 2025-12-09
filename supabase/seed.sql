-- ARC App Seed Data
-- Run this after schema.sql and schema_policies.sql

-- Create profile for test user (minimal columns)
INSERT INTO profiles (id, username, full_name)
VALUES ('a11ff021-e414-453a-b4a5-2b0fa4578005', 'adventurer', 'Quest Seeker')
ON CONFLICT (id) DO NOTHING;

-- User preferences
INSERT INTO user_preferences (user_id, theme, notification_settings)
VALUES ('a11ff021-e414-453a-b4a5-2b0fa4578005', 'dark', '{"push": true, "email": false}')
ON CONFLICT (user_id) DO NOTHING;

-- User stats
INSERT INTO user_stats (user_id, quests_completed, lore_logs_written, badges_earned, followers_count, following_count)
VALUES ('a11ff021-e414-453a-b4a5-2b0fa4578005', 3, 12, 5, 24, 18)
ON CONFLICT (user_id) DO NOTHING;

-- Sample quests
INSERT INTO quests (id, title, description, location, timeframe, budget, distance, type, author_id, status) VALUES
('11111111-1111-1111-1111-111111111111', 'Summit Mt. Rainier', 'Conquer the iconic Pacific Northwest peak. A challenging climb with breathtaking glacier views.', 'Washington, USA', 'Multiple days', 'Mid', 'National', 'Spicy', 'a11ff021-e414-453a-b4a5-2b0fa4578005', 'active'),
('22222222-2222-2222-2222-222222222222', 'Tokyo Street Food Tour', 'Explore hidden ramen shops, izakayas, and the famous Tsukiji outer market.', 'Tokyo, Japan', 'A day', 'Cheap', 'Global', 'Safe', 'a11ff021-e414-453a-b4a5-2b0fa4578005', 'completed'),
('33333333-3333-3333-3333-333333333333', 'Learn to Surf in Bali', 'Catch your first wave at beginner-friendly Kuta Beach with local instructors.', 'Bali, Indonesia', 'A few hours', 'Cheap', 'Global', 'Safe', 'a11ff021-e414-453a-b4a5-2b0fa4578005', 'active'),
('44444444-4444-4444-4444-444444444444', 'Northern Lights Hunt', 'Chase the aurora borealis across Iceland''s dramatic landscapes.', 'Iceland', 'Multiple days', 'Baller', 'Global', 'Safe', 'a11ff021-e414-453a-b4a5-2b0fa4578005', 'draft'),
('55555555-5555-5555-5555-555555555555', 'Local Coffee Shop Crawl', 'Visit 5 indie coffee shops in one day and find your new favorite brew.', 'Local', 'A day', 'Cheap', 'Local', 'Safe', 'a11ff021-e414-453a-b4a5-2b0fa4578005', 'active')
ON CONFLICT (id) DO NOTHING;

-- Sample lore logs
INSERT INTO lore_logs (quest_id, author_id, content, location) VALUES
('11111111-1111-1111-1111-111111111111', 'a11ff021-e414-453a-b4a5-2b0fa4578005', 'Day 1: Base camp setup complete. The mountain looks intimidating but I''m ready! 🏔️', 'Paradise, WA'),
('11111111-1111-1111-1111-111111111111', 'a11ff021-e414-453a-b4a5-2b0fa4578005', 'Glacier training done. Learning to use crampons and ice axes. This is real!', 'Camp Muir'),
('22222222-2222-2222-2222-222222222222', 'a11ff021-e414-453a-b4a5-2b0fa4578005', 'Found the BEST ramen in a tiny alley shop. The broth was perfection. 🍜', 'Shinjuku, Tokyo'),
('33333333-3333-3333-3333-333333333333', 'a11ff021-e414-453a-b4a5-2b0fa4578005', 'First wave caught! Wiped out 20 times but finally stood up. Pure joy! 🏄', 'Kuta Beach'),
('55555555-5555-5555-5555-555555555555', 'a11ff021-e414-453a-b4a5-2b0fa4578005', 'Shop 1: Amazing pour-over, cozy vibes. Already caffeinated! ☕', 'Downtown');

-- Sample badges
INSERT INTO badges (id, name, description, icon_emoji, rarity) VALUES
('aaaa1111-1111-1111-1111-111111111111', 'First Quest', 'Completed your first quest', '🎯', 'common'),
('aaaa2222-2222-2222-2222-222222222222', 'Storyteller', 'Posted 10 lore logs', '📖', 'uncommon'),
('aaaa3333-3333-3333-3333-333333333333', 'Globe Trotter', 'Completed quests in 3 countries', '🌍', 'rare'),
('aaaa4444-4444-4444-4444-444444444444', 'Early Adopter', 'Joined during beta', '⭐', 'epic'),
('aaaa5555-5555-5555-5555-555555555555', 'Legendary Explorer', 'Completed a legendary quest', '👑', 'legendary')
ON CONFLICT (id) DO NOTHING;

-- Award badges to user
INSERT INTO user_badges (user_id, badge_id) VALUES
('a11ff021-e414-453a-b4a5-2b0fa4578005', 'aaaa1111-1111-1111-1111-111111111111'),
('a11ff021-e414-453a-b4a5-2b0fa4578005', 'aaaa2222-2222-2222-2222-222222222222'),
('a11ff021-e414-453a-b4a5-2b0fa4578005', 'aaaa4444-4444-4444-4444-444444444444')
ON CONFLICT DO NOTHING;

-- Sample legendary quests
INSERT INTO legendary_quests (id, title, description, price, includes, status) VALUES
('bbbb1111-1111-1111-1111-111111111111', 'Everest Base Camp Trek', 'The ultimate Himalayan adventure with expert guides and full support.', 4999.99, ARRAY['Flights', 'Accommodation', 'Guide', 'Permits', 'Meals'], 'available'),
('bbbb2222-2222-2222-2222-222222222222', 'Antarctic Expedition', 'Journey to the bottom of the world. See penguins, glaciers, and pristine wilderness.', 12999.99, ARRAY['Cruise', 'Expeditions', 'Expert naturalists', 'All meals'], 'available')
ON CONFLICT (id) DO NOTHING;

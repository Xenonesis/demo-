import React from 'react';
import { Tabs } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import FloatingActionButton from '@/components/FloatingActionButton';
import AddLoreDialog from '@/components/AddLoreDialog';
import { House as Home, Bookmark, Lightbulb, User } from 'lucide-react-native';
import { useState } from 'react';

const TAB_ICON_SIZE = 24;

export default function TabLayout() {
  const theme = useTheme();
  const { user } = useAuth();
  const [showLoreDialog, setShowLoreDialog] = useState(false);

  // Fetch active quest
  const { data: activeQuest } = useQuery({
    queryKey: ['active-quest', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('quests')
        .select('*')
        .eq('author_id', user?.id)
        .eq('status', 'on_quest')
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });

  return (
    <>
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: theme.colors.background.primary,
          borderTopWidth: 1,
          borderTopColor: theme.colors.border.primary,
          elevation: 0,
          height: 80,
          paddingBottom: 8,
        },
        tabBarActiveTintColor: theme.colors.silver.primary,
        tabBarInactiveTintColor: theme.colors.text.muted,
        tabBarLabelStyle: {
          fontFamily: theme.fontFamily.medium,
          fontSize: 11,
          letterSpacing: 0.5,
        },
      }}>
      <Tabs.Screen
        name="home"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => (
            <Home size={TAB_ICON_SIZE} color={color} strokeWidth={1.5} />
          ),
        }}
      />
      <Tabs.Screen
        name="index"
        options={{
          href: null, // Hide from tab bar
        }}
      />
      <Tabs.Screen
        name="bucket-list"
        options={{
          title: 'Bucket List',
          tabBarIcon: ({ color }) => (
            <Bookmark size={TAB_ICON_SIZE} color={color} strokeWidth={1.5} />
          ),
        }}
      />
      <Tabs.Screen
        name="quests"
        options={{
          title: 'Quests',
          tabBarIcon: ({ color }) => (
            <Lightbulb size={TAB_ICON_SIZE} color={color} strokeWidth={1.5} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => (
            <User size={TAB_ICON_SIZE} color={color} strokeWidth={1.5} />
          ),
        }}
      />
    </Tabs>
    {activeQuest && (
      <>
        <FloatingActionButton onPress={() => setShowLoreDialog(true)} />
        <AddLoreDialog
          visible={showLoreDialog}
          onClose={() => setShowLoreDialog(false)}
          questId={activeQuest.id}
          questTitle={activeQuest.title}
        />
      </>
    )}
    </>
  );
}
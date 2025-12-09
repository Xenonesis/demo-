import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '@/lib/supabase';
import { useAuth } from './AuthContext';

interface Quest {
  id: string;
  title: string;
  description: string;
  location: string;
  image_url: string;
  timeframe: 'A few hours' | 'A day' | 'Multiple days';
  budget: 'Broke' | 'Cheap' | 'Mid' | 'Baller';
  distance: 'Local' | 'National' | 'Global';
  type: 'Safe' | 'Spicy' | 'WTF';
  author: {
    id: string;
    name: string;
    avatar_url: string;
  };
  created_at: string;
  tags?: string[];
}

interface QuestPreferences {
  timeframe: 'A few hours' | 'A day' | 'Multiple days' | null;
  budget: 'Broke' | 'Cheap' | 'Mid' | 'Baller' | null;
  distance: 'Local' | 'National' | 'Global' | null;
  interests: string[] | null;
}

interface QuestContextType {
  quests: Quest[];
  suggestedQuests: Quest[];
  bucketList: Quest[];
  preferences: QuestPreferences;
  setPreference: (key: keyof QuestPreferences, value: any) => void;
  getQuestSuggestions: () => Quest[];
  addToBucketList: (quest: Quest) => void;
  removeFromBucketList: (questId: string) => void;
  isInBucketList: (questId: string) => boolean;
  resetPreferences: () => void;
}

const QuestContext = createContext<QuestContextType | undefined>(undefined);

const STORAGE_KEYS = {
  PREFERENCES: 'quest_preferences',
  BUCKET_LIST: 'bucket_list'
};

export function QuestProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [preferences, setPreferences] = useState<QuestPreferences>({
    timeframe: null,
    budget: null,
    distance: null,
    interests: null,
  });
  const [bucketList, setBucketList] = useState<Quest[]>([]);
  const [quests, setQuests] = useState<Quest[]>([]);
  const [suggestedQuests, setSuggestedQuests] = useState<Quest[]>([]);

  // Load saved preferences and bucket list from storage
  useEffect(() => {
    const loadData = async () => {
      try {
        const savedPreferences = await AsyncStorage.getItem(STORAGE_KEYS.PREFERENCES);
        const savedBucketList = await AsyncStorage.getItem(STORAGE_KEYS.BUCKET_LIST);
        
        if (savedPreferences) {
          setPreferences(JSON.parse(savedPreferences));
        }
        
        if (savedBucketList) {
          setBucketList(JSON.parse(savedBucketList));
        }
      } catch (error) {
        console.error('Error loading data from storage:', error);
      }
    };
    
    loadData();
  }, []);

  // Fetch quests from Supabase
  useEffect(() => {
    const fetchQuests = async () => {
      try {
        const { data, error } = await supabase
          .from('quests')
          .select(`
            *,
            profiles!author_id (
              id,
              full_name,
              avatar_url
            )
          `)
          .order('created_at', { ascending: false });

        if (error) throw error;

        const formattedQuests: Quest[] = data?.map(quest => ({
          id: quest.id,
          title: quest.title,
          description: quest.description,
          location: quest.location || '',
          image_url: quest.image_url || 'https://images.pexels.com/photos/2387873/pexels-photo-2387873.jpeg',
          timeframe: quest.timeframe || 'A day',
          budget: quest.budget || 'Mid',
          distance: quest.distance || 'Local',
          type: quest.type || 'Safe',
          author: {
            id: quest.profiles?.id || '',
            name: quest.profiles?.full_name || 'Unknown',
            avatar_url: quest.profiles?.avatar_url || 'https://www.gravatar.com/avatar?d=mp'
          },
          created_at: quest.created_at,
        })) || [];

        setQuests(formattedQuests);
        setSuggestedQuests(formattedQuests.slice(0, 10)); // Use first 10 as suggestions
      } catch (error) {
        console.error('Error fetching quests:', error);
      }
    };

    fetchQuests();
  }, []);

  // Save preferences to storage when they change
  useEffect(() => {
    const savePreferences = async () => {
      try {
        await AsyncStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(preferences));
      } catch (error) {
        console.error('Error saving preferences:', error);
      }
    };
    
    savePreferences();
  }, [preferences]);

  // Save bucket list to storage when it changes
  useEffect(() => {
    const saveBucketList = async () => {
      try {
        await AsyncStorage.setItem(STORAGE_KEYS.BUCKET_LIST, JSON.stringify(bucketList));
      } catch (error) {
        console.error('Error saving bucket list:', error);
      }
    };
    
    saveBucketList();
  }, [bucketList]);

  const setPreference = async (key: keyof QuestPreferences, value: any) => {
    setPreferences(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  const resetPreferences = () => {
    setPreferences({
      timeframe: null,
      budget: null,
      distance: null,
      interests: null,
    });
  };

  // Function to get quest suggestions based on preferences
  const getQuestSuggestions = (): Quest[] => {
    // If no preferences are set, return a default selection
    if (!preferences.timeframe && !preferences.budget && !preferences.distance) {
      return suggestedQuests.slice(0, 3);
    }
    
    // Filter quests based on preferences
    let filtered = [...suggestedQuests];
    
    if (preferences.timeframe) {
      filtered = filtered.filter(quest => quest.timeframe === preferences.timeframe);
    }
    
    if (preferences.budget) {
      filtered = filtered.filter(quest => quest.budget === preferences.budget);
    }
    
    if (preferences.distance) {
      filtered = filtered.filter(quest => quest.distance === preferences.distance);
    }
    
    // If we have too few results after filtering, add some random quests
    if (filtered.length < 3) {
      const remaining = suggestedQuests.filter(q => !filtered.includes(q));
      const randomRemaining = remaining.sort(() => 0.5 - Math.random()).slice(0, 3 - filtered.length);
      filtered = [...filtered, ...randomRemaining];
    }
    
    // Ensure we have one of each type if possible (Safe, Spicy, WTF)
    const safe = filtered.find(q => q.type === 'Safe') || suggestedQuests.find(q => q.type === 'Safe');
    const spicy = filtered.find(q => q.type === 'Spicy') || suggestedQuests.find(q => q.type === 'Spicy');
    const wtf = filtered.find(q => q.type === 'WTF') || suggestedQuests.find(q => q.type === 'WTF');
    
    // Return a varied selection with at least 3 quests
    return [safe, spicy, wtf].filter(Boolean) as Quest[];
  };

  const addToBucketList = (quest: Quest) => {
    if (!bucketList.some(q => q.id === quest.id)) {
      setBucketList(prev => [...prev, quest]);
    }
  };

  const removeFromBucketList = (questId: string) => {
    setBucketList(prev => prev.filter(quest => quest.id !== questId));
  };

  const isInBucketList = (questId: string) => {
    return bucketList.some(quest => quest.id === questId);
  };

  return (
    <QuestContext.Provider
      value={{
        quests,
        suggestedQuests,
        bucketList,
        preferences,
        setPreference,
        getQuestSuggestions,
        addToBucketList,
        removeFromBucketList,
        isInBucketList,
        resetPreferences,
      }}
    >
      {children}
    </QuestContext.Provider>
  );
}

export function useQuests() {
  const context = useContext(QuestContext);
  if (context === undefined) {
    throw new Error('useQuests must be used within a QuestProvider');
  }
  return context;
}
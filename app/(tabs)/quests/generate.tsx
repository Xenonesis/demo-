import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import SafeAreaWrapper from '@/components/SafeAreaWrapper';
import Header from '@/components/Header';
import Button from '@/components/Button';
import OnboardingOption from '@/components/OnboardingOption';
import QuestPreview from '@/components/QuestPreview';

export default function GenerateQuestScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [timeframe, setTimeframe] = useState<string | null>(null);
  const [budget, setBudget] = useState<string | null>(null);
  const [distance, setDistance] = useState<string | null>(null);
  const [intensity, setIntensity] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [generatedQuest, setGeneratedQuest] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleNext = () => {
    if (step < 4) {
      setStep(step + 1);
    } else {
      handleGenerate();
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    } else {
      router.back();
    }
  };

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Get user interests from profile
      const { data: profile } = await supabase
        .from('profiles')
        .select('interests')
        .eq('id', user?.id)
        .single();

      console.log('Generating quest with params:', {
        timeframe,
        budget,
        distance,
        intensity,
        interests: profile?.interests || []
      });

      const response = await fetch('/api/generate-quest', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          timeframe,
          budget,
          distance,
          intensity,
          interests: profile?.interests || [],
        }),
      });

      console.log('API response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('API error response:', errorText);
        throw new Error(`Server error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      console.log('API response data:', data);

      if (!data.success) {
        throw new Error(data.error || 'Failed to generate quest');
      }

      if (!data.quest) {
        throw new Error('No quest data received from server');
      }

      setGeneratedQuest(data.quest);
      setStep(5); // Move to preview step
    } catch (err) {
      console.error('Quest generation error:', err);
      
      let errorMessage = 'Failed to generate quest. Please try again.';
      
      if (err instanceof Error) {
        if (err.message.includes('Failed to fetch')) {
          errorMessage = 'Network error. Please check your connection and try again.';
        } else if (err.message.includes('JSON')) {
          errorMessage = 'There was an issue processing the quest. Please try again.';
        } else {
          errorMessage = err.message;
        }
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateQuest = async () => {
    if (!generatedQuest || !user) return;

    setLoading(true);
    setError(null);
    
    try {
      // Use a placeholder image for now - in production you'd generate one
      const imageUrl = 'https://images.pexels.com/photos/2387873/pexels-photo-2387873.jpeg';

      const { error } = await supabase
        .from('quests')
        .insert({
          title: generatedQuest.title,
          description: generatedQuest.description,
          location: generatedQuest.location,
          timeframe: generatedQuest.timeframe,
          budget: generatedQuest.budget,
          distance: generatedQuest.distance,
          type: generatedQuest.type,
          image_url: imageUrl,
          author_id: user.id,
        });

      if (error) throw error;

      router.replace('/(tabs)/quests');
    } catch (err) {
      console.error('Quest creation error:', err);
      setError(err instanceof Error ? err.message : 'Failed to create quest');
    } finally {
      setLoading(false);
    }
  };

  const handleRegenerate = () => {
    setGeneratedQuest(null);
    setError(null);
    setStep(4);
    handleGenerate();
  };

  const renderStep = () => {
    if (step === 5 && generatedQuest) {
      return (
        <QuestPreview
          quest={generatedQuest}
          onAccept={handleCreateQuest}
          onRegenerate={handleRegenerate}
          loading={loading}
        />
      );
    }

    switch (step) {
      case 1:
        return (
          <>
            <Text 
              style={[
                styles.title,
                { 
                  fontFamily: theme.fontFamily.titleBold,
                  color: theme.colors.text.primary 
                }
              ]}
            >
              Generate Quest
            </Text>
            <Text 
              style={[
                styles.subtitle,
                { 
                  fontFamily: theme.fontFamily.regular,
                  color: theme.colors.text.secondary 
                }
              ]}
            >
              What's your timeframe?
            </Text>
            <View style={styles.options}>
              <OnboardingOption
                title="A few hours"
                selected={timeframe === 'A few hours'}
                onPress={() => setTimeframe('A few hours')}
              />
              <OnboardingOption
                title="A day"
                selected={timeframe === 'A day'}
                onPress={() => setTimeframe('A day')}
              />
              <OnboardingOption
                title="Multiple days"
                selected={timeframe === 'Multiple days'}
                onPress={() => setTimeframe('Multiple days')}
              />
            </View>
          </>
        );
      case 2:
        return (
          <>
            <Text 
              style={[
                styles.title,
                { 
                  fontFamily: theme.fontFamily.titleBold,
                  color: theme.colors.text.primary 
                }
              ]}
            >
              Generate Quest
            </Text>
            <Text 
              style={[
                styles.subtitle,
                { 
                  fontFamily: theme.fontFamily.regular,
                  color: theme.colors.text.secondary 
                }
              ]}
            >
              What's your budget?
            </Text>
            <View style={styles.options}>
              <OnboardingOption
                title="Broke"
                selected={budget === 'Broke'}
                onPress={() => setBudget('Broke')}
              />
              <OnboardingOption
                title="Cheap"
                selected={budget === 'Cheap'}
                onPress={() => setBudget('Cheap')}
              />
              <OnboardingOption
                title="Mid"
                selected={budget === 'Mid'}
                onPress={() => setBudget('Mid')}
              />
              <OnboardingOption
                title="Baller"
                selected={budget === 'Baller'}
                onPress={() => setBudget('Baller')}
              />
            </View>
          </>
        );
      case 3:
        return (
          <>
            <Text 
              style={[
                styles.title,
                { 
                  fontFamily: theme.fontFamily.titleBold,
                  color: theme.colors.text.primary 
                }
              ]}
            >
              Generate Quest
            </Text>
            <Text 
              style={[
                styles.subtitle,
                { 
                  fontFamily: theme.fontFamily.regular,
                  color: theme.colors.text.secondary 
                }
              ]}
            >
              How far are you willing to go?
            </Text>
            <View style={styles.options}>
              <OnboardingOption
                title="Local"
                selected={distance === 'Local'}
                onPress={() => setDistance('Local')}
              />
              <OnboardingOption
                title="National"
                selected={distance === 'National'}
                onPress={() => setDistance('National')}
              />
              <OnboardingOption
                title="Global"
                selected={distance === 'Global'}
                onPress={() => setDistance('Global')}
              />
            </View>
          </>
        );
      case 4:
        return (
          <>
            <Text 
              style={[
                styles.title,
                { 
                  fontFamily: theme.fontFamily.titleBold,
                  color: theme.colors.text.primary 
                }
              ]}
            >
              Generate Quest
            </Text>
            <Text 
              style={[
                styles.subtitle,
                { 
                  fontFamily: theme.fontFamily.regular,
                  color: theme.colors.text.secondary 
                }
              ]}
            >
              How unhinged should this get?
            </Text>
            <View style={styles.options}>
              <OnboardingOption
                title="Sane"
                selected={intensity === 'Sane'}
                onPress={() => setIntensity('Sane')}
              />
              <OnboardingOption
                title="Adventurous"
                selected={intensity === 'Adventurous'}
                onPress={() => setIntensity('Adventurous')}
              />
              <OnboardingOption
                title="Wild"
                selected={intensity === 'Wild'}
                onPress={() => setIntensity('Wild')}
              />
              <OnboardingOption
                title="Unhinged"
                selected={intensity === 'Unhinged'}
                onPress={() => setIntensity('Unhinged')}
              />
            </View>
          </>
        );
    }
  };

  const isNextDisabled = () => {
    switch (step) {
      case 1:
        return !timeframe;
      case 2:
        return !budget;
      case 3:
        return !distance;
      case 4:
        return !intensity;
      default:
        return true;
    }
  };

  if (loading && step === 4) {
    return (
      <SafeAreaWrapper>
        <Header showBackButton />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.silver.primary} />
          <Text 
            style={[
              styles.loadingText,
              { 
                fontFamily: theme.fontFamily.medium,
                color: theme.colors.text.primary 
              }
            ]}
          >
            Generating your perfect quest...
          </Text>
          <Text 
            style={[
              styles.loadingSubtext,
              { 
                fontFamily: theme.fontFamily.regular,
                color: theme.colors.text.secondary 
              }
            ]}
          >
            This may take a few moments
          </Text>
        </View>
      </SafeAreaWrapper>
    );
  }

  return (
    <SafeAreaWrapper>
      <Header showBackButton />
      
      <ScrollView 
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {renderStep()}
        
        {error && (
          <View style={styles.errorContainer}>
            <Text 
              style={[
                styles.errorText,
                { 
                  fontFamily: theme.fontFamily.regular,
                  color: theme.colors.accent.error 
                }
              ]}
            >
              {error}
            </Text>
            {step === 5 && (
              <Button
                title="Try Again"
                onPress={() => {
                  setError(null);
                  setStep(4);
                }}
                variant="outline"
                style={styles.retryButton}
              />
            )}
          </View>
        )}
        
        {step < 5 && (
          <View style={styles.footer}>
            <View style={styles.buttonRow}>
              <Button
                title="Back"
                variant="outline"
                onPress={handleBack}
                style={styles.backButton}
              />
              <Button
                title={step === 4 ? 'Generate' : 'Continue'}
                onPress={handleNext}
                disabled={isNextDisabled()}
                loading={loading}
                style={styles.continueButton}
              />
            </View>
            
            <View style={styles.paginationContainer}>
              {[1, 2, 3, 4].map((i) => (
                <View 
                  key={i}
                  style={[
                    styles.paginationDot,
                    i === step && styles.activeDot,
                    { 
                      backgroundColor: i === step 
                        ? theme.colors.silver.primary
                        : theme.colors.background.tertiary
                    }
                  ]}
                />
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 24,
    flexGrow: 1,
  },
  title: {
    fontSize: 40,
    marginBottom: 16,
    lineHeight: 48,
  },
  subtitle: {
    fontSize: 24,
    marginBottom: 32,
  },
  options: {
    gap: 12,
  },
  footer: {
    marginTop: 'auto',
    gap: 24,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  backButton: {
    flex: 1,
  },
  continueButton: {
    flex: 2,
  },
  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  activeDot: {
    width: 24,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    gap: 16,
  },
  loadingText: {
    fontSize: 20,
    textAlign: 'center',
  },
  loadingSubtext: {
    fontSize: 16,
    textAlign: 'center',
  },
  errorContainer: {
    marginTop: 20,
    padding: 16,
    borderRadius: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 12,
  },
  retryButton: {
    minWidth: 120,
  },
});
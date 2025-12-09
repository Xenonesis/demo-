import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';
import { useQuests } from '@/context/QuestContext';
import Button from '@/components/Button';
import OnboardingOption from '@/components/OnboardingOption';
import SafeAreaWrapper from '@/components/SafeAreaWrapper';

export default function BudgetScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { setPreference, preferences } = useQuests();
  
  const [selectedBudget, setSelectedBudget] = useState<string | null>(
    preferences.budget
  );
  
  const handleContinue = () => {
    if (selectedBudget) {
      setPreference('budget', selectedBudget);
      router.push('/onboarding/distance');
    }
  };
  
  const handleBack = () => {
    router.back();
  };
  
  return (
    <SafeAreaWrapper>
      <View style={styles.container}>
        <View style={styles.content}>
          <Text 
            style={[
              styles.title, 
              { 
                fontFamily: theme.fontFamily.titleBold,
                color: theme.colors.text.primary 
              }
            ]}
          >
            Find Your Next Side Quest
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
          
          <View style={styles.optionsContainer}>
            <OnboardingOption
              title="Broke"
              selected={selectedBudget === 'Broke'}
              onPress={() => setSelectedBudget('Broke')}
            />
            
            <OnboardingOption
              title="Cheap"
              selected={selectedBudget === 'Cheap'}
              onPress={() => setSelectedBudget('Cheap')}
            />
            
            <OnboardingOption
              title="Mid"
              selected={selectedBudget === 'Mid'}
              onPress={() => setSelectedBudget('Mid')}
            />
            
            <OnboardingOption
              title="Baller"
              selected={selectedBudget === 'Baller'}
              onPress={() => setSelectedBudget('Baller')}
            />
          </View>
        </View>
        
        <View style={styles.footer}>
          <View style={styles.buttonRow}>
            <Button
              title="Back"
              variant="outline"
              onPress={handleBack}
              style={styles.backButton}
            />
            <Button
              title="Continue"
              onPress={handleContinue}
              disabled={!selectedBudget}
              style={styles.continueButton}
            />
          </View>
        </View>
        
        <View style={styles.paginationContainer}>
          <View 
            style={[
              styles.paginationDot, 
              { backgroundColor: theme.colors.background.tertiary }
            ]} 
          />
          <View 
            style={[
              styles.paginationDot, 
              styles.activeDot, 
              { backgroundColor: theme.colors.silver.primary }
            ]} 
          />
          <View 
            style={[
              styles.paginationDot, 
              { backgroundColor: theme.colors.background.tertiary }
            ]} 
          />
        </View>
      </View>
    </SafeAreaWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'space-between',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: 40,
    marginBottom: 48,
    lineHeight: 48,
  },
  subtitle: {
    fontSize: 24,
    marginBottom: 24,
  },
  optionsContainer: {
    marginTop: 16,
  },
  footer: {
    marginTop: 40,
    marginBottom: 16,
  },
  buttonRow: {
    flexDirection: 'row',
  },
  backButton: {
    flex: 1,
    marginRight: 8,
  },
  continueButton: {
    flex: 2,
    marginLeft: 8,
  },
  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 16,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  activeDot: {
    width: 24,
  },
});
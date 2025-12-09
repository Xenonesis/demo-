import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { MapPin, Clock, DollarSign, Sparkles, RefreshCw } from 'lucide-react-native';
import Button from './Button';

interface QuestPreviewProps {
  quest: {
    title: string;
    description: string;
    location: string;
    timeframe: string;
    budget: string;
    distance: string;
    type: string;
  };
  onAccept: () => void;
  onRegenerate: () => void;
  loading?: boolean;
}

export default function QuestPreview({ quest, onAccept, onRegenerate, loading }: QuestPreviewProps) {
  const theme = useTheme();

  const getTypeColor = () => {
    switch (quest.type) {
      case 'Safe':
        return theme.colors.accent.success;
      case 'Spicy':
        return theme.colors.accent.warning;
      case 'WTF':
        return theme.colors.accent.error;
      default:
        return theme.colors.silver.primary;
    }
  };

  const formatBudget = (budget: string) => {
    switch (budget) {
      case 'Broke':
        return '$';
      case 'Cheap':
        return '$$';
      case 'Mid':
        return '$$$';
      case 'Baller':
        return '$$$$';
      default:
        return '$$';
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Sparkles size={24} color={theme.colors.silver.primary} />
        <Text 
          style={[
            styles.headerTitle,
            { 
              fontFamily: theme.fontFamily.titleBold,
              color: theme.colors.text.primary 
            }
          ]}
        >
          Your Generated Quest
        </Text>
      </View>

      <View 
        style={[
          styles.questCard,
          { backgroundColor: theme.colors.background.secondary }
        ]}
      >
        <Image 
          source={{ uri: 'https://images.pexels.com/photos/2387873/pexels-photo-2387873.jpeg' }}
          style={styles.questImage}
          resizeMode="cover"
        />
        
        <View style={styles.questContent}>
          <View style={styles.titleRow}>
            <Text 
              style={[
                styles.questTitle,
                { 
                  fontFamily: theme.fontFamily.titleBold,
                  color: theme.colors.text.primary 
                }
              ]}
            >
              {quest.title}
            </Text>
            <View 
              style={[
                styles.typeChip,
                { backgroundColor: `${getTypeColor()}20` }
              ]}
            >
              <Text 
                style={[
                  styles.typeText,
                  { 
                    fontFamily: theme.fontFamily.medium,
                    color: getTypeColor()
                  }
                ]}
              >
                {quest.type}
              </Text>
            </View>
          </View>

          <Text 
            style={[
              styles.questDescription,
              { 
                fontFamily: theme.fontFamily.regular,
                color: theme.colors.text.secondary 
              }
            ]}
          >
            {quest.description}
          </Text>

          <View style={styles.questMeta}>
            <View style={styles.metaItem}>
              <MapPin size={16} color={theme.colors.text.tertiary} />
              <Text 
                style={[
                  styles.metaText,
                  { 
                    fontFamily: theme.fontFamily.regular,
                    color: theme.colors.text.secondary 
                  }
                ]}
              >
                {quest.location}
              </Text>
            </View>

            <View style={styles.metaItem}>
              <Clock size={16} color={theme.colors.text.tertiary} />
              <Text 
                style={[
                  styles.metaText,
                  { 
                    fontFamily: theme.fontFamily.regular,
                    color: theme.colors.text.secondary 
                  }
                ]}
              >
                {quest.timeframe}
              </Text>
            </View>

            <View style={styles.metaItem}>
              <DollarSign size={16} color={theme.colors.text.tertiary} />
              <Text 
                style={[
                  styles.metaText,
                  { 
                    fontFamily: theme.fontFamily.regular,
                    color: theme.colors.text.secondary 
                  }
                ]}
              >
                {formatBudget(quest.budget)}
              </Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[
            styles.regenerateButton,
            { backgroundColor: theme.colors.background.secondary }
          ]}
          onPress={onRegenerate}
          disabled={loading}
        >
          <RefreshCw size={20} color={theme.colors.text.primary} />
          <Text 
            style={[
              styles.regenerateText,
              { 
                fontFamily: theme.fontFamily.medium,
                color: theme.colors.text.primary 
              }
            ]}
          >
            Generate Another
          </Text>
        </TouchableOpacity>

        <Button
          title="Create This Quest"
          onPress={onAccept}
          loading={loading}
          style={styles.createButton}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  headerTitle: {
    fontSize: 28,
  },
  questCard: {
    borderRadius: 8,
    overflow: 'hidden',
  },
  questImage: {
    width: '100%',
    height: 200,
  },
  questContent: {
    padding: 20,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  questTitle: {
    fontSize: 24,
    flex: 1,
    marginRight: 12,
    lineHeight: 28,
  },
  typeChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  typeText: {
    fontSize: 12,
  },
  questDescription: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 16,
  },
  questMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 14,
  },
  actions: {
    gap: 12,
    marginTop: 'auto',
  },
  regenerateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 6,
    gap: 8,
  },
  regenerateText: {
    fontSize: 16,
  },
  createButton: {
    width: '100%',
  },
});
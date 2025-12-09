import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, Image, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { decode } from 'base64-arraybuffer';
import SafeAreaWrapper from '@/components/SafeAreaWrapper';
import Header from '@/components/Header';
import Button from '@/components/Button';
import { MapPin, Clock, DollarSign, Globe, Tag, Camera, X } from 'lucide-react-native';

export default function EditQuestScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [timeframe, setTimeframe] = useState<'A few hours' | 'A day' | 'Multiple days' | null>(null);
  const [budget, setBudget] = useState<'Broke' | 'Cheap' | 'Mid' | 'Baller' | null>(null);
  const [distance, setDistance] = useState<'Local' | 'National' | 'Global' | null>(null);
  const [type, setType] = useState<'Safe' | 'Spicy' | 'WTF' | null>(null);
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch quest data
  const { data: quest, isLoading } = useQuery({
    queryKey: ['quest', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('quests')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  // Initialize form with quest data
  useEffect(() => {
    if (quest) {
      setTitle(quest.title);
      setDescription(quest.description);
      setLocation(quest.location || '');
      setTimeframe(quest.timeframe);
      setBudget(quest.budget);
      setDistance(quest.distance);
      setType(quest.type);
      setImage(quest.image_url);
    }
  }, [quest]);

  // Check if user is the author
  if (quest && user?.id !== quest.author_id) {
    return (
      <SafeAreaWrapper>
        <Header showBackButton title="Edit Quest" />
        <View style={styles.unauthorizedContainer}>
          <Text style={[styles.unauthorizedText, { color: theme.colors.text.primary }]}>
            You don't have permission to edit this quest.
          </Text>
        </View>
      </SafeAreaWrapper>
    );
  }

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.images,
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.8,
        base64: true,
      });

      if (!result.canceled && result.assets[0]) {
        setImage(result.assets[0].uri);
      }
    } catch (err) {
      console.error('Error picking image:', err);
      setError('Failed to select image');
    }
  };

  const removeImage = () => {
    setImage(null);
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);

    try {
      if (!user) throw new Error('Not authenticated');
      
      let imageUrl = image;
      
      // Upload new image if one was selected and it's not the existing URL
      if (image && image !== quest?.image_url && !image.startsWith('http')) {
        const base64 = await fetch(image)
          .then(res => res.blob())
          .then(blob => new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          }))
          .then(dataUrl => dataUrl as string)
          .then(dataUrl => dataUrl.split(',')[1]);

        const fileExt = image.split('.').pop()?.toLowerCase() || 'jpg';
        // Use user ID as folder for proper RLS policy matching
        const filePath = `${user.id}/${user.id}-${Date.now()}.${fileExt}`;
        const contentType = `image/${fileExt}`;

        // Upload to Supabase Storage
        const { error: uploadError } = await supabase.storage
          .from('quest-images')
          .upload(filePath, decode(base64), {
            contentType,
            upsert: true
          });

        if (uploadError) {
          console.error('Quest image upload error:', uploadError);
          throw new Error(`Failed to upload image: ${uploadError.message}`);
        }

        // Get public URL
        const { data: { publicUrl } } = supabase.storage
          .from('quest-images')
          .getPublicUrl(filePath);

        imageUrl = publicUrl;
      }

      // Update quest in database
      const { error: updateError } = await supabase
        .from('quests')
        .update({
          title,
          description,
          location,
          timeframe,
          budget,
          distance,
          type,
          image_url: imageUrl,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id);

      if (updateError) throw updateError;

      // Invalidate queries to refresh data
      await queryClient.invalidateQueries({ queryKey: ['quest', id] });
      await queryClient.invalidateQueries({ queryKey: ['user-quests'] });

      router.back();
    } catch (error) {
      console.error('Error updating quest:', error);
      setError('Failed to update quest');
    } finally {
      setLoading(false);
    }
  };

  if (isLoading) {
    return (
      <SafeAreaWrapper>
        <Header showBackButton title="Edit Quest" />
        <View style={styles.loadingContainer}>
          <Text style={[styles.loadingText, { color: theme.colors.text.primary }]}>
            Loading...
          </Text>
        </View>
      </SafeAreaWrapper>
    );
  }

  return (
    <SafeAreaWrapper>
      <Header showBackButton title="Edit Quest" />
      
      <ScrollView 
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          style={[
            styles.imageUpload,
            { backgroundColor: theme.colors.background.secondary }
          ]}
          onPress={pickImage}
        >
          {image ? (
            <View style={styles.imagePreviewContainer}>
              <Image
                source={{ uri: image }}
                style={styles.imagePreview}
                resizeMode="cover"
              />
              <TouchableOpacity
                style={[
                  styles.removeImage,
                  { backgroundColor: theme.colors.background.primary }
                ]}
                onPress={removeImage}
              >
                <X size={20} color={theme.colors.text.primary} />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.uploadPrompt}>
              <Camera size={32} color={theme.colors.text.tertiary} />
              <Text
                style={[
                  styles.uploadText,
                  {
                    fontFamily: theme.fontFamily.medium,
                    color: theme.colors.text.tertiary
                  }
                ]}
              >
                Add Cover Image
              </Text>
            </View>
          )}
        </TouchableOpacity>

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text 
              style={[
                styles.label,
                { 
                  fontFamily: theme.fontFamily.medium,
                  color: theme.colors.text.primary 
                }
              ]}
            >
              Quest Title
            </Text>
            <TextInput
              style={[
                styles.input,
                { 
                  backgroundColor: theme.colors.background.secondary,
                  color: theme.colors.text.primary,
                  fontFamily: theme.fontFamily.regular,
                }
              ]}
              placeholder="Enter quest title"
              placeholderTextColor={theme.colors.text.tertiary}
              value={title}
              onChangeText={setTitle}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text 
              style={[
                styles.label,
                { 
                  fontFamily: theme.fontFamily.medium,
                  color: theme.colors.text.primary 
                }
              ]}
            >
              Description
            </Text>
            <TextInput
              style={[
                styles.textArea,
                { 
                  backgroundColor: theme.colors.background.secondary,
                  color: theme.colors.text.primary,
                  fontFamily: theme.fontFamily.regular,
                }
              ]}
              placeholder="Describe your quest"
              placeholderTextColor={theme.colors.text.tertiary}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text 
              style={[
                styles.label,
                { 
                  fontFamily: theme.fontFamily.medium,
                  color: theme.colors.text.primary 
                }
              ]}
            >
              Location
            </Text>
            <View style={styles.inputWrapper}>
              <MapPin 
                size={20} 
                color={theme.colors.text.tertiary}
                style={styles.inputIcon}
              />
              <TextInput
                style={[
                  styles.input,
                  { 
                    backgroundColor: theme.colors.background.secondary,
                    color: theme.colors.text.primary,
                    fontFamily: theme.fontFamily.regular,
                    paddingLeft: 44,
                  }
                ]}
                placeholder="Where is this quest located?"
                placeholderTextColor={theme.colors.text.tertiary}
                value={location}
                onChangeText={setLocation}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text 
              style={[
                styles.label,
                { 
                  fontFamily: theme.fontFamily.medium,
                  color: theme.colors.text.primary 
                }
              ]}
            >
              Timeframe
            </Text>
            <View style={styles.optionsContainer}>
              {['A few hours', 'A day', 'Multiple days'].map((option) => (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.optionButton,
                    {
                      backgroundColor: timeframe === option 
                        ? theme.colors.silver.primary 
                        : theme.colors.background.secondary
                    }
                  ]}
                  onPress={() => setTimeframe(option as typeof timeframe)}
                >
                  <Text
                    style={[
                      styles.optionText,
                      {
                        color: timeframe === option
                          ? theme.colors.text.primary
                          : theme.colors.text.secondary,
                        fontFamily: theme.fontFamily.medium
                      }
                    ]}
                  >
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text 
              style={[
                styles.label,
                { 
                  fontFamily: theme.fontFamily.medium,
                  color: theme.colors.text.primary 
                }
              ]}
            >
              Budget
            </Text>
            <View style={styles.optionsContainer}>
              {['Broke', 'Cheap', 'Mid', 'Baller'].map((option) => (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.optionButton,
                    {
                      backgroundColor: budget === option 
                        ? theme.colors.silver.primary 
                        : theme.colors.background.secondary
                    }
                  ]}
                  onPress={() => setBudget(option as typeof budget)}
                >
                  <Text
                    style={[
                      styles.optionText,
                      {
                        color: budget === option
                          ? theme.colors.text.primary
                          : theme.colors.text.secondary,
                        fontFamily: theme.fontFamily.medium
                      }
                    ]}
                  >
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text 
              style={[
                styles.label,
                { 
                  fontFamily: theme.fontFamily.medium,
                  color: theme.colors.text.primary 
                }
              ]}
            >
              Distance
            </Text>
            <View style={styles.optionsContainer}>
              {['Local', 'National', 'Global'].map((option) => (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.optionButton,
                    {
                      backgroundColor: distance === option 
                        ? theme.colors.silver.primary 
                        : theme.colors.background.secondary
                    }
                  ]}
                  onPress={() => setDistance(option as typeof distance)}
                >
                  <Text
                    style={[
                      styles.optionText,
                      {
                        color: distance === option
                          ? theme.colors.text.primary
                          : theme.colors.text.secondary,
                        fontFamily: theme.fontFamily.medium
                      }
                    ]}
                  >
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text 
              style={[
                styles.label,
                { 
                  fontFamily: theme.fontFamily.medium,
                  color: theme.colors.text.primary 
                }
              ]}
            >
              Type
            </Text>
            <View style={styles.optionsContainer}>
              {['Safe', 'Spicy', 'WTF'].map((option) => (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.optionButton,
                    {
                      backgroundColor: type === option 
                        ? theme.colors.silver.primary 
                        : theme.colors.background.secondary
                    }
                  ]}
                  onPress={() => setType(option as typeof type)}
                >
                  <Text
                    style={[
                      styles.optionText,
                      {
                        color: type === option
                          ? theme.colors.text.primary
                          : theme.colors.text.secondary,
                        fontFamily: theme.fontFamily.medium
                      }
                    ]}
                  >
                    {option}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {error && (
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
        )}

        <Button
          title="Update Quest"
          onPress={handleSubmit}
          loading={loading}
          style={styles.submitButton}
        />
      </ScrollView>
    </SafeAreaWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: 16,
  },
  unauthorizedContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  unauthorizedText: {
    fontSize: 16,
    textAlign: 'center',
  },
  imageUpload: {
    height: 200,
    borderRadius: 6,
    marginBottom: 20,
    overflow: 'hidden',
  },
  uploadPrompt: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  uploadText: {
    fontSize: 16,
  },
  imagePreviewContainer: {
    flex: 1,
  },
  imagePreview: {
    width: '100%',
    height: '100%',
  },
  removeImage: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  form: {
    gap: 20,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    fontSize: 16,
  },
  input: {
    height: 56,
    borderRadius: 6,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  textArea: {
    borderRadius: 6,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    minHeight: 120,
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  optionButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 6,
    flex: 1,
    minWidth: '30%',
    alignItems: 'center',
  },
  optionText: {
    fontSize: 14,
  },
  inputWrapper: {
    position: 'relative',
  },
  inputIcon: {
    position: 'absolute',
    left: 16,
    top: 18,
    zIndex: 1,
  },
  submitButton: {
    marginTop: 32,
  },
  errorText: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
  },
});
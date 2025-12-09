import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Modal, 
  TouchableOpacity, 
  TextInput,
  Platform,
  Switch,
  ScrollView
} from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { useQueryClient } from '@tanstack/react-query';
import { 
  MapPin, 
  Type, 
  Camera, 
  Video, 
  Link2, 
  X, Send,
  Crown
} from 'lucide-react-native';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import Button from './Button';

interface AddLoreDialogProps {
  visible: boolean;
  onClose: () => void;
  questId: string;
  questTitle: string;
}

export default function AddLoreDialog({ 
  visible, 
  onClose,
  questId,
  questTitle
}: AddLoreDialogProps) {
  const theme = useTheme();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selectedType, setSelectedType] = useState<'text' | 'location' | 'image' | 'video' | 'url' | null>(null);
  const [isSubscriberOnly, setIsSubscriberOnly] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Form states
  const [textContent, setTextContent] = useState('');
  const [location, setLocation] = useState<{ latitude: number; longitude: number; address: string } | null>(null);
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [url, setUrl] = useState('');
  const [urlTitle, setUrlTitle] = useState('');
  const [urlDescription, setUrlDescription] = useState('');
  
  const handleClose = () => {
    setSelectedType(null);
    setTextContent('');
    setLocation(null);
    setMediaUrl(null);
    setUrl('');
    setUrlTitle('');
    setUrlDescription('');
    setError(null);
    onClose();
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      setError(null);

      let logData: any = {
        quest_id: questId,
        author_id: user?.id,
        is_paywalled: isSubscriberOnly,
        log_type: selectedType,
      };

      switch (selectedType) {
        case 'text':
          if (!textContent.trim()) {
            throw new Error('Please enter some text');
          }
          logData.content = textContent;
          break;

        case 'location':
          if (!location) {
            throw new Error('Location not available');
          }
          logData = {
            ...logData,
            content: `Checked in at ${location.address}`,
            latitude: location.latitude,
            longitude: location.longitude,
            location: location.address,
          };
          break;

        case 'image':
        case 'video':
          if (!mediaUrl) {
            throw new Error('No media selected');
          }
          logData = {
            ...logData,
            content: `Posted a ${selectedType}`,
            image_url: mediaUrl, // Store in image_url field for consistency
          };
          break;

        case 'url':
          if (!url) {
            throw new Error('Please enter a URL');
          }
          logData = {
            ...logData,
            content: urlTitle || url,
            url,
            url_title: urlTitle,
            url_description: urlDescription,
          };
          break;

        default:
          throw new Error('Invalid update type');
      }

      const { error: insertError } = await supabase
        .from('lore_logs')
        .insert(logData);

      if (insertError) throw insertError;

      // Invalidate relevant queries
      await queryClient.invalidateQueries({ queryKey: ['quest-logs'] });
      
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to post update');
    } finally {
      setLoading(false);
    }
  };

  const handleLocationPress = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      alert('Permission to access location was denied');
      return;
    }
    
    try {
      setLoading(true);
      const { coords } = await Location.getCurrentPositionAsync({});
      const [address] = await Location.reverseGeocodeAsync({
        latitude: coords.latitude,
        longitude: coords.longitude,
      });

      setLocation({
        latitude: coords.latitude,
        longitude: coords.longitude,
        address: [
          address.street,
          address.city,
          address.region,
          address.country
        ].filter(Boolean).join(', '),
      });

      setSelectedType('location');
    } catch (err) {
      setError('Failed to get location');
    } finally {
      setLoading(false);
    }
  };

  const handleImagePress = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        setError('Permission to access media library was denied');
        return;
      }

      setLoading(true);
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.images,
        allowsEditing: true,
        quality: 0.8,
        base64: false,
      });

      if (!result.canceled && result.assets[0]) {
        const file = result.assets[0];
        
        console.log('Selected image:', {
          uri: file.uri,
          type: file.type,
          fileSize: file.fileSize,
          width: file.width,
          height: file.height
        });

        const fileExt = file.uri.split('.').pop()?.toLowerCase() || 'jpg';
        // Use user ID as folder for proper RLS policy matching
        const filePath = `${user?.id}/${user?.id}-${Date.now()}.${fileExt}`;
        const contentType = `image/${fileExt}`;

        let uploadData;
        
        if (Platform.OS === 'web') {
          // For web, we need to handle the blob differently
          if (file.uri.startsWith('blob:')) {
            // Direct blob URI from web file picker
            const response = await fetch(file.uri);
            uploadData = await response.blob();
          } else if (file.uri.startsWith('data:')) {
            // Data URI - convert to blob
            const response = await fetch(file.uri);
            uploadData = await response.blob();
          } else {
            // Regular URI - fetch as blob
            const response = await fetch(file.uri);
            uploadData = await response.blob();
          }
        } else {
          // For native platforms, create FormData
          const formData = new FormData();
          formData.append('file', {
            uri: file.uri,
            type: contentType,
            name: filePath,
          } as any);
          uploadData = formData;
        }

        console.log('Upload data prepared:', {
          type: uploadData.constructor.name,
          size: uploadData instanceof Blob ? uploadData.size : 'FormData'
        });

        if (uploadData instanceof Blob && uploadData.size === 0) {
          throw new Error('Selected image file is empty');
        }

        console.log('Uploading to Supabase:', {
          filePath,
          contentType,
          dataType: uploadData.constructor.name
        });

        const { error: uploadError, data: uploadResult } = await supabase.storage
          .from('lore-media')
          .upload(filePath, uploadData, { 
            contentType,
            upsert: true 
          });

        if (uploadError) {
          console.error('Upload error:', uploadError);
          throw uploadError;
        }

        console.log('Upload successful:', uploadResult);

        // Get public URL
        const { data: { publicUrl } } = supabase.storage
          .from('lore-media')
          .getPublicUrl(filePath);

        console.log('Public URL:', publicUrl);

        setMediaUrl(publicUrl);
        setSelectedType('image');
      }
    } catch (err) {
      console.error('Image upload error:', err);
      setError(err instanceof Error ? err.message : 'Failed to upload image');
    } finally {
      setLoading(false);
    }
  };

  const handleVideoPress = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        setError('Permission to access media library was denied');
        return;
      }

      setLoading(true);
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.videos,
        allowsEditing: true,
        quality: 0.8,
        base64: false,
      });

      if (!result.canceled && result.assets[0]) {
        const file = result.assets[0];
        
        console.log('Selected video:', {
          uri: file.uri,
          type: file.type,
          fileSize: file.fileSize,
          duration: file.duration
        });

        const fileExt = file.uri.split('.').pop()?.toLowerCase() || 'mp4';
        // Use user ID as folder for proper RLS policy matching
        const filePath = `${user?.id}/${user?.id}-${Date.now()}.${fileExt}`;
        const contentType = `video/${fileExt}`;

        let uploadData;
        
        if (Platform.OS === 'web') {
          // For web, handle blob URIs
          if (file.uri.startsWith('blob:')) {
            const response = await fetch(file.uri);
            uploadData = await response.blob();
          } else {
            const response = await fetch(file.uri);
            uploadData = await response.blob();
          }
        } else {
          // For native platforms, create FormData
          const formData = new FormData();
          formData.append('file', {
            uri: file.uri,
            type: contentType,
            name: filePath,
          } as any);
          uploadData = formData;
        }

        console.log('Video upload data prepared:', {
          type: uploadData.constructor.name,
          size: uploadData instanceof Blob ? uploadData.size : 'FormData'
        });

        if (uploadData instanceof Blob && uploadData.size === 0) {
          throw new Error('Selected video file is empty');
        }

        console.log('Uploading video to Supabase:', {
          filePath,
          contentType,
          dataType: uploadData.constructor.name
        });

        const { error: uploadError, data: uploadResult } = await supabase.storage
          .from('lore-media')
          .upload(filePath, uploadData, { 
            contentType,
            upsert: true 
          });

        if (uploadError) {
          console.error('Video upload error:', uploadError);
          throw uploadError;
        }

        console.log('Video upload successful:', uploadResult);

        // Get public URL
        const { data: { publicUrl } } = supabase.storage
          .from('lore-media')
          .getPublicUrl(filePath);

        console.log('Video public URL:', publicUrl);

        setMediaUrl(publicUrl);
        setSelectedType('video');
      }
    } catch (err) {
      console.error('Video upload error:', err);
      setError(err instanceof Error ? err.message : 'Failed to upload video');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <View 
        style={[
          styles.overlay,
          { backgroundColor: 'rgba(0, 0, 0, 0.5)' }
        ]}
      >
        <View 
          style={[
            styles.dialog,
            { backgroundColor: theme.colors.background.primary }
          ]}
        >
          <View style={styles.header}>
            <Text 
              style={[
                styles.title,
                { 
                  fontFamily: theme.fontFamily.titleBold,
                  color: theme.colors.text.primary 
                }
              ]}
            >
              Update Quest
            </Text>
            <TouchableOpacity
              onPress={handleClose}
              style={styles.closeButton}
            >
              <X size={24} color={theme.colors.text.primary} />
            </TouchableOpacity>
          </View>

          <Text 
            style={[
              styles.questTitle,
              { 
                fontFamily: theme.fontFamily.medium,
                color: theme.colors.text.secondary 
              }
            ]}
          >
            {questTitle}
          </Text>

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

          <ScrollView style={styles.content}>
            {!selectedType ? (
            <View style={styles.optionsGrid}>
              <TouchableOpacity
                style={[
                  styles.option,
                  { backgroundColor: theme.colors.background.secondary }
                ]}
                onPress={() => setSelectedType('text')}
              >
                <Type size={24} color={theme.colors.text.primary} />
                <Text 
                  style={[
                    styles.optionText,
                    { 
                      fontFamily: theme.fontFamily.medium,
                      color: theme.colors.text.primary 
                    }
                  ]}
                >
                  Text Update
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.option,
                  { backgroundColor: theme.colors.background.secondary }
                ]}
                onPress={handleLocationPress}
              >
                <MapPin size={24} color={theme.colors.text.primary} />
                <Text 
                  style={[
                    styles.optionText,
                    { 
                      fontFamily: theme.fontFamily.medium,
                      color: theme.colors.text.primary 
                    }
                  ]}
                >
                  Check In
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.option,
                  { backgroundColor: theme.colors.background.secondary }
                ]}
                onPress={handleImagePress}
              >
                <Camera size={24} color={theme.colors.text.primary} />
                <Text 
                  style={[
                    styles.optionText,
                    { 
                      fontFamily: theme.fontFamily.medium,
                      color: theme.colors.text.primary 
                    }
                  ]}
                >
                  Image
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.option,
                  { backgroundColor: theme.colors.background.secondary }
                ]}
                onPress={handleVideoPress}
              >
                <Video size={24} color={theme.colors.text.primary} />
                <Text 
                  style={[
                    styles.optionText,
                    { 
                      fontFamily: theme.fontFamily.medium,
                      color: theme.colors.text.primary 
                    }
                  ]}
                >
                  Video
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.option,
                  { backgroundColor: theme.colors.background.secondary }
                ]}
                onPress={() => setSelectedType('url')}
              >
                <Link2 size={24} color={theme.colors.text.primary} />
                <Text 
                  style={[
                    styles.optionText,
                    { 
                      fontFamily: theme.fontFamily.medium,
                      color: theme.colors.text.primary 
                    }
                  ]}
                >
                  URL
                </Text>
              </TouchableOpacity>
            </View>
            ) : (
              <View style={styles.updateForm}>
                {selectedType === 'text' && (
                  <TextInput
                    style={[
                      styles.textInput,
                      { 
                        backgroundColor: theme.colors.background.secondary,
                        color: theme.colors.text.primary,
                        fontFamily: theme.fontFamily.regular,
                      }
                    ]}
                    placeholder="What's happening?"
                    placeholderTextColor={theme.colors.text.tertiary}
                    multiline
                    numberOfLines={4}
                    value={textContent}
                    onChangeText={setTextContent}
                  />
                )}

                {selectedType === 'location' && location && (
                  <View 
                    style={[
                      styles.locationPreview,
                      { backgroundColor: theme.colors.background.secondary }
                    ]}
                  >
                    <MapPin size={24} color={theme.colors.silver.primary} />
                    <Text 
                      style={[
                        styles.locationText,
                        { 
                          fontFamily: theme.fontFamily.medium,
                          color: theme.colors.text.primary 
                        }
                      ]}
                    >
                      {location.address}
                    </Text>
                  </View>
                )}

                {(selectedType === 'image' || selectedType === 'video') && mediaUrl && (
                  <View 
                    style={[
                      styles.mediaPreview,
                      { backgroundColor: theme.colors.background.secondary }
                    ]}
                  >
                    {selectedType === 'image' ? (
                      <Camera size={24} color={theme.colors.silver.primary} />
                    ) : (
                      <Video size={24} color={theme.colors.silver.primary} />
                    )}
                    <Text 
                      style={[
                        styles.mediaText,
                        { 
                          fontFamily: theme.fontFamily.medium,
                          color: theme.colors.text.primary 
                        }
                      ]}
                    >
                      Media ready to post
                    </Text>
                  </View>
                )}

                {selectedType === 'url' && (
                  <View style={styles.urlForm}>
                    <TextInput
                      style={[
                        styles.urlInput,
                        { 
                          backgroundColor: theme.colors.background.secondary,
                          color: theme.colors.text.primary,
                          fontFamily: theme.fontFamily.regular,
                        }
                      ]}
                      placeholder="Enter URL"
                      placeholderTextColor={theme.colors.text.tertiary}
                      value={url}
                      onChangeText={setUrl}
                    />
                    <TextInput
                      style={[
                        styles.urlInput,
                        { 
                          backgroundColor: theme.colors.background.secondary,
                          color: theme.colors.text.primary,
                          fontFamily: theme.fontFamily.regular,
                        }
                      ]}
                      placeholder="Title (optional)"
                      placeholderTextColor={theme.colors.text.tertiary}
                      value={urlTitle}
                      onChangeText={setUrlTitle}
                    />
                    <TextInput
                      style={[
                        styles.urlInput,
                        { 
                          backgroundColor: theme.colors.background.secondary,
                          color: theme.colors.text.primary,
                          fontFamily: theme.fontFamily.regular,
                        }
                      ]}
                      placeholder="Description (optional)"
                      placeholderTextColor={theme.colors.text.tertiary}
                      value={urlDescription}
                      onChangeText={setUrlDescription}
                      multiline
                      numberOfLines={2}
                    />
                  </View>
                )}
              </View>
            )}

            <View style={styles.subscriberToggle}>
              <View style={styles.toggleLabel}>
                <Crown size={20} color={theme.colors.silver.primary} />
                <Text 
                  style={[
                    styles.toggleText,
                    { 
                      fontFamily: theme.fontFamily.medium,
                      color: theme.colors.text.primary 
                    }
                  ]}
                >
                  Subscribers Only
                </Text>
              </View>
              <Switch
                value={isSubscriberOnly}
                onValueChange={setIsSubscriberOnly}
                trackColor={{ 
                  false: theme.colors.background.tertiary,
                  true: theme.colors.silver.primary 
                }}
                thumbColor={theme.colors.text.primary}
              />
            </View>
          </ScrollView>
          
          {selectedType && (
            <Button
              title="Post Update"
              onPress={handleSubmit}
              loading={loading}
              style={styles.submitButton}
            />
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    ...Platform.select({
      ios: {
        paddingBottom: 0,
      },
      android: {
        paddingBottom: 0,
      },
    }),
  },
  dialog: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    ...Platform.select({
      web: {
        maxHeight: '80%',
      },
      ios: {
        height: '70%',
      },
      android: {
        height: '70%',
      },
    }),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 24,
  },
  closeButton: {
    padding: 8,
  },
  questTitle: {
    fontSize: 16,
    marginBottom: 24,
  },
  content: {
    flex: 1,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Platform.OS === 'web' ? 12 : 8,
    marginBottom: 24,
  },
  option: {
    width: Platform.OS === 'web' ? '48%' : '47%',
    aspectRatio: 1,
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Platform.OS === 'web' ? 0 : 8,
  },
  optionText: {
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  subscriberToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  toggleLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  toggleText: {
    fontSize: 16,
  },
  errorText: {
    fontSize: 14,
    marginBottom: 16,
    textAlign: 'center',
  },
  updateForm: {
    marginBottom: 24,
  },
  textInput: {
    borderRadius: 6,
    padding: 16,
    fontSize: 16,
    minHeight: 120,
    textAlignVertical: 'top',
  },
  locationPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 6,
    gap: 12,
  },
  locationText: {
    fontSize: 16,
    flex: 1,
  },
  mediaPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 6,
    gap: 12,
  },
  mediaText: {
    fontSize: 16,
  },
  urlForm: {
    gap: 12,
  },
  urlInput: {
    borderRadius: 6,
    padding: 16,
    fontSize: 16,
  },
  submitButton: {
    marginTop: 16,
  },
});
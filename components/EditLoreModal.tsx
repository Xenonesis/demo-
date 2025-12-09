import React, { useState, useEffect } from 'react';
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
import { 
  MapPin, 
  Type, 
  Camera, 
  Video, 
  Link2, 
  X,
  Crown
} from 'lucide-react-native';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import Button from './Button';

interface EditLoreModalProps {
  visible: boolean;
  onClose: () => void;
  log: any;
  onUpdate: () => void;
}

// Helper function to convert base64 to blob for web
const base64ToBlob = (base64: string, mimeType: string) => {
  const byteCharacters = atob(base64);
  const byteNumbers = new Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);
  return new Blob([byteArray], { type: mimeType });
};

export default function EditLoreModal({ 
  visible, 
  onClose,
  log,
  onUpdate
}: EditLoreModalProps) {
  const theme = useTheme();
  const { user } = useAuth();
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
  
  // Initialize form with log data
  useEffect(() => {
    if (log) {
      setTextContent(log.content || '');
      setIsSubscriberOnly(log.is_paywalled || false);
      setMediaUrl(log.image_url || log.media_url || null);
      setUrl(log.url || '');
      setUrlTitle(log.url_title || '');
      setUrlDescription(log.url_description || '');
      
      if (log.latitude && log.longitude) {
        setLocation({
          latitude: log.latitude,
          longitude: log.longitude,
          address: log.location || ''
        });
      }
    }
  }, [log]);
  
  const handleClose = () => {
    setError(null);
    onClose();
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      setError(null);

      let updateData: any = {
        is_paywalled: isSubscriberOnly,
        updated_at: new Date().toISOString(),
      };

      switch (log.log_type) {
        case 'text':
          if (!textContent.trim()) {
            throw new Error('Please enter some text');
          }
          updateData.content = textContent;
          break;

        case 'location':
          if (!location) {
            throw new Error('Location not available');
          }
          updateData = {
            ...updateData,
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
          updateData = {
            ...updateData,
            content: `Posted a ${log.log_type}`,
            image_url: mediaUrl,
          };
          break;

        case 'url':
          if (!url) {
            throw new Error('Please enter a URL');
          }
          updateData = {
            ...updateData,
            content: urlTitle || url,
            url,
            url_title: urlTitle,
            url_description: urlDescription,
          };
          break;

        default:
          throw new Error('Invalid update type');
      }

      const { error: updateError } = await supabase
        .from('lore_logs')
        .update(updateData)
        .eq('id', log.id);

      if (updateError) throw updateError;

      // Call the update callback to refresh the list
      onUpdate();
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update');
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
        base64: Platform.OS === 'web',
      });

      if (!result.canceled && result.assets[0]) {
        const file = result.assets[0];
        
        const fileExt = file.uri.split('.').pop()?.toLowerCase() || 'jpg';
        // Use user ID as folder for proper RLS policy matching
        const filePath = `${user?.id}/${user?.id}-${Date.now()}.${fileExt}`;
        const contentType = `image/${fileExt}`;

        let uploadData;
        
        if (Platform.OS === 'web') {
          if (file.uri.startsWith('data:')) {
            const base64Data = file.uri.split(',')[1];
            uploadData = base64ToBlob(base64Data, contentType);
          } else {
            const response = await fetch(file.uri);
            uploadData = await response.blob();
          }
        } else {
          if (file.base64) {
            uploadData = base64ToBlob(file.base64, contentType);
          } else {
            const response = await fetch(file.uri);
            uploadData = await response.blob();
          }
        }

        const { error: uploadError } = await supabase.storage
          .from('lore-media')
          .upload(filePath, uploadData, { 
            contentType,
            upsert: true 
          });

        if (uploadError) {
          console.error('Image upload error:', uploadError);
          throw new Error(`Failed to upload image: ${uploadError.message}`);
        }

        const { data: { publicUrl } } = supabase.storage
          .from('lore-media')
          .getPublicUrl(filePath);

        setMediaUrl(publicUrl);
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
        
        const fileExt = file.uri.split('.').pop()?.toLowerCase() || 'mp4';
        // Use user ID as folder for proper RLS policy matching
        const filePath = `${user?.id}/${user?.id}-${Date.now()}.${fileExt}`;
        const contentType = `video/${fileExt}`;

        let uploadData;
        
        if (Platform.OS === 'web') {
          if (file.uri.startsWith('blob:')) {
            const response = await fetch(file.uri);
            uploadData = await response.blob();
          } else {
            const response = await fetch(file.uri);
            uploadData = await response.blob();
          }
        } else {
          const response = await fetch(file.uri);
          uploadData = await response.blob();
        }

        const { error: uploadError } = await supabase.storage
          .from('lore-media')
          .upload(filePath, uploadData, { 
            contentType,
            upsert: true 
          });

        if (uploadError) {
          console.error('Video upload error:', uploadError);
          throw new Error(`Failed to upload video: ${uploadError.message}`);
        }

        const { data: { publicUrl } } = supabase.storage
          .from('lore-media')
          .getPublicUrl(filePath);

        setMediaUrl(publicUrl);
      }
    } catch (err) {
      console.error('Video upload error:', err);
      setError(err instanceof Error ? err.message : 'Failed to upload video');
    } finally {
      setLoading(false);
    }
  };

  if (!log) return null;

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
              Edit Update
            </Text>
            <TouchableOpacity
              onPress={handleClose}
              style={styles.closeButton}
            >
              <X size={24} color={theme.colors.text.primary} />
            </TouchableOpacity>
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

          <ScrollView style={styles.content}>
            <View style={styles.updateForm}>
              {log.log_type === 'text' && (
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

              {log.log_type === 'location' && (
                <View>
                  {location && (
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
                  <Button
                    title="Update Location"
                    onPress={handleLocationPress}
                    variant="outline"
                    style={styles.updateButton}
                  />
                </View>
              )}

              {(log.log_type === 'image' || log.log_type === 'video') && (
                <View>
                  {mediaUrl && (
                    <View 
                      style={[
                        styles.mediaPreview,
                        { backgroundColor: theme.colors.background.secondary }
                      ]}
                    >
                      {log.log_type === 'image' ? (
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
                        Media ready
                      </Text>
                    </View>
                  )}
                  <Button
                    title={`Update ${log.log_type === 'image' ? 'Image' : 'Video'}`}
                    onPress={log.log_type === 'image' ? handleImagePress : handleVideoPress}
                    variant="outline"
                    style={styles.updateButton}
                  />
                </View>
              )}

              {log.log_type === 'url' && (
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
          
          <View style={styles.footer}>
            <Button
              title="Cancel"
              variant="outline"
              onPress={handleClose}
              style={styles.cancelButton}
            />
            <Button
              title="Save Changes"
              onPress={handleSubmit}
              loading={loading}
              style={styles.saveButton}
            />
          </View>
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
  content: {
    flex: 1,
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
    marginBottom: 12,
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
    marginBottom: 12,
  },
  mediaText: {
    fontSize: 16,
  },
  updateButton: {
    marginBottom: 12,
  },
  urlForm: {
    gap: 12,
  },
  urlInput: {
    borderRadius: 6,
    padding: 16,
    fontSize: 16,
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
  footer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  cancelButton: {
    flex: 1,
  },
  saveButton: {
    flex: 2,
  },
});
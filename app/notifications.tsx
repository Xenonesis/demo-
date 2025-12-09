// app/notifications.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { notificationService, Notification } from '@/services/notificationService';
import SafeAreaWrapper from '@/components/SafeAreaWrapper';
import { formatDistanceToNow } from 'date-fns';
import {
  Heart,
  MessageCircle,
  UserPlus,
  Copy,
  AtSign,
  ChevronLeft,
  Check,
  Trash2,
} from 'lucide-react-native';

export default function NotificationsScreen() {
  const { user } = useAuth();
  const theme = useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);

  // Fetch notifications
  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ['notifications', user?.id],
    queryFn: () => notificationService.getNotifications(user!.id),
    enabled: !!user?.id,
  });

  // Mark as read mutation
  const markAsReadMutation = useMutation({
    mutationFn: (notificationIds: string[]) =>
      notificationService.markAsRead(user!.id, notificationIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['unread-count', user?.id] });
    },
  });

  // Mark all as read mutation
  const markAllAsReadMutation = useMutation({
    mutationFn: () => notificationService.markAllAsRead(user!.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['unread-count', user?.id] });
    },
  });

  // Delete notification mutation
  const deleteNotificationMutation = useMutation({
    mutationFn: (notificationId: string) =>
      notificationService.deleteNotification(notificationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['unread-count', user?.id] });
    },
  });

  const handleRefresh = async () => {
    setRefreshing(true);
    await queryClient.invalidateQueries({ queryKey: ['notifications', user?.id] });
    setRefreshing(false);
  };

  const handleNotificationPress = (notification: Notification) => {
    // Mark as read
    if (!notification.is_read) {
      markAsReadMutation.mutate([notification.id]);
    }

    // Navigate based on type
    if (notification.reference_type === 'lore_log' && notification.reference_id) {
      // Navigate to lore log or quest detail
      router.back();
      // You can implement navigation to specific lore log here
    } else if (notification.reference_type === 'profile' && notification.reference_id) {
      router.push(`/user/${notification.reference_id}` as any);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'like':
        return <Heart size={20} color={theme.colors.accent.error} fill={theme.colors.accent.error} />;
      case 'comment':
        return <MessageCircle size={20} color={theme.colors.accent.info} />;
      case 'follow':
        return <UserPlus size={20} color={theme.colors.accent.success} />;
      case 'quest_clone':
        return <Copy size={20} color={theme.colors.silver.primary} />;
      case 'mention':
        return <AtSign size={20} color={theme.colors.accent.warning} />;
      default:
        return <Heart size={20} color={theme.colors.text.secondary} />;
    }
  };

  const renderNotification = ({ item }: { item: Notification }) => {
    const actor = Array.isArray(item.actor) ? item.actor[0] : item.actor;
    
    return (
      <TouchableOpacity
        style={[
          styles.notificationItem,
          {
            backgroundColor: item.is_read
              ? theme.colors.background.secondary
              : theme.colors.background.tertiary,
            borderColor: theme.colors.border.primary,
          },
        ]}
        onPress={() => handleNotificationPress(item)}
      >
        <View style={styles.notificationContent}>
          {/* Avatar */}
          <Image
            source={{ uri: actor?.avatar_url || 'https://via.placeholder.com/44' }}
            style={styles.avatar}
          />

          {/* Icon Badge */}
          <View style={[styles.iconBadge, { backgroundColor: theme.colors.background.primary }]}>
            {getNotificationIcon(item.type)}
          </View>

          {/* Content */}
          <View style={styles.textContent}>
            <Text
              style={[
                styles.message,
                { 
                  fontFamily: theme.fontFamily.medium,
                  color: theme.colors.text.primary 
                },
              ]}
              numberOfLines={2}
            >
              {item.message}
            </Text>
            <Text
              style={[
                styles.time,
                { 
                  fontFamily: theme.fontFamily.regular,
                  color: theme.colors.text.muted 
                },
              ]}
            >
              {formatDistanceToNow(new Date(item.created_at), { addSuffix: true })}
            </Text>
          </View>

          {/* Unread indicator */}
          {!item.is_read && (
            <View style={[styles.unreadDot, { backgroundColor: theme.colors.accent.info }]} />
          )}
        </View>

        {/* Action buttons */}
        <View style={styles.actions}>
          {!item.is_read && (
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: theme.colors.background.tertiary }]}
              onPress={(e) => {
                e.stopPropagation();
                markAsReadMutation.mutate([item.id]);
              }}
            >
              <Check size={16} color={theme.colors.text.secondary} />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: theme.colors.background.tertiary }]}
            onPress={(e) => {
              e.stopPropagation();
              deleteNotificationMutation.mutate(item.id);
            }}
          >
            <Trash2 size={16} color={theme.colors.accent.error} />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaWrapper>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.colors.border.primary }]}>
        <View style={styles.headerRow}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
          >
            <ChevronLeft size={24} color={theme.colors.text.primary} />
          </TouchableOpacity>
          <Text
            style={[
              styles.headerTitle,
              { 
                fontFamily: theme.fontFamily.titleBold,
                color: theme.colors.text.primary 
              },
            ]}
          >
            Notifications
          </Text>
          <TouchableOpacity
            style={styles.markAllBtn}
            onPress={() => markAllAsReadMutation.mutate()}
            disabled={markAllAsReadMutation.isPending}
          >
            <Text
              style={[
                styles.markAllText,
                { 
                  fontFamily: theme.fontFamily.medium,
                  color: theme.colors.silver.primary 
                },
              ]}
            >
              Mark all read
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Notifications List */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.silver.primary} />
        </View>
      ) : notifications.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Heart size={48} color={theme.colors.text.muted} />
          <Text
            style={[
              styles.emptyTitle,
              { 
                fontFamily: theme.fontFamily.titleBold,
                color: theme.colors.text.primary 
              },
            ]}
          >
            No notifications yet
          </Text>
          <Text
            style={[
              styles.emptyDesc,
              { 
                fontFamily: theme.fontFamily.regular,
                color: theme.colors.text.secondary 
              },
            ]}
          >
            When someone interacts with your content, you'll see it here
          </Text>
        </View>
      ) : (
        <FlatList
          data={notifications}
          renderItem={renderNotification}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={theme.colors.silver.primary}
            />
          }
        />
      )}
    </SafeAreaWrapper>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    flex: 1,
    marginLeft: 8,
  },
  markAllBtn: {
    padding: 8,
  },
  markAllText: {
    fontSize: 14,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 20,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyDesc: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  listContent: {
    paddingVertical: 8,
  },
  notificationItem: {
    marginHorizontal: 16,
    marginVertical: 4,
    padding: 12,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  notificationContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  iconBadge: {
    position: 'absolute',
    left: 28,
    top: 28,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  textContent: {
    flex: 1,
    marginLeft: 12,
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 4,
  },
  time: {
    fontSize: 12,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginLeft: 8,
  },
  actions: {
    flexDirection: 'row',
    marginTop: 8,
    gap: 8,
  },
  actionBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

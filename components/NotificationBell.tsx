// components/NotificationBell.tsx
import React from 'react';
import { TouchableOpacity, View, StyleSheet, Text } from 'react-native';
import { Bell } from 'lucide-react-native';
import { useQuery } from '@tanstack/react-query';
import { notificationService } from '@/services/notificationService';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'expo-router';

interface NotificationBellProps {
  iconColor?: string;
  backgroundColor?: string;
  badgeColor?: string;
  size?: number;
}

export function NotificationBell({
  iconColor = '#000',
  backgroundColor = '#f5f5f5',
  badgeColor = '#E53935',
  size = 20,
}: NotificationBellProps) {
  const { user } = useAuth();
  const router = useRouter();

  // Fetch unread count
  const { data: unreadCount = 0 } = useQuery({
    queryKey: ['unread-count', user?.id],
    queryFn: () => notificationService.getUnreadCount(user!.id),
    enabled: !!user?.id,
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  const handlePress = () => {
    router.push('/notifications' as any);
  };

  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor }]}
      onPress={handlePress}
    >
      <Bell size={size} color={iconColor} />
      {unreadCount > 0 && (
        <View style={[styles.badge, { backgroundColor: badgeColor }]}>
          <Text style={styles.badgeText}>
            {unreadCount > 99 ? '99+' : unreadCount}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: 8,
    right: 8,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
  },
});

// components/EnhancedProfileHeader.tsx
import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    interpolate,
    Extrapolation,
} from 'react-native-reanimated';
import {
    Settings,
    Share2,
    MapPin,
    Calendar,
    Link as LinkIcon,
    Verified,
    Crown,
    Edit2,
} from 'lucide-react-native';
import { useTheme } from '@/context/ThemeContext';
import { format } from 'date-fns';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const HEADER_HEIGHT = 200;
const AVATAR_SIZE = 100;

interface ProfileStats {
    quests: number;
    followers: number;
    following: number;
    completedQuests: number;
}

interface Profile {
    id: string;
    full_name: string;
    username?: string;
    avatar_url?: string;
    cover_url?: string;
    bio?: string;
    location?: string;
    website?: string;
    created_at: string;
    is_verified?: boolean;
    is_premium?: boolean;
    stats: ProfileStats;
}

interface EnhancedProfileHeaderProps {
    profile: Profile;
    isOwnProfile?: boolean;
    isFollowing?: boolean;
    onFollow?: () => void;
    onEdit?: () => void;
    onSettings?: () => void;
    onShare?: () => void;
    scrollY?: Animated.SharedValue<number>;
}

export default function EnhancedProfileHeader({
    profile,
    isOwnProfile = false,
    isFollowing = false,
    onFollow,
    onEdit,
    onSettings,
    onShare,
    scrollY,
}: EnhancedProfileHeaderProps) {
    const theme = useTheme();
    const followScale = useSharedValue(1);

    const handleFollow = () => {
        followScale.value = withSpring(1.1, { damping: 10 }, () => {
            followScale.value = withSpring(1, { damping: 15 });
        });
        onFollow?.();
    };

    const followAnimatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: followScale.value }],
    }));

    const formatNumber = (num: number) => {
        if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
        if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
        return num.toString();
    };

    return (
        <View style={styles.container}>
            {/* Cover Image */}
            <View style={styles.coverContainer}>
                {profile.cover_url ? (
                    <Image source={{ uri: profile.cover_url }} style={styles.coverImage} />
                ) : (
                    <LinearGradient
                        colors={['#1a1a2e', '#16213e', '#0f3460']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.coverGradient}
                    />
                )}
                <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.7)']}
                    style={styles.coverOverlay}
                />

                {/* Top Actions */}
                <View style={styles.topActions}>
                    {isOwnProfile ? (
                        <>
                            <TouchableOpacity
                                style={[styles.actionButton, { backgroundColor: 'rgba(0,0,0,0.4)' }]}
                                onPress={onSettings}
                            >
                                <Settings size={20} color="#fff" />
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.actionButton, { backgroundColor: 'rgba(0,0,0,0.4)' }]}
                                onPress={onShare}
                            >
                                <Share2 size={20} color="#fff" />
                            </TouchableOpacity>
                        </>
                    ) : (
                        <TouchableOpacity
                            style={[styles.actionButton, { backgroundColor: 'rgba(0,0,0,0.4)' }]}
                            onPress={onShare}
                        >
                            <Share2 size={20} color="#fff" />
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            {/* Profile Info */}
            <View style={[styles.profileInfo, { backgroundColor: theme.colors.background.primary }]}>
                {/* Avatar */}
                <View style={styles.avatarSection}>
                    <View style={styles.avatarContainer}>
                        {profile.is_premium ? (
                            <LinearGradient
                                colors={['#C0C0C0', '#808080', '#C0C0C0']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={styles.avatarRing}
                            >
                                <View style={[styles.avatarInner, { backgroundColor: theme.colors.background.primary }]}>
                                    <Image
                                        source={{
                                            uri: profile.avatar_url ||
                                                'https://images.pexels.com/photos/771742/pexels-photo-771742.jpeg',
                                        }}
                                        style={styles.avatar}
                                    />
                                </View>
                            </LinearGradient>
                        ) : (
                            <Image
                                source={{
                                    uri: profile.avatar_url ||
                                        'https://images.pexels.com/photos/771742/pexels-photo-771742.jpeg',
                                }}
                                style={[styles.avatar, styles.avatarNoBorder]}
                            />
                        )}
                        {profile.is_premium && (
                            <View style={[styles.premiumBadge, { backgroundColor: theme.colors.silver.primary }]}>
                                <Crown size={12} color="#000" />
                            </View>
                        )}
                    </View>

                    {/* Action Buttons */}
                    <View style={styles.profileActions}>
                        {isOwnProfile ? (
                            <TouchableOpacity
                                style={[styles.editButton, { borderColor: theme.colors.border.primary }]}
                                onPress={onEdit}
                            >
                                <Edit2 size={16} color={theme.colors.text.primary} />
                                <Text
                                    style={[
                                        styles.editButtonText,
                                        { fontFamily: theme.fontFamily.medium, color: theme.colors.text.primary },
                                    ]}
                                >
                                    Edit Profile
                                </Text>
                            </TouchableOpacity>
                        ) : (
                            <Animated.View style={followAnimatedStyle}>
                                <TouchableOpacity
                                    style={[
                                        styles.followButton,
                                        isFollowing
                                            ? { borderColor: theme.colors.border.primary, backgroundColor: 'transparent' }
                                            : { backgroundColor: theme.colors.silver.primary },
                                    ]}
                                    onPress={handleFollow}
                                >
                                    <Text
                                        style={[
                                            styles.followButtonText,
                                            {
                                                fontFamily: theme.fontFamily.bold,
                                                color: isFollowing ? theme.colors.text.primary : '#000',
                                            },
                                        ]}
                                    >
                                        {isFollowing ? 'Following' : 'Follow'}
                                    </Text>
                                </TouchableOpacity>
                            </Animated.View>
                        )}
                    </View>
                </View>

                {/* Name & Username */}
                <View style={styles.nameSection}>
                    <View style={styles.nameRow}>
                        <Text
                            style={[
                                styles.name,
                                { fontFamily: theme.fontFamily.titleBold, color: theme.colors.text.primary },
                            ]}
                        >
                            {profile.full_name}
                        </Text>
                        {profile.is_verified && (
                            <Verified size={18} color={theme.colors.accent.info} style={styles.verifiedIcon} />
                        )}
                    </View>
                    {profile.username && (
                        <Text
                            style={[
                                styles.username,
                                { fontFamily: theme.fontFamily.regular, color: theme.colors.text.tertiary },
                            ]}
                        >
                            @{profile.username}
                        </Text>
                    )}
                </View>

                {/* Bio */}
                {profile.bio && (
                    <Text
                        style={[
                            styles.bio,
                            { fontFamily: theme.fontFamily.regular, color: theme.colors.text.secondary },
                        ]}
                    >
                        {profile.bio}
                    </Text>
                )}

                {/* Meta Info */}
                <View style={styles.metaSection}>
                    {profile.location && (
                        <View style={styles.metaItem}>
                            <MapPin size={14} color={theme.colors.text.tertiary} />
                            <Text
                                style={[
                                    styles.metaText,
                                    { fontFamily: theme.fontFamily.regular, color: theme.colors.text.tertiary },
                                ]}
                            >
                                {profile.location}
                            </Text>
                        </View>
                    )}
                    {profile.website && (
                        <TouchableOpacity style={styles.metaItem}>
                            <LinkIcon size={14} color={theme.colors.accent.info} />
                            <Text
                                style={[
                                    styles.metaText,
                                    { fontFamily: theme.fontFamily.regular, color: theme.colors.accent.info },
                                ]}
                            >
                                {profile.website.replace(/^https?:\/\//, '')}
                            </Text>
                        </TouchableOpacity>
                    )}
                    <View style={styles.metaItem}>
                        <Calendar size={14} color={theme.colors.text.tertiary} />
                        <Text
                            style={[
                                styles.metaText,
                                { fontFamily: theme.fontFamily.regular, color: theme.colors.text.tertiary },
                            ]}
                        >
                            Joined {format(new Date(profile.created_at), 'MMM yyyy')}
                        </Text>
                    </View>
                </View>

                {/* Stats */}
                <View style={[styles.statsContainer, { borderTopColor: theme.colors.border.primary }]}>
                    <TouchableOpacity style={styles.statItem}>
                        <Text
                            style={[
                                styles.statValue,
                                { fontFamily: theme.fontFamily.bold, color: theme.colors.text.primary },
                            ]}
                        >
                            {formatNumber(profile.stats.quests)}
                        </Text>
                        <Text
                            style={[
                                styles.statLabel,
                                { fontFamily: theme.fontFamily.regular, color: theme.colors.text.tertiary },
                            ]}
                        >
                            Quests
                        </Text>
                    </TouchableOpacity>

                    <View style={[styles.statDivider, { backgroundColor: theme.colors.border.primary }]} />

                    <TouchableOpacity style={styles.statItem}>
                        <Text
                            style={[
                                styles.statValue,
                                { fontFamily: theme.fontFamily.bold, color: theme.colors.text.primary },
                            ]}
                        >
                            {formatNumber(profile.stats.followers)}
                        </Text>
                        <Text
                            style={[
                                styles.statLabel,
                                { fontFamily: theme.fontFamily.regular, color: theme.colors.text.tertiary },
                            ]}
                        >
                            Followers
                        </Text>
                    </TouchableOpacity>

                    <View style={[styles.statDivider, { backgroundColor: theme.colors.border.primary }]} />

                    <TouchableOpacity style={styles.statItem}>
                        <Text
                            style={[
                                styles.statValue,
                                { fontFamily: theme.fontFamily.bold, color: theme.colors.text.primary },
                            ]}
                        >
                            {formatNumber(profile.stats.following)}
                        </Text>
                        <Text
                            style={[
                                styles.statLabel,
                                { fontFamily: theme.fontFamily.regular, color: theme.colors.text.tertiary },
                            ]}
                        >
                            Following
                        </Text>
                    </TouchableOpacity>

                    <View style={[styles.statDivider, { backgroundColor: theme.colors.border.primary }]} />

                    <TouchableOpacity style={styles.statItem}>
                        <Text
                            style={[
                                styles.statValue,
                                { fontFamily: theme.fontFamily.bold, color: theme.colors.accent.success },
                            ]}
                        >
                            {formatNumber(profile.stats.completedQuests)}
                        </Text>
                        <Text
                            style={[
                                styles.statLabel,
                                { fontFamily: theme.fontFamily.regular, color: theme.colors.text.tertiary },
                            ]}
                        >
                            Completed
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}


const styles = StyleSheet.create({
    container: {
        marginBottom: 16,
    },
    coverContainer: {
        height: HEADER_HEIGHT,
        position: 'relative',
    },
    coverImage: {
        width: '100%',
        height: '100%',
    },
    coverGradient: {
        width: '100%',
        height: '100%',
    },
    coverOverlay: {
        ...StyleSheet.absoluteFillObject,
    },
    topActions: {
        position: 'absolute',
        top: 50,
        right: 16,
        flexDirection: 'row',
        gap: 8,
    },
    actionButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    profileInfo: {
        marginTop: -50,
        paddingHorizontal: 16,
        paddingBottom: 16,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
    },
    avatarSection: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        marginTop: -40,
    },
    avatarContainer: {
        position: 'relative',
    },
    avatarRing: {
        width: AVATAR_SIZE + 6,
        height: AVATAR_SIZE + 6,
        borderRadius: (AVATAR_SIZE + 6) / 2,
        padding: 3,
    },
    avatarInner: {
        flex: 1,
        borderRadius: AVATAR_SIZE / 2,
        padding: 3,
    },
    avatar: {
        width: '100%',
        height: '100%',
        borderRadius: AVATAR_SIZE / 2 - 3,
    },
    avatarNoBorder: {
        width: AVATAR_SIZE,
        height: AVATAR_SIZE,
        borderRadius: AVATAR_SIZE / 2,
        borderWidth: 4,
        borderColor: '#0C0C0C',
    },
    premiumBadge: {
        position: 'absolute',
        bottom: 4,
        right: 4,
        width: 24,
        height: 24,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#0C0C0C',
    },
    profileActions: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 8,
    },
    editButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
        borderWidth: 1,
    },
    editButtonText: {
        fontSize: 14,
    },
    followButton: {
        paddingHorizontal: 24,
        paddingVertical: 10,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'transparent',
    },
    followButtonText: {
        fontSize: 14,
    },
    nameSection: {
        marginTop: 12,
    },
    nameRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    name: {
        fontSize: 22,
    },
    verifiedIcon: {
        marginLeft: 6,
    },
    username: {
        fontSize: 14,
        marginTop: 2,
    },
    bio: {
        fontSize: 14,
        lineHeight: 20,
        marginTop: 12,
    },
    metaSection: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 16,
        marginTop: 12,
    },
    metaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    metaText: {
        fontSize: 13,
    },
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        marginTop: 16,
        paddingTop: 16,
        borderTopWidth: StyleSheet.hairlineWidth,
    },
    statItem: {
        alignItems: 'center',
        flex: 1,
    },
    statValue: {
        fontSize: 18,
    },
    statLabel: {
        fontSize: 12,
        marginTop: 2,
    },
    statDivider: {
        width: 1,
        height: 30,
    },
});

# Quest System Documentation

## Overview

The Quest system is a core feature of ARC App that enables users to create, discover, and participate in interactive adventures. Quests provide structured experiences that combine real-world activities with digital engagement.

## Quest Types

### Public Quests
- Visible to all users
- Can be bookmarked and followed by any user
- Progress is publicly visible

### Subscriber-Only Quests
- Created by Arc+ users
- Only visible to subscribers of the creator
- Exclusive content and experiences

### Featured Quests
- Highlighted by the ARC App team
- Promoted in the discovery feed
- Often created by verified creators

### Legendary Quests
- Premium, high-end adventure packages curated by the ARC App team
- Examples include helicopter skiing in Switzerland, remote cabin experiences, or guided adventure trips
- Typically higher price points (e.g., $15,000+) for exclusive, once-in-a-lifetime experiences
- Users can express interest directly through the app, which is logged for the ARC team
- Custom-built packages for users who want exceptional experiences but don't know how to arrange them
- Serve as aspirational content that inspires the community

## Quest Creation

### Basic Quest Creation (Free Users)
- Limited to one active quest
- Basic quest building tools
- Standard quest templates

### Advanced Quest Creation (Arc+ Users)
- Unlimited quests
- Access to AI Quest Generator
- Advanced customization options
- Ability to create subscriber-exclusive quests

## Quest Components

### Objectives
- Specific tasks to complete
- Can include location-based activities
- May require photo/video verification
- Can be sequenced or non-linear

### Lore
- Story elements that provide context
- Can include text, images, and links
- Unlocked as users progress through the quest

### Rewards
- Digital badges for completion
- XP and level progression
- Possible physical rewards (creator-dependent)

## Lore Logs

Lore Logs are user-generated content that document quest experiences:

### Public Lore Logs
- Visible to all users
- Can be liked by all users
- Can be commented on by Arc+ users

### Subscriber-Only Lore Logs
- Only visible to subscribers
- Creates exclusive community experiences
- Can be commented on by other subscribers

## Quest Discovery

Users can discover quests through:

- Featured quests in the main feed
- Geographic proximity search
- Interest-based recommendations
- Creator profiles
- Search functionality

## Technical Implementation

### Quest Data Structure

```typescript
interface Quest {
  id: string;
  title: string;
  description: string;
  creator: UserReference;
  isPublic: boolean;
  requiresSubscription: boolean;
  objectives: QuestObjective[];
  location?: GeoPoint;
  rewards: QuestReward[];
  participants: number;
  completions: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

### User Progress Tracking

```typescript
interface UserQuestProgress {
  userId: string;
  questId: string;
  startedAt: Timestamp;
  lastActivity: Timestamp;
  completedObjectives: string[]; // IDs of completed objectives
  isCompleted: boolean;
  completedAt?: Timestamp;
  loreLogsCreated: number;
}
```

## Best Practices for Quest Creation

1. **Clear Objectives**: Write clear, actionable objectives
2. **Engaging Story**: Create an immersive narrative
3. **Appropriate Difficulty**: Balance challenge with accessibility
4. **Regular Updates**: Keep quests fresh with updates
5. **Community Engagement**: Respond to participants

## Analytics

Quest creators have access to analytics including:

- Number of participants
- Completion rate
- Average time to completion
- Most abandoned objectives
- Demographics of participants

## Limitations

### Free Users
- Can create only one active quest
- Cannot use AI quest generator
- Cannot create subscriber-only quests

### Arc+ Users
- No limitations on quest creation
- Full access to all quest creation tools

## Future Enhancements

Planned enhancements to the quest system include:

- Collaborative quest creation
- Quest chains and interconnected narratives
- Enhanced AR integration
- Geofenced quest elements
- Time-limited special events

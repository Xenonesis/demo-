# Lore Trail Map Technical Specification

## Overview
The Lore Trail Map visualizes a user's completed quests over time, transforming their adventures into an interactive timeline-based journey. This feature creates a visual narrative of the user's quest history, allowing them to revisit and share their journey.

## UI Components & Features

### Map View (Top 2/3 of screen)
- **Pathlines**: Connected lines between quest locations showing the chronological path of completion
- **Quest Pins**: 
  - Pulsing location markers with variable sizes (larger pins for Legendary quests)
  - Visual distinction between quest types (Legendary, Personal, Rerun)
- **Quest Preview**: Displays on pin tap with image, title, and completion date
- **"Play Journey" Button**: Animates the journey chronologically from oldest to newest quest
- **Map Controls**: Zoom, pan, reset view

### Timeline Scroll (Bottom 1/3 of screen)
- **Horizontal Timeline**: Scrollable timeline synchronized with the map view
- **Quest Indicators**:
  - Date stamp (e.g., Apr 2024)
  - Mini avatar or icon representing the quest
  - Quest type indicator: ✨ Legendary, 🎒 Personal, 🔁 Rerun
- **Interactive Navigation**: Tap on timeline elements to jump to that moment on the map

### Optional Enhancement Features
- **Playback Controls**: Speed options (1x, 2x) and manual drag
- **Lore Log Highlights**: Popup snippets from key lore log entries during playback
- **Badge Integration**: Show badges earned along the journey
- **Sharing Options**: Generate shareable images/videos of the journey

## Database Schema

### Proposed Tables

#### `lore_trail_entries`
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| user_id | UUID | Foreign key to users table |
| quest_id | UUID | Foreign key to quests table |
| location_name | STRING | Name of the location |
| latitude | FLOAT | Geographic coordinate |
| longitude | FLOAT | Geographic coordinate |
| completed_at | TIMESTAMP | When the quest was completed |
| importance | INT | For highlighting significant quests (1-5) |

#### `lore_trail_highlights`
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| trail_entry_id | UUID | Foreign key to lore_trail_entries |
| lore_log_id | UUID | Foreign key to lore_logs table |
| highlight_text | TEXT | Snippet text to display |
| display_order | INT | Order in the journey narrative |

## Technical Implementation

### Map Technologies
- **Web**: Leaflet or Mapbox
- **Mobile**: expo-maps with MapView component
- **Considerations**:
  - Support for custom markers and animations
  - Offline map caching for performance
  - Responsive design for different screen sizes

### Timeline Implementation
- Horizontally scrollable component synchronized with map position
- Custom animations for timeline progression
- Visual indicators for quest types and importance

### Animation System
- Sequential animation of pathlines and quest pins
- Camera transitions between locations
- Timeline progress indicator
- Transition effects for lore log highlights

### Data Requirements
- User quest completion history with location data
- Location metadata (coordinates, place names)
- Quest details (type, title, image)
- Timeline information (dates, order)
- Associated lore logs for highlight snippets

## Accessibility Considerations
- Alternative text descriptions for map elements
- Non-visual journey playback option (descriptive text)
- Keyboard/screen reader navigation support
- Color contrast compliance

## Implementation Phases

### Phase 1: Core Functionality
- Basic map view with quest locations and simple paths
- Timeline scroll with quest indicators
- Tap to navigate between quest locations

### Phase 2: Enhanced Interactions
- Animated journey playback
- Quest preview on tap
- Synchronized timeline scrolling

### Phase 3: Advanced Features
- Lore log highlights integration
- Badge earning moments
- Journey sharing capabilities
- Playback controls and customization

## Technical Challenges
- Efficient handling of map rendering for users with many quests
- Smooth animations across different devices
- Synchronizing map view with timeline scroll
- Managing offline capabilities

## Design References
- See attached screenshot for visual concept of the map interface
- Timeline UI should match the app's existing design language
- Animations should feel smooth but not overwhelming

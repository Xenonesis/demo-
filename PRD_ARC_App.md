# Product Requirements Document (PRD): ARC App

## 1. Executive Summary

### Product Overview
ARC is a mobile-first social platform that transforms everyday life into interactive quests and adventures. The app gamifies personal growth and exploration, empowering users to create meaningful experiences, share their journeys, and monetize their expertise.

### Technology Stack
- **Frontend**: React Native 0.81.5 with Expo SDK 54, TypeScript, Expo Router
- **Backend**: Supabase (PostgreSQL + Auth + Storage + Real-time)
- **Payments**: Stripe integration for subscriptions, tipping, and digital products
- **AI**: OpenAI API for quest generation
- **Maps**: Location services for quest tracking and discovery
- **Platform**: Native iOS/Android with PWA web capabilities

### Vision Statement
To reshape how people live, share, and earn from their life's journey, empowering anyone to turn their life into a legacy through intentional experiences.

### Mission Statement
To empower anyone to turn their life into a legacy by tracking personal "side quests," creating immersive content from real-life activities, building followings, earning from their journey, and discovering meaningful quests from others.

## 2. Business Objectives & Key Results (OKRs)

### Primary Business Objectives
- **Grow active creator ecosystem**: Drive conversion from free viewers to paid Arc+ creators
- **Increase weekly active returning users**: Focus on engagement and retention metrics
- **Monetize creator-led content**: Build sustainable revenue through Arc+ subscriptions and platform fees

### Key Results (Quarterly Targets)
- 50% growth in weekly active users (WAU)
- 30% conversion rate from free users to Arc+ subscribers
- 40% creator retention rate (90-day period)
- $50K monthly recurring revenue (MRR) from all monetization channels
- 25% week-over-week growth in creator-published content

### Success Metrics
- **North Star Metric**: Weekly Active Returning Users who publish or engage with quests
- **Leading Indicators**: Quest creation rate, lore log frequency, tip volume
- **Supporting Metrics**: Subscriber growth rate, creator earnings, time to first quest creation

## 3. Target Audience & User Personas

### Primary User Segments

#### 1. **The Adventurer** (30-45 years old, 40% of users)
**Characteristics:**
- Seeks meaningful life experiences
- Budget-constrained explorers
- Active on Instagram/Social Media
- Values personal growth and authenticity
**Needs:** Affordable adventure guidance, community validation, personal achievement tracking
**Pain Points:** Lack of accountability, isolation in adventure pursuits, difficulty quantifying experiences

#### 2. **The Creator** (25-50 years old, 35% of users)
**Characteristics:**
- Expert in niche activities (fitness, travel, outdoors)
- Aspiring full-time adventurers/creators
- Tech-savvy, social media experienced
- Entrepreneurial mindset
**Needs:** Monetization tools, audience building, content differentiation
**Pain Points:** Platform fees, visibility challenges, content creation friction

#### 3. **The Explorer** (18-65 years old, 25% of users)
**Characteristics:**
- Follows adventure creators for inspiration
- Discovers quests geographically
- Intermittent content consumers
**Needs:** Inspiration, accessible adventures, social connection
**Pain Points:** Content overload, aging recommendation algorithms

### User Journey Stages
1. **Discovery**: Social media ads, app store presence, referral
2. **Onboarding**: Interest profiling (chaos, fitness, travel, wellness, etc.) + budget/distance/time preferences
3. **Engagement**: Quest discovery → participation → content creation → monetization
4. **Retention**: Social validation → habit formation → premium features
5. **Advocacy**: Creator success stories → platform referrals

## 4. Core Product Features

### 4.1 Quest System
**Core Functionality:**
- Create unlimited quests (Arc+ only) or 1 quest (free users)
- AI-powered quest generation (Arc+ feature)
- Location-based objectives and checkpoints
- Public, subscriber-only, and featured quests
- Quest templates and cloning

**Key User Flows:**
1. Quest Discovery: Filter by interests, location, budget, duration
2. Quest Participation: Bookmark → start → complete objectives → log experiences
3. Quest Creation: AI generate → customize → publish → promote

### 4.2 Lore Logs System
**Core Functionality:**
- Multimedia content creation (text, photos, videos, audio)
- Public visibility with social features (likes, comments)
- Subscriber-exclusive content for creators
- Automated check-in and progress tracking
- Achievement badges and completion certificates

**Social Features:**
- Public comments (Arc+ users only)
- Direct messaging with creators (Arc+ feature)
- Content bookmarking and sharing
- Lore trail mapping (visual journey visualization)

### 4.3 Creator Monetization Platform
**Monetization Channels:**

1. **Arc+ Subscription** ($4.99-$9.99/month)
   - AI quest generator access
   - Unlimited quest creation
   - Creator feature unlocks
   - Enhanced analytics

2. **Tipping** (0% platform fee)
   - One-time payments via Stripe
   - Custom tip amounts with optional messages
   - 100% creator payout (minus Stripe fees)

3. **Paid Subscriptions** ($ variable pricing)
   - Recurring monthly support
   - Exclusive content access
   - Community features
   - 10% platform fee

4. **Digital Products** (Guide templates, zines, etc.)
   - Upload/download marketplace
   - Variable pricing
   - 10% platform fee + Stripe processing

5. **Legendary Quests** ($15K+ premium experiences)
   - Curated high-end adventures
   - Agency model with 30-60% margins
   - Partner-sourced experiences

### 4.4 Social & Community Features
- Public user profiles as "adventure archives"
- Creator storefronts showcasing quests and products
- Subscriber-only communities
- Direct messaging system
- Profile analytics and insights

## 5. Technical Requirements

### 5.1 Technology Stack
**Frontend:**
- React Native 0.81.5 with Expo SDK 54
- TypeScript for type safety
- Expo Router for navigation
- StyleSheet API for styling
- React Query for state management

**Backend:**
- Supabase for database, auth, storage, and real-time features
- PostgreSQL database
- Row Level Security (RLS) for data access control

**Integrations:**
- Stripe for payments (tipping, subscriptions, products)
- OpenAI for AI quest generation
- MapBox/Google Maps for location services
- Expo Camera for photo/video capture
- Local authentication (biometric/Face ID)

### 5.2 Platform Requirements
- **iOS & Android**: Native mobile apps with responsive design
- **Web**: Progressive Web App (PWA) capabilities via React Native Web
- **Offline Support**: Core quest tracking and content creation offline

### 5.3 Performance Requirements
- **Load Times**: <2 seconds for feed loading
- **App Size**: <100MB initial download
- **Battery Usage**: Minimal impact from location tracking
- **Offline Sync**: Seamless data synchronization

### 5.4 Security & Privacy
- End-to-end encryption for direct messages
- GDPR compliance for European users
- Secure payment handling via Stripe
- Location data consent and controls
- Content moderation guidelines and reporting

## 6. User Experience Design

### 6.1 Information Architecture
```
/ - Landing/Home Feed (Discover Quests)
/quests - Quest Browser/Filter
/quests/create - Quest Creation
/quests/[id] - Quest Detail Page
/quests/[id]/trail - Lore Trail Map
/profile/[id] - User Profile
/creator/settings - Creator Monetization Setup
/messages/[id] - Direct Messages
/onboarding - New User Flow
```

### 6.2 Key User Flows

#### New User Onboarding (5 screens, 2 minutes)
1. **Identity**: Self-concept questions
2. **Interests**: Select 3-5 from 11 categories (Chaos, Fitness, Travel, etc.)
3. **Budget**: Broke/Cheap/Mid/Baller scale
4. **Distance**: Local/Regional/Global preferences
5. **Timeframe**: Week/Month/Year commitment levels
6. **Preview**: AI-generated personalized quest suggestions

#### Quest Participation Flow
1. **Discover** → Filter/browse quests
2. **Start** → Accept quest and enable notifications
3. **Track** → View progress, log activities
4. **Complete** → Achievement unlocked, share to profile
5. **Reflect** → Create lore logs with media

#### Creator Monetization Setup
1. **Subscribe to Arc+** → Access creator tools
2. **Enable Features** → Toggle tipping, messaging, subscriptions
3. **Set Prices** → Configure subscription tiers
4. **Create Content** → Build exclusive quests/products
5. **Launch** → Go live with storefront

### 6.3 Mobile-First Design Principles
- Thumb-friendly navigation (bottom tabs)
- Swipe gestures for content interaction
- Pull-to-refresh across all feeds
- Dark mode support with system integration
- Accessible design (screen readers, high contrast)
- Offline-first approach for reliability

## 7. Business Requirements

### 7.1 Revenue Model
**Primary Revenue Streams:**
1. **Arc+ Subscriptions**: $4.99-9.99/month ($60-108/year)
   - Target: 10% of user base (initial), scale to 25%
   - Projected MRR: $50K (1,000 subscribers) → $250K (5,000 subscribers)

2. **Platform Fees**: 10% on creator earnings
   - Digital products: 10% of sale price
   - Premium subscriptions: 10% of monthly revenue
   - Projected: $25K/month at 2% of user base monetizing

3. **Agency Margin** (Legendary Quests): 30-60% margins
   - High-value experiences ($1K-15K packages)
   - Projected: $50K+/month at scale

**Total Projected Revenue:**
- Year 1: $180K combined revenue
- Year 2: $750K+ scaled revenue
- Break-even: 18 months with aggressive growth

### 7.2 Cost Structure
**Fixed Costs:**
- Development team (3-5 engineers): $30K-50K/month
- Infrastructure (Supabase, Stripe): $1K-3K/month
- Legal/Compliance: $2K/month

**Variable Costs:**
- Marketing (App Store, Social): $10K-20K/month
- Platform fees (Stripe, Supabase): 3-5% of revenue
- Customer support: $2K/month

**Unit Economics:**
- Customer Acquisition Cost (CAC): $25-50
- Lifetime Value (LTV): $360 (Arc+) + variable (creator earnings)
- LTV:CAC Ratio: 7:1+ (healthy)

### 7.3 Go-to-Market Strategy

#### Phase 1: Minimum Viable Product (Months 1-6)
**Target Audience:** Adventure enthusiasts, digital nomads, outdoor athletes
**Marketing Channels:**
- App Store Optimization (ASO)
- Instagram/YouTube creator partnerships
- Adventure travel communities
- Initial creator influencers ($5K budget)

#### Phase 2: Growth (Months 7-12)
**Marketing Channels:** Paid social ads, content partnerships
**Creator Program:** Sponsored creators, affiliate commissions
**Community Building:** Discord server, creator meetups

#### Phase 3: Scale (Month 12+)
**Expansion:** Cross-promotion with travel/lifestyle apps
**Enterprise:** Enterprise quest creation for corporates
**International:** Localized content and payment systems

## 8. Risk Assessment & Mitigation

### 8.1 Technical Risks
**Risk:** Location tracking battery drain
**Mitigation:** Optimized GPS usage, user controls, educational onboarding

**Risk:** Content moderation at scale
**Mitigation:** AI-assisted moderation, community reporting, clear guidelines

**Risk:** Supabase scaling limitations
**Mitigation:** Database optimization, horizontal scaling plan, backup providers

### 8.2 Market Risks
**Risk:** Competition from established platforms (Instagram, TikTok)
**Mitigation:** Focus on gamification, monetization tools, niche community

**Risk:** Creator adoption rate below projections
**Mitigation:** Lower Arc+ price point, creator success showcases, onboarding support

**Risk:** Payment processing complications
**Mitigation:** Multiple payment providers, clear terms, responsive support

### 8.3 Business Risks
**Risk:** Regulatory changes in creator monetization
**Mitigation:** Legal consultation, transparent fee structure, flexible pricing

**Risk:** Mobile app discoverability
**Mitigation:** High App Store ratings, content marketing, referral program

## 9. Development Roadmap

### Phase 1: Core Product (MVP - 3 months)
- [ ] Quest creation/discovery system
- [ ] User authentication and profiles
- [ ] Basic lore logs with photo sharing
- [ ] Arc+ subscription implementation
- [ ] Creator tipping and messaging

### Phase 2: Enhance Engagement (4-6 months)
- [ ] AI quest generation
- [ ] Lore trail mapping
- [ ] Digital product marketplace
- [ ] Creator analytics dashboard
- [ ] Subscriber-only content features

### Phase 3: Scale & Monetize (7-9 months)
- [ ] Legendary quest creation system
- [ ] Advanced creator tools
- [ ] Enterprise quest features
- [ ] International expansion prep

### Phase 4: Optimize & Expand (10+ months)
- [ ] Performance optimization
- [ ] Advanced AI features
- [ ] Third-party integrations
- [ ] Mobile web experience

## 10. Success Criteria & Launch Requirements

### Launch Readiness Checklist
- [ ] Core quest creation/discovery flows tested
- [ ] Payment integration fully functional
- [ ] App Store submission guidelines met
- [ ] Privacy policy and terms of service approved
- [ ] Creator onboarding and support documentation complete
- [ ] Monitoring and analytics systems operational

### Success Metrics (90 days post-launch)
- 5,000 downloads with 4.5+ average rating
- 40% Day 1 retention rate
- 200+ quests published by creators
- 15% Arc+ conversion rate
- $10K+ processed through platform

### Long-term Success Indicators
- Creator ecosystem sustainability
- User engagement growth trajectory
- Revenue model validation
- Platform referral and sharing rate

---

*Document Version: 1.0*
*Date: December 2025*
*Author: ARC Product Team*

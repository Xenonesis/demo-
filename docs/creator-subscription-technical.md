# Creator Subscription System - Technical Documentation

## System Architecture

The creator subscription system consists of these key components:

1. **Database Tables**
   - `creator_subscriptions` - Tracks user subscriptions to specific creators
   - `profiles` - Contains subscription settings (`subscription_price`, `subscriptions_enabled`)
   - `lore_logs` - Contains `subscribers_only` flag for exclusive content
   - `stripe_customers` - Maps Supabase user IDs to Stripe customer IDs

2. **Service Layer**
   - `creatorSubscriptionService.ts` - Handles all subscription operations
   - React Query hooks for data fetching and caching

3. **UI Components**
   - `SubscriberOnlyContent` - Conditional rendering based on subscription status
   - `CreatorSubscriptionSettings` - Settings panel for creators 
   - `SubscribeButton` - Initiates subscription process
   - `SubscriberOnlyToggle` - Marks content as subscriber-only

4. **Edge Functions**
   - `create-creator-subscription` - Creates Stripe checkout sessions
   - `creator-subscription-webhook` - Processes Stripe webhook events

## Deployment Requirements

### 1. Supabase Database Setup

The required database tables should already be set up based on the SQL commands you executed earlier:
- `creator_subscriptions` table
- Added columns to `profiles` and `lore_logs` tables

### 2. Edge Function Deployment

You need to deploy two Edge Functions to Supabase:

1. **create-creator-subscription**
   - Path: `supabase/functions/create-creator-subscription/index.ts`
   - Purpose: Creates Stripe checkout session for creator subscription

2. **creator-subscription-webhook**
   - Path: `supabase/functions/creator-subscription-webhook/index.ts`
   - Purpose: Processes Stripe webhook events for subscription lifecycle

### 3. Environment Variables

Configure these environment variables in the Supabase Dashboard:

```
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
APP_URL=your_app_url (e.g., https://your-app.domain.com or http://localhost:19006 for development)
```

## Deployment Steps

### 1. Install Supabase CLI

If you don't have it already:

```bash
npm install -g supabase
```

### 2. Login to Supabase CLI

```bash
supabase login
```

### 3. Deploy the Edge Functions

From your project root:

```bash
supabase functions deploy create-creator-subscription --project-ref your-project-ref
supabase functions deploy creator-subscription-webhook --project-ref your-project-ref
```

Replace `your-project-ref` with your Supabase project reference ID.

### 4. Configure Environment Variables

In the Supabase Dashboard:
1. Go to Project Settings > API
2. Find your project reference ID
3. Go to Functions > Edge Functions
4. Add the environment variables listed above for each function

### 5. Set Up Stripe Webhook

1. In your Stripe Dashboard, go to Developers > Webhooks
2. Add a new endpoint with this URL:
   ```
   https://[your-supabase-project-ref].supabase.co/functions/v1/creator-subscription-webhook
   ```
3. Add these events to listen for:
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
4. Copy the signing secret and add it as `STRIPE_WEBHOOK_SECRET` in your Supabase environment variables

## Data Flow

### Subscription Creation Flow

1. User clicks "Subscribe" button on creator's profile
2. `SubscribeButton` component calls `creatorSubscriptionService.subscribeToCreator()`
3. Service invokes `create-creator-subscription` Edge Function
4. Edge Function:
   - Verifies user authentication
   - Creates or retrieves Stripe customer
   - Creates a price for the creator's subscription
   - Creates a Stripe checkout session
   - Returns checkout URL
5. User is redirected to Stripe checkout in browser
6. After successful payment, Stripe sends webhook event
7. `creator-subscription-webhook` processes event and creates record in `creator_subscriptions`
8. React Query invalidates relevant queries, UI updates to show subscription active

### Access Control Flow

1. When rendering content marked as `subscribers_only`:
   - `SubscriberOnlyContent` component calls `useCreatorSubscription` hook
   - Hook checks if user is subscribed to creator
2. Content is conditionally rendered based on subscription status

## Error Handling

- Service layer includes error handling for API calls
- Edge Functions validate input and handle errors
- UI components handle loading and error states
- Webhook verification prevents tampering with webhook events
- Database validation ensures consistent data

## Security Considerations

1. User authentication is verified for all sensitive operations
2. Stripe webhook signatures are validated
3. Subscription status is checked server-side before allowing access
4. User IDs are validated to prevent subscription manipulation
5. Service role key is only used in Edge Functions, not exposed to client

## Testing

To test the entire flow:

1. Set up Stripe in test mode
2. Create test users with different roles
3. Test enabling/disabling subscriptions as a creator
4. Test subscribing/unsubscribing as a user
5. Test accessing subscriber-only content as subscriber/non-subscriber
6. Test webhook events using Stripe's webhook testing tool

## Limitations and Future Improvements

1. **Current Limitations**
   - No subscription management UI for users
   - Creator analytics for subscriptions not implemented
   - No notification system for subscription events
   - No trial period support

2. **Future Improvements**
   - Add subscription analytics for creators
   - Implement notification system for subscription events
   - Add support for different subscription tiers
   - Add support for trial periods

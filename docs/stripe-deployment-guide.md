# Stripe Integration Deployment Guide

This guide outlines the steps required to deploy and configure the Stripe integration for Arc+ subscriptions.

## Prerequisites

1. A Stripe account with API access
2. A Supabase project with Edge Functions enabled
3. The Supabase CLI installed locally for Edge Function deployment

## Environment Variables

### Frontend Variables (Expo App)
Add these to your `.env` file:

```
EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key
EXPO_PUBLIC_STRIPE_MERCHANT_ID=merchant.com.yourcompany.app  # For Apple Pay
```

### Backend Variables (Supabase Edge Functions)
Set these in the Supabase Dashboard under Settings > API > Edge Functions:

```
STRIPE_SECRET_KEY=sk_test_your_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
STRIPE_PRICE_ID=price_your_subscription_price_id
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

## Stripe Configuration

1. **Create a Product and Price for Arc+ Subscription**:
   - Go to Stripe Dashboard > Products
   - Create a new product named "Arc+ Subscription"
   - Add a recurring price (monthly)
   - Copy the Price ID (starts with `price_`) and use it for the `STRIPE_PRICE_ID` environment variable

2. **Configure Webhooks**:
   - Go to Stripe Dashboard > Developers > Webhooks
   - Add an endpoint with URL: `https://your-project.functions.supabase.co/stripe-webhook`
   - Select events to listen for:
     - `customer.subscription.created`
     - `customer.subscription.updated`
     - `customer.subscription.deleted`
     - `checkout.session.completed`
     - `invoice.paid`
   - After creating the webhook, copy the Signing Secret and use it as `STRIPE_WEBHOOK_SECRET`

## Deploying Supabase Edge Functions

1. **Install Supabase CLI** (if not already installed):
   ```bash
   npm install -g supabase
   ```

2. **Link Your Project**:
   ```bash
   supabase login
   supabase link --project-ref your-project-ref
   ```

3. **Deploy the Edge Functions**:
   ```bash
   # Deploy create-payment-intent function
   supabase functions deploy create-payment-intent --project-ref your-project-ref

   # Deploy stripe-webhook function
   supabase functions deploy stripe-webhook --project-ref your-project-ref
   ```

4. **Configure Function Permissions**:
   - Go to Supabase Dashboard > Edge Functions
   - Select each function and ensure they have:
     - JWT verification enabled for `create-payment-intent`
     - JWT verification disabled for `stripe-webhook` (as it's called by Stripe)

## Testing the Integration

1. Use Stripe test cards for testing payments:
   - Successful payment: `4242 4242 4242 4242`
   - Failed payment: `4000 0000 0000 0002`

2. Check Stripe Dashboard > Events to see webhook events and confirm they're being processed

3. Verify in your app that:
   - Users can subscribe to Arc+
   - Subscription status is properly reflected in the app
   - Premium features are appropriately gated

## Troubleshooting

1. **Webhook Issues**:
   - Check Stripe Dashboard > Webhooks > Recent deliveries for errors
   - Verify webhook URL is correct and accessible

2. **Payment Issues**:
   - Check Stripe Dashboard > Payments for failed transactions
   - Ensure the correct API keys are being used

3. **Edge Function Errors**:
   - Check Supabase Dashboard > Edge Functions > Logs
   - Verify environment variables are properly set

## Going Live

When ready to go live:
1. Replace test API keys with production keys
2. Update webhook URLs for production
3. Test the entire flow with real cards
4. Monitor the first few subscriptions closely

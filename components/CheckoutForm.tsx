import React, { useState } from 'react';
import { View, Text, StyleSheet, Platform, Alert } from 'react-native';
import { CardField, useStripe } from '@/lib/stripe';
import Button from './Button';
import { useTheme } from '@/context/ThemeContext';
import { useQueryClient } from '@tanstack/react-query';

interface CheckoutFormProps {
  clientSecret: string;
  subscriptionId: string;
  onSuccess: () => void;
  onError: (error: string) => void;
}

export const CheckoutForm = ({
  clientSecret,
  subscriptionId,
  onSuccess,
  onError
}: CheckoutFormProps) => {
  const theme = useTheme();
  const { confirmPayment } = useStripe();
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();
  
  const handlePayPress = async () => {
    try {
      setLoading(true);
      
      // Confirm payment with Stripe
      const { error, paymentIntent } = await confirmPayment(clientSecret, {
        type: 'Card',
        savePaymentMethod: true, // Save card for future payments
      });
      
      if (error) {
        onError(error.message);
      } else if (paymentIntent) {
        // Success - invalidate queries to refresh user data
        await queryClient.invalidateQueries({ queryKey: ['user-profile'] });
        await queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
        
        // Show success message
        if (Platform.OS === 'web') {
          alert('Successfully subscribed to Arc+!');
        } else {
          Alert.alert(
            'Success',
            'Welcome to Arc+! You now have access to all premium features.',
            [{ text: 'OK' }]
          );
        }
        
        onSuccess();
      }
    } catch (e) {
      onError(e instanceof Error ? e.message : 'Payment failed');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <View style={styles.container}>
      <Text 
        style={[
          styles.title, 
          { 
            fontFamily: theme.fontFamily.titleBold,
            color: theme.colors.text.primary 
          }
        ]}
      >
        Complete Payment
      </Text>
      
      <CardField
        postalCodeEnabled={false}
        placeholders={{
          number: 'Card Number',
          expiration: 'MM/YY',
          cvc: 'CVC',
        }}
        cardStyle={{
          backgroundColor: theme.colors.background.secondary,
          textColor: theme.colors.text.primary,
        }}
        style={styles.cardField}
      />
      
      <Button
        title={loading ? "Processing..." : "Pay €4.99/month"}
        onPress={handlePayPress}
        loading={loading}
        style={styles.payButton}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    padding: 20,
  },
  title: {
    fontSize: 20,
    marginBottom: 24,
    textAlign: 'center'
  },
  cardField: {
    width: '100%',
    height: 50,
    marginBottom: 24,
  },
  payButton: {
    marginTop: 16,
  }
});

export default CheckoutForm;

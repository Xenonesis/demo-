/**
 * Web platform mock implementation for @stripe/stripe-react-native
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

// StripeProvider props interface
type StripeProviderProps = {
  publishableKey: string;
  merchantIdentifier?: string;
  children: React.ReactNode;
};

// Mock StripeProvider component for web platform
export const StripeProvider: React.FC<StripeProviderProps> = ({ children }) => {
  return React.createElement(React.Fragment, null, children);
};

// Mock useStripe hook for web platform
export const useStripe = () => {
  const confirmPayment = async (clientSecret: string, data?: any) => {
    console.warn('Stripe native functions are not available on web');
    return {
      error: {
        message: 'Stripe native SDK is not supported on web'
      },
      paymentIntent: null
    };
  };

  const createPaymentMethod = async (data?: any) => {
    console.warn('Stripe native functions are not available on web');
    return {
      error: {
        message: 'Stripe native SDK is not supported on web'
      },
      paymentMethod: null
    };
  };

  return {
    confirmPayment,
    createPaymentMethod
  };
};

// CardField props interface
type CardFieldProps = {
  postalCodeEnabled?: boolean;
  placeholders?: {
    number?: string;
    expiration?: string;
    cvc?: string;
  };
  cardStyle?: {
    backgroundColor?: string;
    textColor?: string;
  };
  style?: any;
};

// Mock CardField component for web platform
export const CardField: React.FC<CardFieldProps> = (props) => {
  const styles = StyleSheet.create({
    container: {
      height: 50,
      width: '100%',
      padding: 10,
      borderWidth: 1,
      borderColor: '#ccc',
      borderRadius: 4,
      backgroundColor: props.cardStyle?.backgroundColor || '#f0f0f0',
      alignItems: 'center',
      justifyContent: 'center',
      ...(props.style || {})
    },
    text: {
      color: props.cardStyle?.textColor || '#666'
    }
  });

  return React.createElement(
    View, 
    { style: styles.container },
    React.createElement(Text, { style: styles.text }, "Stripe Card Field (Web version not available)")
  );
};

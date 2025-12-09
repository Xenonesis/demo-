import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Modal, 
  TouchableOpacity, 
  TextInput,
  Platform,
  Alert
} from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { X, DollarSign, Heart } from 'lucide-react-native';
import Button from './Button';

interface TipModalProps {
  visible: boolean;
  onClose: () => void;
  userId: string;
  username: string;
}

export default function TipModal({ 
  visible, 
  onClose,
  userId,
  username
}: TipModalProps) {
  const theme = useTheme();
  const { user } = useAuth();
  const [amount, setAmount] = useState('5');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const tipAmounts = ['2', '5', '10', '20', '50'];

  const handleSelectAmount = (value: string) => {
    setAmount(value);
  };

  const handleTip = async () => {
    try {
      setLoading(true);
      setError(null);

      // Validate amount
      const tipAmount = parseFloat(amount);
      if (isNaN(tipAmount) || tipAmount <= 0) {
        throw new Error('Please enter a valid amount');
      }

      // In a real app, this would integrate with a payment processor
      // For now, we'll just simulate a successful payment
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Show success message
      if (Platform.OS === 'web') {
        alert(`Successfully sent €${amount} to ${username}!`);
      } else {
        Alert.alert(
          'Tip Sent!',
          `You've successfully sent €${amount} to ${username}!`,
          [{ text: 'Great!' }]
        );
      }

      onClose();
      setAmount('5');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process tip');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View 
        style={[
          styles.overlay,
          { backgroundColor: 'rgba(0, 0, 0, 0.5)' }
        ]}
      >
        <View 
          style={[
            styles.modal,
            { backgroundColor: theme.colors.background.primary }
          ]}
        >
          <View style={styles.header}>
            <Text 
              style={[
                styles.title,
                { 
                  fontFamily: theme.fontFamily.titleBold,
                  color: theme.colors.text.primary 
                }
              ]}
            >
              Send a Tip
            </Text>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeButton}
            >
              <X size={24} color={theme.colors.text.primary} />
            </TouchableOpacity>
          </View>

          <Text 
            style={[
              styles.description,
              { 
                fontFamily: theme.fontFamily.regular,
                color: theme.colors.text.secondary 
              }
            ]}
          >
            Support {username} with a tip to show appreciation for their content.
          </Text>

          <View style={styles.amountContainer}>
            <Text 
              style={[
                styles.amountLabel,
                { 
                  fontFamily: theme.fontFamily.medium,
                  color: theme.colors.text.primary 
                }
              ]}
            >
              Tip Amount
            </Text>
            
            <View style={styles.amountOptions}>
              {tipAmounts.map((value) => (
                <TouchableOpacity
                  key={value}
                  style={[
                    styles.amountOption,
                    { 
                      backgroundColor: amount === value 
                        ? theme.colors.silver.primary 
                        : theme.colors.background.secondary,
                      borderColor: amount === value
                        ? theme.colors.silver.light
                        : 'transparent'
                    }
                  ]}
                  onPress={() => handleSelectAmount(value)}
                >
                  <Text 
                    style={[
                      styles.amountText,
                      { 
                        fontFamily: theme.fontFamily.medium,
                        color: amount === value
                          ? theme.colors.text.primary
                          : theme.colors.text.secondary
                      }
                    ]}
                  >
                    €{value}
                  </Text>
                </TouchableOpacity>
              ))}
              
              <View 
                style={[
                  styles.customAmountContainer,
                  { backgroundColor: theme.colors.background.secondary }
                ]}
              >
                <Text 
                  style={[
                    styles.currencySymbol,
                    { 
                      fontFamily: theme.fontFamily.medium,
                      color: theme.colors.text.primary 
                    }
                  ]}
                >
                  €
                </Text>
                <TextInput
                  style={[
                    styles.customAmountInput,
                    { 
                      fontFamily: theme.fontFamily.medium,
                      color: theme.colors.text.primary 
                    }
                  ]}
                  value={amount}
                  onChangeText={setAmount}
                  keyboardType="numeric"
                  placeholder="Other"
                  placeholderTextColor={theme.colors.text.tertiary}
                />
              </View>
            </View>
          </View>

          <View style={styles.messageContainer}>
            <Text 
              style={[
                styles.messageLabel,
                { 
                  fontFamily: theme.fontFamily.medium,
                  color: theme.colors.text.primary 
                }
              ]}
            >
              Add a Message (Optional)
            </Text>
            
            <TextInput
              style={[
                styles.messageInput,
                { 
                  backgroundColor: theme.colors.background.secondary,
                  color: theme.colors.text.primary,
                  fontFamily: theme.fontFamily.regular
                }
              ]}
              value={message}
              onChangeText={setMessage}
              placeholder="Say something nice..."
              placeholderTextColor={theme.colors.text.tertiary}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </View>

          {error && (
            <Text 
              style={[
                styles.errorText,
                { 
                  fontFamily: theme.fontFamily.regular,
                  color: theme.colors.accent.error 
                }
              ]}
            >
              {error}
            </Text>
          )}

          <Button
            title={`Send €${amount} Tip`}
            onPress={handleTip}
            loading={loading}
            style={styles.tipButton}
          />
          
          <View style={styles.secureInfo}>
            <Text 
              style={[
                styles.secureText,
                { 
                  fontFamily: theme.fontFamily.regular,
                  color: theme.colors.text.tertiary 
                }
              ]}
            >
              Secure payment via Stripe. Arc takes a 5% fee to support the platform.
            </Text>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    ...Platform.select({
      web: {
        justifyContent: 'center',
        alignItems: 'center',
      },
    }),
  },
  modal: {
    width: '100%',
    ...Platform.select({
      web: {
        maxWidth: 500,
        borderRadius: 8,
      },
      default: {
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
      },
    }),
    padding: 24,
    ...Platform.select({
      web: {
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      },
    }),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
  },
  closeButton: {
    padding: 4,
  },
  description: {
    fontSize: 16,
    marginBottom: 24,
    lineHeight: 22,
  },
  amountContainer: {
    marginBottom: 24,
  },
  amountLabel: {
    fontSize: 16,
    marginBottom: 12,
  },
  amountOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  amountOption: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 6,
    borderWidth: 2,
    minWidth: 70,
    alignItems: 'center',
  },
  amountText: {
    fontSize: 16,
  },
  customAmountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 6,
    minWidth: 100,
  },
  currencySymbol: {
    fontSize: 16,
    marginRight: 4,
  },
  customAmountInput: {
    flex: 1,
    fontSize: 16,
    padding: 0,
    minWidth: 60,
  },
  messageContainer: {
    marginBottom: 24,
  },
  messageLabel: {
    fontSize: 16,
    marginBottom: 12,
  },
  messageInput: {
    borderRadius: 6,
    padding: 16,
    minHeight: 100,
    fontSize: 16,
  },
  errorText: {
    fontSize: 14,
    marginBottom: 16,
    textAlign: 'center',
  },
  tipButton: {
    marginBottom: 16,
  },
  secureInfo: {
    alignItems: 'center',
  },
  secureText: {
    fontSize: 12,
    textAlign: 'center',
  },
});
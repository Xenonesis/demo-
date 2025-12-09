import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Modal, 
  ScrollView,
  TouchableOpacity,
  Platform
} from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { X, CreditCard as Edit3, Download } from 'lucide-react-native';
import Button from './Button';

interface DigitalProductPreviewProps {
  visible: boolean;
  onClose: () => void;
  product: any;
  onEdit: () => void;
  onDownload: () => void;
}

export default function DigitalProductPreview({ 
  visible, 
  onClose,
  product,
  onEdit,
  onDownload
}: DigitalProductPreviewProps) {
  const theme = useTheme();

  if (!product) return null;

  const renderContent = () => {
    if (!product.content?.responses) {
      return (
        <Text 
          style={[
            styles.noContent,
            { 
              fontFamily: theme.fontFamily.regular,
              color: theme.colors.text.secondary 
            }
          ]}
        >
          No content available for preview
        </Text>
      );
    }

    const responses = product.content.responses;
    
    return Object.entries(responses).map(([key, value]) => {
      if (!value || typeof value !== 'string') return null;
      
      return (
        <View key={key} style={styles.contentSection}>
          <Text 
            style={[
              styles.sectionTitle,
              { 
                fontFamily: theme.fontFamily.medium,
                color: theme.colors.text.primary 
              }
            ]}
          >
            {formatFieldName(key)}
          </Text>
          <Text 
            style={[
              styles.sectionContent,
              { 
                fontFamily: theme.fontFamily.regular,
                color: theme.colors.text.secondary 
              }
            ]}
          >
            {value}
          </Text>
        </View>
      );
    });
  };

  const formatFieldName = (key: string) => {
    return key
      .replace(/_/g, ' ')
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, str => str.toUpperCase())
      .trim();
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
          { backgroundColor: 'rgba(0, 0, 0, 0.9)' }
        ]}
      >
        <View 
          style={[
            styles.modal,
            { backgroundColor: theme.colors.background.primary }
          ]}
        >
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Text 
                style={[
                  styles.title,
                  { 
                    fontFamily: theme.fontFamily.titleBold,
                    color: theme.colors.text.primary 
                  }
                ]}
              >
                Preview
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeButton}
            >
              <X size={24} color={theme.colors.text.primary} />
            </TouchableOpacity>
          </View>

          <ScrollView 
            style={styles.content}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.productHeader}>
              <Text 
                style={[
                  styles.productTitle,
                  { 
                    fontFamily: theme.fontFamily.titleBold,
                    color: theme.colors.text.primary 
                  }
                ]}
              >
                {product.name}
              </Text>
              
              <Text 
                style={[
                  styles.productDescription,
                  { 
                    fontFamily: theme.fontFamily.regular,
                    color: theme.colors.text.secondary 
                  }
                ]}
              >
                {product.description}
              </Text>
              
              <View style={styles.priceContainer}>
                <Text 
                  style={[
                    styles.price,
                    { 
                      fontFamily: theme.fontFamily.titleBold,
                      color: theme.colors.silver.primary 
                    }
                  ]}
                >
                  €{product.price.toFixed(2)}
                </Text>
              </View>
            </View>

            <View 
              style={[
                styles.separator,
                { backgroundColor: theme.colors.background.tertiary }
              ]}
            />

            <View style={styles.contentContainer}>
              <Text 
                style={[
                  styles.contentHeader,
                  { 
                    fontFamily: theme.fontFamily.titleBold,
                    color: theme.colors.text.primary 
                  }
                ]}
              >
                Guide Content
              </Text>
              
              {renderContent()}
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <Button
              title="Edit"
              variant="outline"
              onPress={onEdit}
              style={styles.actionButton}
            />
            <Button
              title="Download PDF"
              onPress={onDownload}
              style={styles.actionButton}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    ...Platform.select({
      web: {
        justifyContent: 'center',
        alignItems: 'center',
        padding: 16,
      },
      default: {
        justifyContent: 'flex-end',
      },
    }),
  },
  modal: {
    width: '100%',
    ...Platform.select({
      web: {
        maxWidth: 800,
        maxHeight: '90%',
        borderRadius: 8,
      },
      default: {
        height: '95%',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
      },
    }),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  headerLeft: {
    flex: 1,
  },
  title: {
    fontSize: 24,
  },
  closeButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  productHeader: {
    marginBottom: 24,
  },
  productTitle: {
    fontSize: 32,
    marginBottom: 12,
    lineHeight: 38,
  },
  productDescription: {
    fontSize: 18,
    lineHeight: 26,
    marginBottom: 20,
  },
  priceContainer: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(147, 51, 234, 0.1)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  price: {
    fontSize: 24,
  },
  separator: {
    height: 1,
    marginVertical: 24,
  },
  contentContainer: {
    gap: 24,
  },
  contentHeader: {
    fontSize: 24,
    marginBottom: 8,
  },
  contentSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    marginBottom: 8,
  },
  sectionContent: {
    fontSize: 16,
    lineHeight: 24,
  },
  noContent: {
    fontSize: 16,
    textAlign: 'center',
    padding: 40,
    fontStyle: 'italic',
  },
  footer: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    gap: 12,
  },
  actionButton: {
    flex: 1,
  },
});
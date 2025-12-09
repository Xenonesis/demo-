import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Modal, 
  ScrollView, 
  TextInput,
  TouchableOpacity,
  Platform,
  Alert,
  KeyboardAvoidingView
} from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { useQueryClient } from '@tanstack/react-query';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { X, Lightbulb } from 'lucide-react-native';
import Button from './Button';

interface TemplateEditorProps {
  visible: boolean;
  onClose: () => void;
  questId: string;
  templateId?: string;
  editingProductId?: string | null;
}

interface StepData {
  title: string;
  description: string;
  field: string;
  placeholder: string;
  tip?: string;
  example?: string;
}

export default function TemplateEditor({ 
  visible, 
  onClose,
  questId,
  templateId,
  editingProductId = null
}: TemplateEditorProps) {
  const theme = useTheme();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Form states
  const [productName, setProductName] = useState('');
  const [productDescription, setProductDescription] = useState('');
  const [price, setPrice] = useState('4.99');
  const [currentStep, setCurrentStep] = useState(0);
  const [responses, setResponses] = useState<{[key: string]: string}>({});
  const [steps, setSteps] = useState<StepData[]>([]);

  // Fetch existing product data if editing
  const { data: existingProduct } = useQuery({
    queryKey: ['digital-product', editingProductId],
    queryFn: async () => {
      if (!editingProductId) return null;
      
      const { data, error } = await supabase
        .from('digital_products')
        .select('*')
        .eq('id', editingProductId)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!editingProductId,
  });

  // Initialize steps when modal opens
  useEffect(() => {
    if (visible && templateId) {
      initializeSteps();
      
      // Load existing product data if editing
      if (existingProduct) {
        setProductName(existingProduct.name);
        setProductDescription(existingProduct.description);
        setPrice(existingProduct.price.toString());
        
        // Load existing responses from content
        if (existingProduct.content?.responses) {
          setResponses(existingProduct.content.responses);
        }
      }
    }
  }, [visible, templateId, existingProduct]);

  const initializeSteps = () => {
    const generatedSteps: StepData[] = [];

    // Basic product info steps
    generatedSteps.push({
      title: "Let's create your guide!",
      description: "First, let's customize the basics",
      field: 'product_name',
      placeholder: getTemplateName(),
      tip: "Make it specific to your experience"
    });

    generatedSteps.push({
      title: "Describe your guide",
      description: "Help people understand what they'll get",
      field: 'product_description',
      placeholder: "A comprehensive guide based on my personal experience...",
      tip: "Mention your unique perspective or credentials"
    });

    // Template-specific steps based on templateId
    if (templateId === 'wish-i-knew') {
      generatedSteps.push(
        {
          title: "What's your main topic?",
          description: "What experience is this guide about?",
          field: 'main_topic',
          placeholder: "Solo travel in South America",
          example: "Examples: 'Van life with kids', 'Starting a food truck', 'Learning Japanese in Tokyo'"
        },
        {
          title: "Who is this for?",
          description: "Who would benefit most from your advice?",
          field: 'target_audience',
          placeholder: "First-time solo travelers",
          tip: "Be specific - it helps people know if this is right for them"
        },
        {
          title: "Your opening wisdom",
          description: "What's your biggest piece of advice?",
          field: 'opening_advice',
          placeholder: "Trust yourself more than you think you should...",
          tip: "This sets the tone for your entire guide"
        }
      );

      // Add steps for each "wish I knew" item
      for (let i = 1; i <= 5; i++) {
        generatedSteps.push(
          {
            title: `Thing #${i} you wish you knew`,
            description: "What's something important you learned?",
            field: `thing_${i}`,
            placeholder: "How to pack light but smart",
            tip: "Think about what would have saved you time, money, or stress"
          },
          {
            title: `Why does this matter?`,
            description: `Tell us more about thing #${i}`,
            field: `why_${i}`,
            placeholder: "I overpacked and spent half my trip doing laundry...",
            tip: "Share the story or consequence that taught you this lesson"
          },
          {
            title: `What would you do differently?`,
            description: `Your advice for thing #${i}`,
            field: `differently_${i}`,
            placeholder: "I'd bring 3 versatile outfits and wash as I go...",
            tip: "Give specific, actionable advice"
          }
        );
      }

      generatedSteps.push({
        title: "Your final message",
        description: "One last piece of encouragement",
        field: 'closing_message',
        placeholder: "The best time to start is now...",
        tip: "Leave them feeling inspired and ready to take action"
      });

    } else if (templateId === 'cost-breakdown') {
      generatedSteps.push(
        {
          title: "What experience is this for?",
          description: "What did you spend money on?",
          field: 'experience_title',
          placeholder: "1-month backpacking in Peru",
          example: "Examples: 'Van life Europe summer', 'Digital nomad in Bali', 'Road trip across USA'"
        },
        {
          title: "What was the total cost?",
          description: "Include your currency",
          field: 'total_cost',
          placeholder: "€2,500 total",
          tip: "Be honest - people appreciate transparency"
        }
      );

      const categories = ['Flights', 'Accommodation', 'Food', 'Transport', 'Activities'];
      categories.forEach(category => {
        generatedSteps.push(
          {
            title: `${category} costs`,
            description: `How much did you spend on ${category.toLowerCase()}?`,
            field: `cost_${category.toLowerCase()}`,
            placeholder: "€400",
            tip: "Include any tips for saving money in this category"
          },
          {
            title: `${category} notes`,
            description: `Any tips or insights about ${category.toLowerCase()}?`,
            field: `notes_${category.toLowerCase()}`,
            placeholder: "Hostels were great value, but book ahead in peak season...",
            tip: "Share what worked well and what you'd do differently"
          }
        );
      });

      generatedSteps.push(
        {
          title: "Any surprise expenses?",
          description: "Unexpected costs that caught you off guard?",
          field: 'surprise_costs',
          placeholder: "Visa fees, travel insurance claim, emergency flight change...",
          tip: "Help others budget for the unexpected"
        },
        {
          title: "Money-saving tip",
          description: "Your best advice for doing this cheaper?",
          field: 'money_saving_tip',
          placeholder: "Travel during shoulder season and use local transport...",
          tip: "What's the one thing that would save the most money?"
        }
      );

    } else if (templateId === 'monthly-budget') {
      generatedSteps.push(
        {
          title: "What type of budget is this?",
          description: "What lifestyle or situation?",
          field: 'budget_type',
          placeholder: "Solo van life Europe monthly budget",
          example: "Examples: 'Digital nomad in Thailand', 'Student life in Berlin', 'Family of 4 in Costa Rica'"
        },
        {
          title: "Average monthly total?",
          description: "What do you typically spend per month?",
          field: 'monthly_total',
          placeholder: "€1,200 per month",
          tip: "This helps people know if it's in their range"
        }
      );

      const budgetCategories = ['Accommodation', 'Food', 'Transport', 'Entertainment', 'Utilities', 'Miscellaneous'];
      budgetCategories.forEach(category => {
        generatedSteps.push({
          title: `${category} budget`,
          description: `Monthly spend on ${category.toLowerCase()}`,
          field: `budget_${category.toLowerCase()}`,
          placeholder: "€300",
          tip: "Include any seasonal variations or tips"
        });
      });

      generatedSteps.push(
        {
          title: "Seasonal differences?",
          description: "Does your budget change throughout the year?",
          field: 'seasonal_notes',
          placeholder: "Winter heating costs add €100, summer camping saves €200...",
          tip: "Help people plan for variations"
        },
        {
          title: "Your budgeting tip",
          description: "How do you keep costs manageable?",
          field: 'budgeting_tip',
          placeholder: "Track everything for the first month to find your patterns...",
          tip: "Share your best money management strategy"
        }
      );

    } else if (templateId === 'pack-list') {
      generatedSteps.push({
        title: "What kind of trip is this for?",
        description: "Help people understand the context",
        field: 'trip_type',
        placeholder: "2-week Balkan road trip with kids",
        example: "Examples: 'Winter hiking in Patagonia', 'Digital nomad setup', 'Festival camping'"
      });

      const packCategories = ['Clothing', 'Tech', 'Toiletries', 'Gear'];
      packCategories.forEach(category => {
        generatedSteps.push({
          title: `${category} essentials`,
          description: `List your must-have ${category.toLowerCase()} items`,
          field: `pack_${category.toLowerCase()}`,
          placeholder: "Merino wool base layers, waterproof jacket, hiking boots...",
          tip: "Include why each item was important and any brand recommendations"
        });
      });

      generatedSteps.push(
        {
          title: "Biggest packing regret?",
          description: "What did you bring that you didn't need?",
          field: 'packing_regret',
          placeholder: "Brought 5 books but only read 1, heavy camera gear I barely used...",
          tip: "Help others avoid the same mistakes"
        },
        {
          title: "Packing superstar?",
          description: "What item was more useful than expected?",
          field: 'packing_star',
          placeholder: "Portable phone charger saved me countless times...",
          tip: "Highlight the unexpected heroes of your pack"
        }
      );
    }

    // Add pricing step at the end
    generatedSteps.push({
      title: "Set your price",
      description: "How much should people pay for this guide?",
      field: 'price',
      placeholder: "4.99",
      tip: "Consider the value you're providing and what similar guides cost"
    });

    setSteps(generatedSteps);
    setCurrentStep(0);
    setProductName('');
    setProductDescription('');
    setResponses({});
    setError(null);
  };

  const getTemplateName = () => {
    switch (templateId) {
      case 'wish-i-knew':
        return 'What I Wish I Knew Guide';
      case 'cost-breakdown':
        return 'Cost Breakdown Guide';
      case 'monthly-budget':
        return 'Monthly Budget Template';
      case 'pack-list':
        return 'Pack List Template';
      default:
        return 'My Ultimate Guide';
    }
  };

  const handleClose = () => {
    setProductName('');
    setProductDescription('');
    setPrice('4.99');
    setCurrentStep(0);
    setResponses({});
    setSteps([]);
    setError(null);
    onClose();
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleResponseChange = (field: string, value: string) => {
    if (field === 'product_name') {
      setProductName(value);
    } else if (field === 'product_description') {
      setProductDescription(value);
    } else if (field === 'price') {
      setPrice(value);
    } else {
      setResponses(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  const getCurrentValue = (field: string) => {
    if (field === 'product_name') return productName;
    if (field === 'product_description') return productDescription;
    if (field === 'price') return price;
    return responses[field] || '';
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      setError(null);

      if (!productName.trim()) {
        throw new Error('Please enter a product name');
      }

      if (!productDescription.trim()) {
        throw new Error('Please enter a description');
      }

      const numPrice = parseFloat(price);
      if (isNaN(numPrice) || numPrice <= 0) {
        throw new Error('Please enter a valid price');
      }

      // Structure the content based on template type
      const structuredContent = {
        product_info: {
          name: productName,
          description: productDescription
        },
        responses: responses
      };

      if (editingProductId) {
        // Update existing product
        const { error: updateError } = await supabase
          .from('digital_products')
          .update({
            name: productName,
            description: productDescription,
            price: numPrice,
            content: structuredContent,
            updated_at: new Date().toISOString(),
          })
          .eq('id', editingProductId);

        if (updateError) throw updateError;
      } else {
        // Create new product
        const { data: product, error: insertError } = await supabase
          .from('digital_products')
          .insert({
            quest_id: questId,
            author_id: user?.id,
            template_id: templateId,
            name: productName,
            description: productDescription,
            price: numPrice,
            content: structuredContent,
          })
          .select()
          .single();

        if (insertError) throw insertError;
      }

      // Invalidate queries to refresh the list
      await queryClient.invalidateQueries({ queryKey: ['digital-products'] });
      
      handleClose();
      
      // Show success message
      if (Platform.OS === 'web') {
        alert(editingProductId ? 'Product updated successfully!' : 'Product created successfully!');
      } else {
        Alert.alert(
          'Success',
          editingProductId ? 'Your digital product has been updated.' : 'Your digital product has been created.',
          [{ text: 'OK' }]
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : `Failed to ${editingProductId ? 'update' : 'create'} product`);
    } finally {
      setLoading(false);
    }
  };

  const currentStepData = steps[currentStep];
  const isLastStep = currentStep === steps.length - 1;
  const progress = steps.length > 0 ? ((currentStep + 1) / steps.length) * 100 : 0;

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView 
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View 
          style={[
            styles.modal,
            { backgroundColor: theme.colors.background.primary }
          ]}
        >
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <TouchableOpacity
                onPress={handleClose}
                style={styles.closeButton}
              >
                <X size={24} color={theme.colors.text.primary} />
              </TouchableOpacity>
              <Text 
                style={[
                  styles.title,
                  { 
                    fontFamily: theme.fontFamily.titleBold,
                    color: theme.colors.text.primary 
                  }
                ]}
              >
                Create Guide
              </Text>
            </View>
            
            {steps.length > 0 && (
              <View style={styles.progressContainer}>
                <Text 
                  style={[
                    styles.progressText,
                    { 
                      fontFamily: theme.fontFamily.regular,
                      color: theme.colors.text.secondary 
                    }
                  ]}
                >
                  {currentStep + 1} of {steps.length}
                </Text>
                <View 
                  style={[
                    styles.progressBar,
                    { backgroundColor: theme.colors.background.tertiary }
                  ]}
                >
                  <View 
                    style={[
                      styles.progressFill,
                      { 
                        backgroundColor: theme.colors.silver.primary,
                        width: `${progress}%`
                      }
                    ]}
                  />
                </View>
              </View>
            )}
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

          <ScrollView 
            style={styles.content}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {currentStepData ? (
              <View style={styles.stepContainer}>
                <Text 
                  style={[
                    styles.stepTitle,
                    { 
                      fontFamily: theme.fontFamily.titleBold,
                      color: theme.colors.text.primary 
                    }
                  ]}
                >
                  {currentStepData.title}
                </Text>
                
                <Text 
                  style={[
                    styles.stepDescription,
                    { 
                      fontFamily: theme.fontFamily.regular,
                      color: theme.colors.text.secondary 
                    }
                  ]}
                >
                  {currentStepData.description}
                </Text>

                {currentStepData.example && (
                  <View 
                    style={[
                      styles.exampleContainer,
                      { backgroundColor: theme.colors.background.secondary }
                    ]}
                  >
                    <Lightbulb size={16} color={theme.colors.silver.primary} />
                    <Text 
                      style={[
                        styles.exampleText,
                        { 
                          fontFamily: theme.fontFamily.regular,
                          color: theme.colors.text.secondary 
                        }
                      ]}
                    >
                      {currentStepData.example}
                    </Text>
                  </View>
                )}

                <TextInput
                  style={[
                    styles.input,
                    { 
                      backgroundColor: theme.colors.background.secondary,
                      color: theme.colors.text.primary,
                      fontFamily: theme.fontFamily.regular,
                    }
                  ]}
                  placeholder={currentStepData.placeholder}
                  placeholderTextColor={theme.colors.text.tertiary}
                  value={getCurrentValue(currentStepData.field)}
                  onChangeText={(text) => handleResponseChange(currentStepData.field, text)}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />

                {currentStepData.tip && (
                  <Text 
                    style={[
                      styles.tipText,
                      { 
                        fontFamily: theme.fontFamily.regular,
                        color: theme.colors.text.tertiary 
                      }
                    ]}
                  >
                    💡 {currentStepData.tip}
                  </Text>
                )}
              </View>
            ) : (
              <View style={styles.loadingContainer}>
                <Text 
                  style={[
                    styles.loadingText,
                    { 
                      fontFamily: theme.fontFamily.regular,
                      color: theme.colors.text.secondary 
                    }
                  ]}
                >
                  Loading template...
                </Text>
              </View>
            )}
          </ScrollView>

          {steps.length > 0 && (
            <View style={styles.footer}>
              <View style={styles.navigationButtons}>
                <Button
                  title="Previous"
                  variant="outline"
                  onPress={handlePrevious}
                  disabled={currentStep === 0}
                  style={styles.navButton}
                />
                
                {isLastStep ? (
                  <Button
                    title={editingProductId ? "Update Guide" : "Create Guide"}
                    onPress={handleSubmit}
                    loading={loading}
                    style={styles.navButton}
                  />
                ) : (
                  <Button
                    title="Next"
                    onPress={handleNext}
                    style={styles.navButton}
                  />
                )}
              </View>
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modal: {
    height: '95%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  closeButton: {
    padding: 8,
    marginRight: 8,
  },
  title: {
    fontSize: 24,
  },
  progressContainer: {
    gap: 8,
  },
  progressText: {
    fontSize: 14,
    textAlign: 'center',
  },
  progressBar: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  stepContainer: {
    gap: 16,
  },
  stepTitle: {
    fontSize: 28,
    lineHeight: 34,
  },
  stepDescription: {
    fontSize: 18,
    lineHeight: 24,
  },
  exampleContainer: {
    flexDirection: 'row',
    padding: 12,
    borderRadius: 8,
    gap: 8,
    alignItems: 'flex-start',
  },
  exampleText: {
    fontSize: 14,
    flex: 1,
    lineHeight: 20,
  },
  input: {
    borderRadius: 6,
    padding: 16,
    fontSize: 16,
    minHeight: 120,
  },
  tipText: {
    fontSize: 14,
    lineHeight: 20,
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  navigationButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  navButton: {
    flex: 1,
  },
  errorText: {
    fontSize: 14,
    textAlign: 'center',
    padding: 16,
    paddingTop: 0,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  loadingText: {
    fontSize: 16,
  },
});
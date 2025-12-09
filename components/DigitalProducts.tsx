import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform, Alert } from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { MapPin, DollarSign, Calendar, Tag, Plus, CreditCard as Edit3, Trash2, MoreVertical, Eye, Download } from 'lucide-react-native';
import Button from './Button';
import TemplateEditor from './TemplateEditor';
import DigitalProductPreview from './DigitalProductPreview';

interface DigitalProductsProps {
  questId: string;
  authorId: string;
}

export default function DigitalProducts({ questId, authorId }: DigitalProductsProps) {
  const theme = useTheme();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [showTemplateSelection, setShowTemplateSelection] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [editingProduct, setEditingProduct] = useState<string | null>(null);
  const [showProductMenu, setShowProductMenu] = useState<string | null>(null);
  const [previewingProduct, setPreviewingProduct] = useState<any>(null);
  
  // Fetch digital products for this quest
  const { data: products = [], refetch } = useQuery({
    queryKey: ['digital-products', questId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('digital_products')
        .select('*')
        .eq('quest_id', questId)
        .order('created_at', { ascending: false });
        
      if (error) throw error;
      return data;
    },
  });

  const handleBuyProduct = async (productId: string) => {
    // TODO: Implement payment flow
    console.log('Buy product:', productId);
  };

  const handleCreateProduct = () => {
    setEditingProduct(null);
    setShowTemplateSelection(true);
  };

  const handleEditProduct = (productId: string) => {
    setEditingProduct(productId);
    setShowProductMenu(null);
    // For now, we'll use the template editor for editing
    // In a real app, you'd load the existing product data
    setSelectedTemplate('wish-i-knew'); // Default template for editing
    setShowTemplateModal(true);
  };

  const handlePreviewProduct = (product: any) => {
    setPreviewingProduct(product);
    setShowProductMenu(null);
  };

  const handleDownloadProduct = async (product: any) => {
    try {
      setShowProductMenu(null);
      
      // Generate PDF content from the product data
      const pdfContent = generatePDFContent(product);
      
      if (Platform.OS === 'web') {
        // For web, create a downloadable blob
        const blob = new Blob([pdfContent], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${product.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      } else {
        // For native platforms, you would use a library like react-native-pdf or expo-print
        Alert.alert('Download', 'PDF download functionality would be implemented here for mobile platforms');
      }
    } catch (error) {
      console.error('Error downloading product:', error);
      Alert.alert('Error', 'Failed to download product. Please try again.');
    }
  };

  const generatePDFContent = (product: any) => {
    // This is a simplified PDF generation - in a real app you'd use a proper PDF library
    // For now, we'll create a formatted text version
    let content = `${product.name}\n\n`;
    content += `${product.description}\n\n`;
    content += `Price: €${product.price}\n\n`;
    
    if (product.content?.responses) {
      content += 'Content:\n';
      Object.entries(product.content.responses).forEach(([key, value]) => {
        content += `${key}: ${value}\n`;
      });
    }
    
    return content;
  };

  const handleDeleteProduct = async (productId: string) => {
    const confirmDelete = () => {
      Alert.alert(
        'Delete Product',
        'Are you sure you want to delete this digital product? This action cannot be undone.',
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Delete', 
            style: 'destructive',
            onPress: async () => {
              try {
                const { error } = await supabase
                  .from('digital_products')
                  .delete()
                  .eq('id', productId);

                if (error) throw error;

                // Refresh the products list
                await refetch();
                setShowProductMenu(null);
              } catch (error) {
                console.error('Error deleting product:', error);
                Alert.alert('Error', 'Failed to delete product. Please try again.');
              }
            }
          }
        ]
      );
    };

    if (Platform.OS === 'web') {
      if (confirm('Are you sure you want to delete this digital product? This action cannot be undone.')) {
        try {
          const { error } = await supabase
            .from('digital_products')
            .delete()
            .eq('id', productId);

          if (error) throw error;

          await refetch();
          setShowProductMenu(null);
        } catch (error) {
          console.error('Error deleting product:', error);
          alert('Failed to delete product. Please try again.');
        }
      }
    } else {
      confirmDelete();
    }
  };

  const handleTemplateSelect = (templateId: string) => {
    setShowTemplateSelection(false);
    setSelectedTemplate(templateId);
    setShowTemplateModal(true);
  };

  const handleModalClose = () => {
    setShowTemplateModal(false);
    setSelectedTemplate(null);
    setEditingProduct(null);
    // Refresh products after modal closes
    refetch();
  };

  // If viewing own quest
  if (user?.id === authorId) {
    return (
      <View style={styles.container}>
        {!showTemplateSelection ? (
          <>
            <View style={styles.header}>
              <Text 
                style={[
                  styles.title,
                  { 
                    fontFamily: theme.fontFamily.medium,
                    color: theme.colors.text.primary 
                  }
                ]}
              >
                Digital Products
              </Text>
              <Button
                title="Add Product"
                onPress={handleCreateProduct}
                size="small"
                style={styles.addButton}
              />
            </View>

            {products.length === 0 ? (
              <View 
                style={[
                  styles.emptyState,
                  { backgroundColor: theme.colors.background.secondary }
                ]}
              >
                <Plus size={32} color={theme.colors.text.tertiary} />
                <Text 
                  style={[
                    styles.emptyTitle,
                    { 
                      fontFamily: theme.fontFamily.medium,
                      color: theme.colors.text.primary 
                    }
                  ]}
                >
                  No Products Yet
                </Text>
                <Text 
                  style={[
                    styles.emptyText,
                    { 
                      fontFamily: theme.fontFamily.regular,
                      color: theme.colors.text.secondary 
                    }
                  ]}
                >
                  Create digital products to share your knowledge and earn money
                </Text>
                <Button
                  title="Create First Product"
                  onPress={handleCreateProduct}
                  style={styles.createButton}
                />
              </View>
            ) : (
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.productsScroll}
              >
                {products.map((product) => (
                  <View 
                    key={product.id}
                    style={[
                      styles.productCard,
                      { backgroundColor: theme.colors.background.secondary }
                    ]}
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
                        numberOfLines={2}
                      >
                        {product.name}
                      </Text>
                      <View style={styles.productActions}>
                        <TouchableOpacity
                          style={[
                            styles.deleteButton,
                            { backgroundColor: 'rgba(239, 68, 68, 0.1)' }
                          ]}
                          onPress={() => handleDeleteProduct(product.id)}
                        >
                          <Trash2 size={16} color={theme.colors.accent.error} />
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.menuButton}
                          onPress={() => setShowProductMenu(
                            showProductMenu === product.id ? null : product.id
                          )}
                        >
                          <MoreVertical size={20} color={theme.colors.text.tertiary} />
                        </TouchableOpacity>
                      </View>
                    </View>

                    {showProductMenu === product.id && (
                      <View 
                        style={[
                          styles.productMenu,
                          { backgroundColor: theme.colors.background.primary }
                        ]}
                      >
                        <TouchableOpacity
                          style={styles.menuItem}
                          onPress={() => handlePreviewProduct(product)}
                        >
                          <Eye size={16} color={theme.colors.text.primary} />
                          <Text 
                            style={[
                              styles.menuItemText,
                              { 
                                fontFamily: theme.fontFamily.medium,
                                color: theme.colors.text.primary 
                              }
                            ]}
                          >
                            Preview
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.menuItem}
                          onPress={() => handleDownloadProduct(product)}
                        >
                          <Download size={16} color={theme.colors.text.primary} />
                          <Text 
                            style={[
                              styles.menuItemText,
                              { 
                                fontFamily: theme.fontFamily.medium,
                                color: theme.colors.text.primary 
                              }
                            ]}
                          >
                            Download
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.menuItem}
                          onPress={() => handleEditProduct(product.id)}
                        >
                          <Edit3 size={16} color={theme.colors.text.primary} />
                          <Text 
                            style={[
                              styles.menuItemText,
                              { 
                                fontFamily: theme.fontFamily.medium,
                                color: theme.colors.text.primary 
                              }
                            ]}
                          >
                            Edit
                          </Text>
                        </TouchableOpacity>
                      </View>
                    )}

                    <Text 
                      style={[
                        styles.productDescription,
                        { 
                          fontFamily: theme.fontFamily.regular,
                          color: theme.colors.text.secondary 
                        }
                      ]}
                      numberOfLines={3}
                    >
                      {product.description}
                    </Text>
                    
                    <View style={styles.productFooter}>
                      <Text 
                        style={[
                          styles.productPrice,
                          { 
                            fontFamily: theme.fontFamily.titleBold,
                            color: theme.colors.silver.primary 
                          }
                        ]}
                      >
                        €{product.price.toFixed(2)}
                      </Text>
                      <View style={styles.productStats}>
                        <Text 
                          style={[
                            styles.statText,
                            { 
                              fontFamily: theme.fontFamily.regular,
                              color: theme.colors.text.tertiary 
                            }
                          ]}
                        >
                          0 sales
                        </Text>
                      </View>
                    </View>
                  </View>
                ))}
              </ScrollView>
            )}
          </>
        ) : (
          <>
            <View style={styles.header}>
              <Button
                title="Back"
                variant="outline"
                size="small"
                onPress={() => setShowTemplateSelection(false)}
                style={styles.backButton}
              />
            </View>
            
            <Text 
              style={[
                styles.templateTitle,
                { 
                  fontFamily: theme.fontFamily.medium,
                  color: theme.colors.text.primary 
                }
              ]}
            >
              Choose a Template
            </Text>
            <Text 
              style={[
                styles.templateDescription,
                { 
                  fontFamily: theme.fontFamily.regular,
                  color: theme.colors.text.secondary 
                }
              ]}
            >
              Select a template to get started with your digital product
            </Text>

            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.templatesScroll}
            >
              {[
                {
                  id: 'wish-i-knew',
                  name: 'What I Wish I Knew Guide',
                  description: 'Share reflections and advice for others following the same path',
                  template_type: 'wish_i_knew',
                  price: 4.99
                },
                {
                  id: 'cost-breakdown',
                  name: 'Cost Breakdown Guide',
                  description: 'Share exactly what something cost to help others budget',
                  template_type: 'cost_breakdown',
                  price: 4.99
                },
                {
                  id: 'monthly-budget',
                  name: 'Monthly Budget Template',
                  description: 'Help others plan for a lifestyle or quest budget',
                  template_type: 'monthly_budget',
                  price: 4.99
                },
                {
                  id: 'pack-list',
                  name: 'Pack List Template',
                  description: 'Make it simple for others to know what to pack and why',
                  template_type: 'pack_list',
                  price: 4.99
                }
              ].map((template) => (
                <TouchableOpacity 
                  key={template.id}
                  style={[
                    styles.templateCard,
                    { backgroundColor: theme.colors.background.secondary }
                  ]}
                  onPress={() => handleTemplateSelect(template.id)}
                >
                  <View style={styles.templateIconContainer}>
                    {template.id === 'wish-i-knew' && (
                      <MapPin size={24} color={theme.colors.silver.primary} />
                    )}
                    {template.id === 'cost-breakdown' && (
                      <DollarSign size={24} color={theme.colors.silver.primary} />
                    )}
                    {template.id === 'monthly-budget' && (
                      <Calendar size={24} color={theme.colors.silver.primary} />
                    )}
                    {template.id === 'pack-list' && (
                      <Tag size={24} color={theme.colors.silver.primary} />
                    )}
                  </View>
                  <Text 
                    style={[
                      styles.templateCardTitle,
                      { 
                        fontFamily: theme.fontFamily.titleBold,
                        color: theme.colors.text.primary 
                      }
                    ]}
                  >
                    {template.name}
                  </Text>
                  <Text 
                    style={[
                      styles.templateCardDescription,
                      { 
                        fontFamily: theme.fontFamily.regular,
                        color: theme.colors.text.secondary 
                      }
                    ]}
                  >
                    {template.description}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </>
        )}
        
        <TemplateEditor
          visible={showTemplateModal}
          onClose={handleModalClose}
          questId={questId}
          templateId={selectedTemplate}
          editingProductId={editingProduct}
        />

        <DigitalProductPreview
          visible={!!previewingProduct}
          onClose={() => setPreviewingProduct(null)}
          product={previewingProduct}
          onEdit={() => {
            setPreviewingProduct(null);
            handleEditProduct(previewingProduct?.id);
          }}
          onDownload={() => {
            if (previewingProduct) {
              handleDownloadProduct(previewingProduct);
            }
          }}
        />
      </View>
    );
  }

  // If viewing someone else's quest
  return (
    products.length > 0 ? (
      <View style={styles.container}>
        <Text 
          style={[
            styles.title,
            { 
              fontFamily: theme.fontFamily.medium,
              color: theme.colors.text.primary 
            }
          ]}
        >
          Digital Guides
        </Text>
        
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.guidesScroll}
        >
          {products.map((product) => (
            <TouchableOpacity 
              key={product.id}
              style={[
                styles.guideCard,
                { backgroundColor: theme.colors.background.secondary }
              ]}
              onPress={() => handleBuyProduct(product.id)}
            >
              <View style={styles.guideIconContainer}>
                <MapPin size={24} color={theme.colors.silver.primary} />
              </View>
              <Text 
                style={[
                  styles.guideTitle,
                  { 
                    fontFamily: theme.fontFamily.titleBold,
                    color: theme.colors.text.primary 
                  }
                ]}
                numberOfLines={2}
              >
                {product.name}
              </Text>
              <Text 
                style={[
                  styles.guideDescription,
                  { 
                    fontFamily: theme.fontFamily.regular,
                    color: theme.colors.text.secondary 
                  }
                ]}
                numberOfLines={3}
              >
                {product.description}
              </Text>
              <Text 
                style={[
                  styles.guidePrice,
                  { 
                    fontFamily: theme.fontFamily.titleBold,
                    color: theme.colors.silver.primary 
                  }
                ]}
              >
                €{product.price.toFixed(2)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    ) : null
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 18,
  },
  addButton: {
    minWidth: 100,
  },
  backButton: {
    minWidth: 80,
  },
  emptyState: {
    padding: 24,
    borderRadius: 6,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 18,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
  },
  createButton: {
    minWidth: 200,
  },
  productsScroll: {
    paddingRight: 16,
  },
  productCard: {
    width: 280,
    padding: 16,
    borderRadius: 6,
    marginRight: 12,
    position: 'relative',
  },
  productHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  productTitle: {
    fontSize: 18,
    flex: 1,
    marginRight: 8,
  },
  productActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  deleteButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuButton: {
    padding: 4,
  },
  productMenu: {
    position: 'absolute',
    top: 50,
    right: 16,
    borderRadius: 8,
    padding: 4,
    zIndex: 10,
    minWidth: 120,
    maxHeight: 200, // Limit height to prevent overflow
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    gap: 8,
    minHeight: 36, // Ensure consistent height
  },
  menuItemText: {
    fontSize: 14,
    flex: 1,
  },
  productDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  productFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  productPrice: {
    fontSize: 24,
  },
  productStats: {
    alignItems: 'flex-end',
  },
  statText: {
    fontSize: 12,
  },
  guidesScroll: {
    paddingRight: 16,
  },
  guideCard: {
    width: 200,
    padding: 16,
    borderRadius: 6,
    marginRight: 12,
  },
  guideIconContainer: {
    backgroundColor: 'rgba(147, 51, 234, 0.1)',
    width: 48,
    height: 48,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  guideTitle: {
    fontSize: 18,
    marginBottom: 8,
  },
  guideDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  guidePrice: {
    fontSize: 20,
  },
  templateTitle: {
    fontSize: 24,
    marginBottom: 8,
    paddingHorizontal: 16,
  },
  templateDescription: {
    fontSize: 16,
    marginBottom: 24,
    paddingHorizontal: 16,
  },
  templatesScroll: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  templateCard: {
    width: 280,
    padding: 24,
    borderRadius: 8,
    marginRight: 16,
  },
  templateIconContainer: {
    backgroundColor: 'rgba(147, 51, 234, 0.1)',
    width: 56,
    height: 56,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  templateCardTitle: {
    fontSize: 20,
    marginBottom: 8,
  },
  templateCardDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
});
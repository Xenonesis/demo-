// components/CommentInput.tsx
import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { Send } from 'lucide-react-native'; // or your preferred icon library

interface CommentInputProps {
  onSubmit: (content: string) => void;
  isLoading?: boolean;
  placeholder?: string;
}

export const CommentInput = ({
  onSubmit,
  isLoading = false,
  placeholder = 'Add a comment...',
}: CommentInputProps) => {
  const [content, setContent] = useState('');

  const handleSubmit = () => {
    if (!content.trim() || isLoading) return;
    onSubmit(content);
    setContent('');
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        value={content}
        onChangeText={setContent}
        placeholder={placeholder}
        multiline
        maxLength={500}
      />
      <TouchableOpacity
        style={[styles.button, (!content.trim() || isLoading) && styles.disabled]}
        onPress={handleSubmit}
        disabled={!content.trim() || isLoading}
      >
        {isLoading ? (
          <ActivityIndicator size="small" color="#fff" />
        ) : (
          <Send size={18} color="#fff" />
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#eee',
  },
  input: {
    flex: 1,
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
    minHeight: 40,
  },
  button: {
    marginLeft: 8,
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#C0C0C0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    backgroundColor: '#ccc',
  },
});
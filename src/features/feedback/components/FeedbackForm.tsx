import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Alert } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useNavigation } from '@react-navigation/native';
import { PrimaryButton } from '../../../shared/components/PrimaryButton';
import { FilterChip } from '../../../shared/components/FilterChip';
import { feedbackService } from '../api/feedbackService';
import { useResponsive } from '../../../shared/utils/responsive';

const FEEDBACK_CATEGORIES = ['Bug', 'Suggestion', 'Content Issue', 'Other'];

const feedbackSchema = z.object({
  category: z.string().min(1, { message: 'Please select a category' }),
  subject: z.string().min(3, { message: 'Issue name must be at least 3 characters' }),
  message: z.string().min(10, { message: 'Description must be at least 10 characters' }),
});

type FeedbackFormValues = z.infer<typeof feedbackSchema>;

export const FeedbackForm = () => {
  const navigation = useNavigation();
  const { sWidth, sHeight, sFont } = useResponsive();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');

  const { control, handleSubmit, formState: { errors, isValid } } = useForm<FeedbackFormValues>({
    resolver: zodResolver(feedbackSchema),
    mode: 'onChange',
    defaultValues: { category: '', subject: '', message: '' },
  });

  const onSubmit = async (data: FeedbackFormValues) => {
    setIsSubmitting(true);
    setApiError('');
    try {
      await feedbackService.submitFeedback(data);
      Alert.alert('Thank you!', 'Your feedback has been submitted successfully.');
      navigation.goBack();
    } catch (err: any) {
      setApiError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { fontSize: sFont(14), marginBottom: sHeight(10) }]}>Category</Text>
      <Controller
        control={control}
        name="category"
        render={({ field: { onChange, value } }) => (
          <View style={[styles.chipRow, { marginBottom: sHeight(4), gap: sWidth(8) }]}>
            {FEEDBACK_CATEGORIES.map((category) => (
              <FilterChip
                key={category}
                label={category}
                isSelected={value === category}
                onPress={() => onChange(category)}
              />
            ))}
          </View>
        )}
      />
      {errors.category ? <Text style={[styles.errorText, { fontSize: sFont(12), marginTop: sHeight(4) }]}>{errors.category.message}</Text> : null}

      <Controller
        control={control}
        name="subject"
        render={({ field: { onChange, onBlur, value } }) => (
          <View style={[styles.fieldGroup, { marginTop: sHeight(20) }]}>
            <Text style={[styles.label, { fontSize: sFont(14), marginBottom: sHeight(8) }]}>Issue Name</Text>
            <TextInput
              style={[styles.input, { borderRadius: sWidth(12), paddingHorizontal: sWidth(16), paddingVertical: sHeight(14), fontSize: sFont(15) }]}
              placeholder="e.g., Incorrect historical date"
              placeholderTextColor="#B8A080"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
            />
            {errors.subject ? <Text style={[styles.errorText, { fontSize: sFont(12), marginTop: sHeight(4) }]}>{errors.subject.message}</Text> : null}
          </View>
        )}
      />

      <Controller
        control={control}
        name="message"
        render={({ field: { onChange, onBlur, value } }) => (
          <View style={[styles.fieldGroup, { marginTop: sHeight(20) }]}>
            <Text style={[styles.label, { fontSize: sFont(14), marginBottom: sHeight(8) }]}>Description</Text>
            <TextInput
              style={[
                styles.input,
                styles.textArea,
                { borderRadius: sWidth(12), paddingHorizontal: sWidth(16), paddingVertical: sHeight(14), fontSize: sFont(15), minHeight: sHeight(140) }
              ]}
              placeholder="e.g., The date mentioned for the building of the Sphinx is..."
              placeholderTextColor="#B8A080"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
            />
            {errors.message ? <Text style={[styles.errorText, { fontSize: sFont(12), marginTop: sHeight(4) }]}>{errors.message.message}</Text> : null}
          </View>
        )}
      />

      {apiError ? <Text style={[styles.errorText, { fontSize: sFont(13), marginTop: sHeight(16), textAlign: 'center' }]}>{apiError}</Text> : null}

      <PrimaryButton
        title={isSubmitting ? 'Submitting...' : 'Submit Report'}
        onPress={handleSubmit(onSubmit)}
        disabled={isSubmitting || !isValid}
        style={[styles.submitButton, { marginTop: sHeight(28) }, (isSubmitting || !isValid) && styles.disabledButton]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  label: {
    fontWeight: '600',
    color: '#4A3728',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  fieldGroup: {
    width: '100%',
  },
  input: {
    backgroundColor: '#FBF3E7',
    borderWidth: 1,
    borderColor: '#E8D5B5',
    color: '#4A3728',
  },
  textArea: {
    textAlignVertical: 'top',
  },
  errorText: {
    color: '#D32F2F',
  },
  submitButton: {
    width: '100%',
  },
  disabledButton: {
    opacity: 0.6,
  },
});

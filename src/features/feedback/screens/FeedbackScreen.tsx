import React from 'react';
import { View, StyleSheet, Image, TouchableOpacity, ImageBackground, KeyboardAvoidingView, Platform, ScrollView, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FeedbackForm } from '../components/FeedbackForm';
import { useResponsive } from '../../../shared/utils/responsive';

export const FeedbackScreen = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { sWidth, sHeight, sFont } = useResponsive();

  return (
    <View style={styles.container}>
      <View style={[styles.header, { marginBottom: sHeight(-70) }]}>
        <ImageBackground
          source={require('../../../../assets/Home/homeBackgroundHeader.png')}
          style={[styles.background, { paddingTop: insets.top + sHeight(10), height: sHeight(300) }]}
        >
          <View style={[styles.logoContainer, { paddingHorizontal: sWidth(10), gap: sWidth(10) }]}>
            <Image
              source={require('../../../../assets/splash/splash logo.png')}
              style={{ width: sWidth(70), height: sWidth(70) }}
            />
            <Text style={[styles.screenTitle, { fontSize: sFont(23), marginEnd: sWidth(80) }]}>Report an Issue</Text>
            <TouchableOpacity
              style={[styles.backButton, { padding: sWidth(4) }]}
              onPress={() => navigation.goBack()}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="arrow-back" size={sWidth(22)} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </ImageBackground>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={[styles.formWrapper, { paddingHorizontal: sWidth(20), marginTop: sHeight(150) }]}
      >
        <ScrollView
          contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, sHeight(20)) + sHeight(20) }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <FeedbackForm />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2E8DD',
  },
  background: {
    backgroundColor: '#F2E8DD',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  header: {
    // marginBottom is handled inline to maintain responsive ratio
  },
  screenTitle: {
    marginTop: 15,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 20,
  },
  backButton: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  formWrapper: {
    flex: 1,
  },
});

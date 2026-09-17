import React from 'react';
import {
  SafeAreaView,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  View,
  Text,
  Image,
  Pressable,
  StyleSheet,
} from 'react-native';
import { router } from 'expo-router';
import AuthInput from '../../components/auth/AuthInput';
import AuthButton from '../../components/auth/AuthButton';
import { COLORS } from '../../constants/theme';

export default function LoginScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flexContainer}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* LOGO & MASCOT */}
          <View style={styles.header}>
            <Image
              source={require('../../../assets/images/logo.jpg')}
              style={styles.logo}
            />
            <Text style={styles.appName}>PixelEdu 🎮</Text>
            <Text style={styles.slogan}>Vui học cùng em mỗi ngày!</Text>
          </View>

          {/* TAB CHUYỂN MÀN HÌNH */}
          <View style={styles.tabs}>
            <View style={styles.activeTab}>
              <Text style={styles.activeTabText}>Đăng nhập</Text>
            </View>
            <Pressable
              style={styles.tab}
              onPress={() => router.push('/register')}
            >
              <Text style={styles.tabText}>Bé đăng ký</Text>
            </Pressable>
          </View>

          {/* CARD FORM */}
          <View style={styles.card}>
            <Text style={styles.title}>Chào mừng bé trở lại! 🌸</Text>
            <Text style={styles.description}>
              Đăng nhập để tiếp tục hành trình học tập
            </Text>

            <AuthInput
              label="Tên tài khoản / Số điện thoại phụ huynh"
              placeholder="Nhập tên đăng nhập..."
            />

            <AuthInput
              label="Mật khẩu bí mật"
              placeholder="Nhập mật khẩu..."
              secureTextEntry
            />

            <AuthButton
              title="Bắt đầu chơi thôi! 🚀"
              onPress={() => {}}
            />

            <Pressable>
              <Text style={styles.forgot}>Quên mật khẩu?</Text>
            </Pressable>
          </View>

          {/* FOOTER */}
          <Text style={styles.footer}>
            💡 Ba mẹ có thể đồng hành và giám sát lịch sử chơi game của bé.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  flexContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 15,
    paddingBottom: 30,
  },
  header: {
    alignItems: 'center',
    marginBottom: 16,
  },
  logo: {
    width: 75,
    height: 75,
    resizeMode: 'contain',
  },
  appName: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#563342',
    marginTop: 4,
  },
  slogan: {
    fontSize: 13,
    color: COLORS.textLight,
    marginTop: 2,
  },
  tabs: {
    flexDirection: 'row',
    height: 44,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 22,
    padding: 3,
    marginBottom: 16,
  },
  activeTab: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  tab: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeTabText: {
    color: COLORS.primary,
    fontWeight: 'bold',
  },
  tabText: {
    color: '#A77A89',
    fontWeight: '600',
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    padding: 20,
    elevation: 3,
    shadowColor: '#FFA4C0',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 5,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  description: {
    fontSize: 13,
    color: COLORS.textLight,
    marginBottom: 16,
  },
  forgot: {
    textAlign: 'center',
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '600',
    marginTop: 15,
  },
  footer: {
    textAlign: 'center',
    color: COLORS.textLight,
    fontSize: 12,
    marginTop: 20,
    lineHeight: 18,
  },
});
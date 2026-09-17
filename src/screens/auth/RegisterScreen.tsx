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

export default function RegisterScreen() {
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
          {/* HEADER */}
          <View style={styles.header}>
            <Image
              source={require("../../../assets/images/logo.jpg")}
              style={styles.logo}
            />
            <Text style={styles.appName}>PixelEdu 🎮</Text>
            <Text style={styles.slogan}>Vui học cùng em mỗi ngày!</Text>
          </View>

          {/* TABS */}
          <View style={styles.tabs}>
            <Pressable
              style={styles.tab}
              onPress={() => router.push('/')}
            >
              <Text style={styles.tabText}>Đăng nhập</Text>
            </Pressable>
            <View style={styles.activeTab}>
              <Text style={styles.activeTabText}>Bé đăng ký</Text>
            </View>
          </View>

          {/* FORM */}
          <View style={styles.card}>
            <Text style={styles.title}>Tạo tài khoản mới 🎀</Text>
            <Text style={styles.description}>
              Cùng PixelEdu bắt đầu hành trình khám phá!
            </Text>

            <AuthInput
              label="Tên của bé"
              placeholder="Nhập tên của bé..."
            />

            <AuthInput
              label="Số điện thoại phụ huynh"
              placeholder="Nhập số điện thoại..."
            />

            <AuthInput
              label="Mật khẩu"
              placeholder="Tạo mật khẩu..."
              secureTextEntry
            />

            <AuthInput
              label="Nhập lại mật khẩu"
              placeholder="Nhập lại mật khẩu..."
              secureTextEntry
            />

            <AuthButton
              title="Tạo tài khoản 🎮"
              onPress={() => {}}
            />

            <Pressable onPress={() => router.push('/')}>
              <Text style={styles.loginText}>
                Đã có tài khoản? Đăng nhập ngay
              </Text>
            </Pressable>
          </View>

          <Text style={styles.footer}>
            🌸 Học tập • Khám phá • Chơi game • Tiến bộ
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
    width: 70,
    height: 70,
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
  loginText: {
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
  },
});
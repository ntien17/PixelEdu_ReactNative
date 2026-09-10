import React, { useState } from 'react';
import {
  SafeAreaView,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  View,
  Text,
  TextInput,
  Image,
  Pressable,
  StyleSheet,
  Alert,
} from 'react-native';

// ==========================================
// 1. BẢNG MÀU CHỦ ĐẠO (PASTEL PINK CUTE & GAME)
// ==========================================
const PIXEL_THEME = {
  bgLight: '#FFF0F5',        // Nền hồng phấn dịu mắt
  cardBg: '#FFFFFF',         // Nền khung trắng sạch sẽ
  primaryPink: '#FF6B9D',    // Hồng dâu đậm (nút chính, điểm nhấn)
  borderPink: '#FFADC6',     // Viền pastel
  accentYellow: '#FFD166',   // Vàng tươi vui nhộn (ngôi sao / huy hiệu)
  textTitle: '#592D48',      // Tím mận đậm cho chữ dễ đọc, không gắt
  textSub: '#A27B93',        // Tím nhạt cho chú thích
  inputBg: '#FFF8FA',        // Nền ô nhập liệu hồng siêu nhẹ
};

export default function PixelEduAuthScreen() {
  // Trạng thái: 'login' (Đăng nhập) hoặc 'register' (Đăng ký)
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  // Form states
  const [studentName, setStudentName] = useState('');
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [grade, setGrade] = useState('Lớp 1');

  const handleAuth = () => {
    if (authMode === 'login') {
      Alert.alert('Chào mừng bé!', `Đăng nhập thành công với tài khoản: ${account}`);
    } else {
      Alert.alert('Tuyệt vời!', `Chào mừng bạn nhỏ ${studentName} (${grade}) đã gia nhập PixelEdu!`);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flexContainer}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* KHỐI 1: MASCOT & LOGO PIXELEDU */}
          <View style={styles.brandingBox}>
            <Image
              source={{
                uri: 'https://cdn-icons-png.flaticon.com/512/3069/3069172.png', // Icon linh vật mèo/game học tập
              }}
              style={styles.mascotImage}
            />
            <Text style={styles.appTitle}>PixelEdu 🎮</Text>
            <Text style={styles.appTagline}>Vui học cùng em mỗi ngày!</Text>
          </View>

          {/* KHỐI 2: CHUYỂN ĐỔI TAB (ĐĂNG NHẬP / ĐĂNG KÝ) */}
          <View style={styles.tabSwitchWrapper}>
            <Pressable
              style={[
                styles.tabSwitchButton,
                authMode === 'login' && styles.tabSwitchActive,
              ]}
              onPress={() => setAuthMode('login')}
            >
              <Text
                style={[
                  styles.tabSwitchText,
                  authMode === 'login' && styles.tabSwitchTextActive,
                ]}
              >
                Đăng Nhập
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.tabSwitchButton,
                authMode === 'register' && styles.tabSwitchActive,
              ]}
              onPress={() => setAuthMode('register')}
            >
              <Text
                style={[
                  styles.tabSwitchText,
                  authMode === 'register' && styles.tabSwitchTextActive,
                ]}
              >
                Bé Đăng Ký
              </Text>
            </Pressable>
          </View>

          {/* KHỐI 3: FORM NHẬP THÔNG TIN */}
          <View style={styles.formCard}>
            {authMode === 'register' && (
              <>
                <Text style={styles.inputLabel}>Tên của bé là gì nè?</Text>
                <TextInput
                  style={styles.cuteInput}
                  placeholder="Ví dụ: Bé Bắp, Minh Anh..."
                  placeholderTextColor="#C9AAB8"
                  value={studentName}
                  onChangeText={setStudentName}
                />

                <Text style={styles.inputLabel}>Bé đang học lớp mấy?</Text>
                <View style={styles.gradeButtonRow}>
                  {['Lớp 1', 'Lớp 2', 'Lớp 3', 'Lớp 4', 'Lớp 5'].map((item) => (
                    <Pressable
                      key={item}
                      style={[
                        styles.gradePill,
                        grade === item && styles.gradePillActive,
                      ]}
                      onPress={() => setGrade(item)}
                    >
                      <Text
                        style={[
                          styles.gradePillText,
                          grade === item && styles.gradePillTextActive,
                        ]}
                      >
                        {item}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </>
            )}

            <Text style={styles.inputLabel}>Tên tài khoản / Số điện thoại phụ huynh</Text>
            <TextInput
              style={styles.cuteInput}
              placeholder="Nhập tên đăng nhập..."
              placeholderTextColor="#C9AAB8"
              value={account}
              onChangeText={setAccount}
              autoCapitalize="none"
            />

            <Text style={styles.inputLabel}>Mật khẩu bí mật</Text>
            <TextInput
              style={styles.cuteInput}
              placeholder="Nhập mật khẩu..."
              placeholderTextColor="#C9AAB8"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />

            {/* NÚT HÀNH ĐỘNG CHÍNH */}
            <Pressable
              style={({ pressed }) => [
                styles.mainSubmitBtn,
                pressed && styles.btnPressed,
              ]}
              onPress={handleAuth}
            >
              <Text style={styles.mainSubmitBtnText}>
                {authMode === 'login' ? 'Bắt Đầu Chơi Thôi! 🚀' : 'Tạo Tài Khoản Mới ✨'}
              </Text>
            </Pressable>
          </View>

          {/* KHỐI 4: GHI CHÚ PHỤ HUYNH */}
          <Text style={styles.parentFootnote}>
            💡 Ba mẹ có thể đồng hành và giám sát lịch sử chơi game của bé.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ==========================================
// 4. BỐ CỤC STYLE (FLEXBOX, BO TRÒN DỄ THƯƠNG)
// ==========================================
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: PIXEL_THEME.bgLight,
  },
  flexContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 22,
    paddingVertical: 24,
    alignItems: 'center',
  },

  // 1. Branding Mascot
  brandingBox: {
    alignItems: 'center',
    marginBottom: 20,
  },
  mascotImage: {
    width: 90,
    height: 90,
    marginBottom: 8,
  },
  appTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: PIXEL_THEME.textTitle,
    letterSpacing: 1,
  },
  appTagline: {
    fontSize: 14,
    color: PIXEL_THEME.textSub,
    fontWeight: '600',
    marginTop: 2,
  },

  // 2. Chuyển Tab
  tabSwitchWrapper: {
    flexDirection: 'row',
    backgroundColor: '#FFE3EC',
    borderRadius: 30,
    padding: 4,
    width: '100%',
    marginBottom: 16,
  },
  tabSwitchButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 26,
    alignItems: 'center',
  },
  tabSwitchActive: {
    backgroundColor: PIXEL_THEME.cardBg,
    elevation: 2,
    shadowColor: PIXEL_THEME.primaryPink,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  tabSwitchText: {
    fontSize: 14,
    fontWeight: '700',
    color: PIXEL_THEME.textSub,
  },
  tabSwitchTextActive: {
    color: PIXEL_THEME.primaryPink,
  },

  // 3. Card Form
  formCard: {
    width: '100%',
    backgroundColor: PIXEL_THEME.cardBg,
    borderRadius: 24,
    padding: 20,
    borderWidth: 2,
    borderColor: PIXEL_THEME.borderPink,
    elevation: 3,
    shadowColor: '#FFA4C0',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: PIXEL_THEME.textTitle,
    marginBottom: 6,
    marginTop: 10,
  },
  cuteInput: {
    backgroundColor: PIXEL_THEME.inputBg,
    borderWidth: 1.5,
    borderColor: PIXEL_THEME.borderPink,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: PIXEL_THEME.textTitle,
  },

  // Chọn lớp học (Pills)
  gradeButtonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 6,
  },
  gradePill: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: PIXEL_THEME.inputBg,
    borderWidth: 1,
    borderColor: PIXEL_THEME.borderPink,
  },
  gradePillActive: {
    backgroundColor: PIXEL_THEME.accentYellow,
    borderColor: '#F4B942',
  },
  gradePillText: {
    fontSize: 12,
    fontWeight: '600',
    color: PIXEL_THEME.textSub,
  },
  gradePillTextActive: {
    color: '#654000',
    fontWeight: 'bold',
  },

  // Nút hành động
  mainSubmitBtn: {
    backgroundColor: PIXEL_THEME.primaryPink,
    borderRadius: 18,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 22,
    elevation: 3,
    shadowColor: PIXEL_THEME.primaryPink,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 4,
  },
  btnPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  mainSubmitBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.5,
  },

  // 4. Chân trang
  parentFootnote: {
    fontSize: 12,
    color: PIXEL_THEME.textSub,
    textAlign: 'center',
    marginTop: 20,
    lineHeight: 18,
  },
});
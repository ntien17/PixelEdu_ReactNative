import * as ImagePicker from 'expo-image-picker';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  ACCENT_THEMES,
  BORDER_RADIUS,
  BORDERS,
  COLORS,
  SHADOWS,
  SPACING,
  TOUCH_TARGETS,
  TYPOGRAPHY,
} from '../../constants/theme';
import {
  getSupportMessages,
  sendSupportMessage,
  type SupportMessage,
} from '../../services/supportService';

const QUICK_STARTERS = [
  '🐛 Em gặp lỗi ở bài học',
  '❓ Em muốn hỏi về điểm / huy hiệu',
  '💡 Em có góp ý cho ứng dụng',
];

export default function SupportChatBubble() {
  const [visible, setVisible] = useState(false);
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [draft, setDraft] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [previewUri, setPreviewUri] = useState<string | null>(null);

  const scrollRef = useRef<ScrollView | null>(null);

  const loadMessages = useCallback(async (markRead: boolean) => {
    try {
      const data = await getSupportMessages(markRead);
      setMessages(data.messages);
      setUnreadCount(data.unreadCount);
      setError('');
    } catch (err) {
      if (markRead) {
        setError(err instanceof Error ? err.message : 'Không thể tải tin nhắn.');
      }
    }
  }, []);

  // Poll nhẹ khi đã đăng nhập để hiện badge tin nhắn mới từ Admin
  useEffect(() => {
    void loadMessages(false);
    const timer = setInterval(() => {
      void loadMessages(visible);
    }, visible ? 10000 : 25000);
    return () => clearInterval(timer);
  }, [visible, loadMessages]);

  const handleOpen = () => {
    setVisible(true);
    setLoading(true);
    void loadMessages(true).finally(() => setLoading(false));
  };

  useEffect(() => {
    if (visible && messages.length > 0) {
      const t = setTimeout(() => {
        scrollRef.current?.scrollToEnd({ animated: true });
      }, 120);
      return () => clearTimeout(t);
    }
  }, [visible, messages.length]);

  const handlePickImage = async () => {
    try {
      setError('');
      if (Platform.OS !== 'web') {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) {
          setError('Vui lòng cấp quyền truy cập thư viện ảnh để đính kèm ảnh chụp màn hình.');
          return;
        }
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.6,
        base64: true,
      });

      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];

      if (asset.base64) {
        const mime = asset.mimeType || 'image/jpeg';
        setSelectedImage(`data:${mime};base64,${asset.base64}`);
      } else if (asset.uri && asset.uri.startsWith('data:image/')) {
        setSelectedImage(asset.uri);
      } else {
        setError('Không thể đọc dữ liệu ảnh. Vui lòng thử ảnh PNG/JPG khác.');
      }
    } catch {
      setError('Không thể chọn ảnh từ thiết bị.');
    }
  };

  const handleSend = async () => {
    const trimmed = draft.trim();
    if ((!trimmed && !selectedImage) || sending) return;

    setSending(true);
    setError('');
    try {
      const sent = await sendSupportMessage({
        message: trimmed,
        imageData: selectedImage,
      });
      setMessages((prev) => [...prev, sent]);
      setDraft('');
      setSelectedImage(null);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gửi tin nhắn thất bại.');
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {/* FLOATING BUBBLE */}
      <Pressable
        onPress={handleOpen}
        accessibilityRole="button"
        accessibilityLabel="Chat hỗ trợ với Admin"
        style={({ pressed }) => [
          styles.bubbleBtn,
          SHADOWS.lg,
          pressed && styles.pressed,
        ]}
      >
        <Text style={styles.bubbleIcon}>💬</Text>
        {unreadCount > 0 ? (
          <View style={styles.unreadBadge}>
            <Text style={styles.unreadText}>
              {unreadCount > 9 ? '9+' : unreadCount}
            </Text>
          </View>
        ) : null}
      </Pressable>

      {/* CHAT MODAL */}
      <Modal
        visible={visible}
        animationType="slide"
        onRequestClose={() => setVisible(false)}
      >
        <SafeAreaView style={styles.modalSafe}>
          <KeyboardAvoidingView
            style={styles.flexOne}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            {/* HEADER */}
            <View style={styles.header}>
              <Pressable
                onPress={() => setVisible(false)}
                style={styles.iconBtn}
                accessibilityRole="button"
              >
                <Text style={styles.iconBtnText}>✕</Text>
              </Pressable>
              <View style={styles.headerCenter}>
                <Text style={styles.headerTitle}>💬 Hỗ Trợ &amp; Báo Lỗi</Text>
                <Text style={styles.headerSub}>
                  Chat trực tiếp với Admin • Hỗ trợ gửi ảnh chụp màn hình
                </Text>
              </View>
              <Pressable
                onPress={() => void loadMessages(true)}
                style={styles.refreshBtn}
                accessibilityRole="button"
              >
                <Text style={styles.refreshText}>↻</Text>
              </Pressable>
            </View>

            {error ? (
              <View style={styles.errorBanner}>
                <Text style={styles.errorBannerText}>{error}</Text>
              </View>
            ) : null}

            {/* MESSAGES LIST */}
            {loading ? (
              <View style={styles.centerBox}>
                <ActivityIndicator size="large" color={COLORS.primary} />
                <Text style={styles.loadingText}>Đang tải tin nhắn...</Text>
              </View>
            ) : (
              <ScrollView
                ref={scrollRef}
                style={styles.messagesScroll}
                contentContainerStyle={styles.messagesContent}
                showsVerticalScrollIndicator={false}
              >
                {messages.length === 0 ? (
                  <View style={styles.emptyBox}>
                    <Text style={styles.emptyIcon}>🛟</Text>
                    <Text style={styles.emptyTitle}>
                      Bé cần hỗ trợ hay báo lỗi gì không?
                    </Text>
                    <Text style={styles.emptySub}>
                      Nhắn tin hoặc bấm nút 📷 Ảnh bên dưới để gửi ảnh chụp màn hình cho Admin nhé!
                    </Text>
                    <View style={styles.starterWrap}>
                      {QUICK_STARTERS.map((text) => (
                        <Pressable
                          key={text}
                          onPress={() => setDraft(text)}
                          style={styles.starterChip}
                        >
                          <Text style={styles.starterText}>{text}</Text>
                        </Pressable>
                      ))}
                    </View>
                  </View>
                ) : (
                  messages.map((msg) => {
                    const isStudent = msg.senderRole === 'student';
                    return (
                      <View
                        key={msg.id}
                        style={[
                          styles.msgRow,
                          isStudent ? styles.msgRowRight : styles.msgRowLeft,
                        ]}
                      >
                        <View
                          style={[
                            styles.msgBubble,
                            isStudent ? styles.msgBubbleStudent : styles.msgBubbleAdmin,
                            SHADOWS.sm,
                          ]}
                        >
                          <Text
                            style={[
                              styles.msgMeta,
                              isStudent ? styles.msgMetaStudent : styles.msgMetaAdmin,
                            ]}
                          >
                            {isStudent ? 'Bạn' : '🛡️ Admin'} •{' '}
                            {new Date(msg.createdAt).toLocaleTimeString('vi-VN', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </Text>

                          {msg.message ? (
                            <Text
                              style={[
                                styles.msgText,
                                isStudent ? styles.msgTextStudent : styles.msgTextAdmin,
                              ]}
                            >
                              {msg.message}
                            </Text>
                          ) : null}

                          {msg.imageUrl ? (
                            <Pressable
                              onPress={() => setPreviewUri(msg.imageUrl)}
                              style={styles.msgImageWrap}
                            >
                              <Image
                                source={{ uri: msg.imageUrl }}
                                style={styles.msgImage}
                                resizeMode="cover"
                              />
                              <Text
                                style={[
                                  styles.zoomHint,
                                  isStudent ? styles.msgMetaStudent : styles.msgMetaAdmin,
                                ]}
                              >
                                Chạm để phóng to 🔍
                              </Text>
                            </Pressable>
                          ) : null}
                        </View>
                      </View>
                    );
                  })
                )}
              </ScrollView>
            )}

            {/* INPUT BAR */}
            <View style={styles.inputContainer}>
              {selectedImage ? (
                <View style={styles.previewRow}>
                  <Image
                    source={{ uri: selectedImage }}
                    style={styles.previewThumb}
                    resizeMode="cover"
                  />
                  <Text style={styles.previewLabel}>Đã đính kèm ảnh chụp màn hình</Text>
                  <Pressable
                    onPress={() => setSelectedImage(null)}
                    style={styles.removeImgBtn}
                  >
                    <Text style={styles.removeImgText}>✕</Text>
                  </Pressable>
                </View>
              ) : null}

              <View style={styles.inputRow}>
                <Pressable
                  onPress={() => void handlePickImage()}
                  style={styles.attachBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Chọn ảnh chụp màn hình"
                >
                  <Text style={styles.attachBtnText}>📷</Text>
                </Pressable>

                <TextInput
                  value={draft}
                  onChangeText={setDraft}
                  placeholder="Nhập câu hỏi hoặc mô tả lỗi..."
                  placeholderTextColor={COLORS.textMuted}
                  multiline
                  maxLength={2000}
                  style={styles.textInput}
                />

                <Pressable
                  onPress={() => void handleSend()}
                  disabled={sending || (!draft.trim() && !selectedImage)}
                  style={[
                    styles.sendBtn,
                    (sending || (!draft.trim() && !selectedImage)) && styles.sendBtnDisabled,
                  ]}
                >
                  <Text style={styles.sendBtnText}>{sending ? '...' : 'Gửi'}</Text>
                </Pressable>
              </View>
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>

      {/* FULLSCREEN IMAGE PREVIEW */}
      <Modal
        visible={Boolean(previewUri)}
        transparent
        animationType="fade"
        onRequestClose={() => setPreviewUri(null)}
      >
        <View style={styles.lightboxBackdrop}>
          <Pressable
            onPress={() => setPreviewUri(null)}
            style={styles.lightboxClose}
          >
            <Text style={styles.lightboxCloseText}>✕ Đóng</Text>
          </Pressable>
          {previewUri ? (
            <Image
              source={{ uri: previewUri }}
              style={styles.lightboxImg}
              resizeMode="contain"
            />
          ) : null}
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  flexOne: { flex: 1 },
  pressed: { opacity: 0.85 },
  bubbleBtn: {
    position: 'absolute',
    right: 18,
    bottom: 86,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    borderWidth: 2,
    borderColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
  },
  bubbleIcon: {
    fontSize: 24,
  },
  unreadBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: COLORS.danger,
    borderWidth: 2,
    borderColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  unreadText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '800',
  },
  modalSafe: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.surface,
    borderBottomWidth: BORDERS.thin,
    borderBottomColor: COLORS.border,
    gap: SPACING.sm,
  },
  iconBtn: {
    width: TOUCH_TARGETS.comfortable,
    height: TOUCH_TARGETS.comfortable,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtnText: {
    ...TYPOGRAPHY.title,
    color: COLORS.textHeading,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    ...TYPOGRAPHY.title,
    color: COLORS.textHeading,
  },
  headerSub: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  refreshBtn: {
    width: TOUCH_TARGETS.comfortable,
    height: TOUCH_TARGETS.comfortable,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  refreshText: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.textBrand,
  },
  errorBanner: {
    backgroundColor: COLORS.dangerLight,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderBottomWidth: BORDERS.thin,
    borderBottomColor: COLORS.danger,
  },
  errorBannerText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.dangerText,
    fontWeight: '700',
  },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
  },
  loadingText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
  },
  messagesScroll: {
    flex: 1,
  },
  messagesContent: {
    padding: SPACING.lg,
    gap: SPACING.md,
    flexGrow: 1,
  },
  emptyBox: {
    marginTop: SPACING.xxl,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.border,
    padding: SPACING.xl,
    alignItems: 'center',
    gap: SPACING.sm,
  },
  emptyIcon: {
    fontSize: 40,
  },
  emptyTitle: {
    ...TYPOGRAPHY.title,
    color: COLORS.textHeading,
    textAlign: 'center',
  },
  emptySub: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  starterWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: SPACING.xs,
    marginTop: SPACING.sm,
  },
  starterChip: {
    backgroundColor: ACCENT_THEMES.blue.badgeBg,
    borderColor: ACCENT_THEMES.blue.border,
    borderWidth: BORDERS.thin,
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  starterText: {
    ...TYPOGRAPHY.caption,
    color: ACCENT_THEMES.blue.text,
    fontWeight: '700',
  },
  msgRow: {
    flexDirection: 'row',
  },
  msgRowRight: {
    justifyContent: 'flex-end',
  },
  msgRowLeft: {
    justifyContent: 'flex-start',
  },
  msgBubble: {
    maxWidth: '82%',
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    gap: SPACING.xs,
  },
  msgBubbleStudent: {
    backgroundColor: COLORS.primary,
  },
  msgBubbleAdmin: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.border,
  },
  msgMeta: {
    ...TYPOGRAPHY.caption,
    fontSize: 11,
    fontWeight: '700',
  },
  msgMetaStudent: {
    color: 'rgba(255,255,255,0.85)',
  },
  msgMetaAdmin: {
    color: COLORS.textSecondary,
  },
  msgText: {
    ...TYPOGRAPHY.body,
  },
  msgTextStudent: {
    color: COLORS.white,
  },
  msgTextAdmin: {
    color: COLORS.textHeading,
  },
  msgImageWrap: {
    marginTop: SPACING.xs,
    gap: 4,
  },
  msgImage: {
    width: 210,
    height: 150,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surfaceMuted,
  },
  zoomHint: {
    fontSize: 11,
  },
  inputContainer: {
    backgroundColor: COLORS.surface,
    borderTopWidth: BORDERS.thin,
    borderTopColor: COLORS.border,
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.xs,
    gap: SPACING.sm,
  },
  previewThumb: {
    width: 44,
    height: 44,
    borderRadius: BORDER_RADIUS.sm,
  },
  previewLabel: {
    flex: 1,
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  removeImgBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.dangerLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeImgText: {
    color: COLORS.dangerText,
    fontWeight: '800',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: SPACING.sm,
  },
  attachBtn: {
    width: TOUCH_TARGETS.comfortable,
    height: TOUCH_TARGETS.comfortable,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  attachBtnText: {
    fontSize: 20,
  },
  textInput: {
    flex: 1,
    minHeight: TOUCH_TARGETS.comfortable,
    maxHeight: 110,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    ...TYPOGRAPHY.body,
    color: COLORS.textHeading,
  },
  sendBtn: {
    minHeight: TOUCH_TARGETS.comfortable,
    paddingHorizontal: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: {
    opacity: 0.5,
  },
  sendBtnText: {
    ...TYPOGRAPHY.button,
    color: COLORS.onPrimary,
  },
  lightboxBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  lightboxClose: {
    position: 'absolute',
    top: 48,
    right: 20,
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.pill,
    zIndex: 10,
  },
  lightboxCloseText: {
    ...TYPOGRAPHY.label,
    color: COLORS.textHeading,
    fontWeight: '800',
  },
  lightboxImg: {
    width: '100%',
    height: '80%',
  },
});

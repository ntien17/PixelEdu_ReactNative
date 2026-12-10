import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  useWindowDimensions,
  View,
} from 'react-native';

import {
  ACCENT_THEMES,
  BORDER_RADIUS,
  BORDERS,
  COLORS,
  SHADOWS,
  SPACING,
  TYPOGRAPHY,
} from '../../constants/theme';
import {
  getProgressSummary,
  type ProgressSummary,
} from '../../services/progressService';
import {
  deleteSupportMessage,
  editSupportMessage,
  getSupportMessages,
  recallSupportMessage,
  sendSupportMessage,
  type SupportMessage,
} from '../../services/supportService';

const RECALLED_TEXT = '🚫 Tin nhắn đã được thu hồi';

const QUICK_STARTERS = [
  '🐛 Em gặp lỗi ở bài học',
  '❓ Hỏi về điểm / huy hiệu',
  '💡 Góp ý tính năng',
];

type ActivePopup = 'none' | 'chat' | 'notifications';

export default function SupportChatBubble() {
  const { width: winWidth, height: winHeight } = useWindowDimensions();

  const [activePopup, setActivePopup] = useState<ActivePopup>('none');
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [summary, setSummary] = useState<ProgressSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [draft, setDraft] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const [actionTarget, setActionTarget] = useState<SupportMessage | null>(null);
  const [editingMsg, setEditingMsg] = useState<SupportMessage | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const [actionBusy, setActionBusy] = useState(false);

  const scrollRef = useRef<React.ComponentRef<typeof ScrollView> | null>(null);
  const chatOpen = activePopup === 'chat';
  const notifOpen = activePopup === 'notifications';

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

  const loadSummary = useCallback(async () => {
    try {
      const data = await getProgressSummary();
      setSummary(data);
    } catch {
      // Bỏ qua nếu chưa có mạng
    }
  }, []);

  // Tự động reload tin nhắn: 4s khi mở popup chat, 15s khi đóng
  useEffect(() => {
    const initTimer = setTimeout(() => {
      void loadMessages(chatOpen);
    }, 0);
    const timer = setInterval(() => {
      void loadMessages(chatOpen);
    }, chatOpen ? 4000 : 15000);
    return () => {
      clearTimeout(initTimer);
      clearInterval(timer);
    };
  }, [chatOpen, loadMessages]);

  // Tự động cập nhật nhắc nhở học tập mỗi 60s hoặc khi mở chuông thông báo
  useEffect(() => {
    const initTimer = setTimeout(() => {
      void loadSummary();
    }, 0);
    const timer = setInterval(() => {
      void loadSummary();
    }, 60000);
    return () => {
      clearTimeout(initTimer);
      clearInterval(timer);
    };
  }, [loadSummary]);

  const handleToggleChat = () => {
    if (chatOpen) {
      setActivePopup('none');
      return;
    }
    setActivePopup('chat');
    setLoading(messages.length === 0);
    void loadMessages(true).finally(() => setLoading(false));
  };

  const handleToggleNotifications = () => {
    if (notifOpen) {
      setActivePopup('none');
      return;
    }
    setActivePopup('notifications');
    void Promise.all([loadSummary(), loadMessages(false)]);
  };

  useEffect(() => {
    if (chatOpen && messages.length > 0) {
      const t = setTimeout(() => {
        scrollRef.current?.scrollToEnd({ animated: true });
      }, 100);
      return () => clearTimeout(t);
    }
  }, [chatOpen, messages.length]);

  const handlePickImage = async () => {
    try {
      setError('');
      if (Platform.OS !== 'web') {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) {
          setError('Vui lòng cấp quyền thư viện ảnh để gửi ảnh chụp màn hình.');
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
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gửi tin nhắn thất bại.');
    } finally {
      setSending(false);
    }
  };

  const handleOpenMsgMenu = (msg: SupportMessage) => {
    if (msg.senderRole !== 'student') return;
    setActionTarget(msg);
  };

  const handleRecallMsg = async () => {
    if (!actionTarget || actionBusy) return;
    setActionBusy(true);
    try {
      const updated = await recallSupportMessage(actionTarget.id);
      setMessages((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
      setActionTarget(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể thu hồi tin nhắn.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleDeleteMsg = async () => {
    if (!actionTarget || actionBusy) return;
    setActionBusy(true);
    try {
      await deleteSupportMessage(actionTarget.id);
      setMessages((prev) => prev.filter((m) => m.id !== actionTarget.id));
      setActionTarget(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể xóa tin nhắn.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleSaveEditMsg = async () => {
    if (!editingMsg || actionBusy) return;
    const trimmed = editDraft.trim();
    if (!trimmed) return;
    setActionBusy(true);
    try {
      const updated = await editSupportMessage(editingMsg.id, trimmed);
      setMessages((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
      setEditingMsg(null);
      setEditDraft('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể sửa tin nhắn.');
    } finally {
      setActionBusy(false);
    }
  };

  // Danh sách thông báo & nhắc nhở học tập
  const reminders = useMemo(() => {
    const list: {
      id: string;
      icon: string;
      title: string;
      body: string;
      tone: 'info' | 'warning' | 'success';
      ctaLabel?: string;
      onPress?: () => void;
    }[] = [];

    if (unreadCount > 0) {
      list.push({
        id: 'admin-msg',
        icon: '💬',
        title: `Có ${unreadCount} phản hồi mới từ Admin`,
        body: 'Bấm để mở khung chat và xem câu trả lời.',
        tone: 'info',
        ctaLabel: 'Mở chat ›',
        onPress: () => {
          setActivePopup('chat');
          void loadMessages(true);
        },
      });
    }

    if (summary) {
      const remaining = Math.max(
        0,
        summary.dailyGoal.target - summary.dailyGoal.completed,
      );
      if (!summary.dailyGoal.reached) {
        list.push({
          id: 'daily-goal',
          icon: '🎯',
          title: 'Nhắc nhở mục tiêu hôm nay',
          body: `Bé đã làm ${summary.dailyGoal.completed}/${summary.dailyGoal.target} bài. Làm thêm ${remaining} bài nữa để hoàn thành nhé!`,
          tone: 'warning',
          ctaLabel: 'Học ngay ›',
          onPress: () => {
            setActivePopup('none');
            router.push('/(tabs)/lessons');
          },
        });
      } else {
        list.push({
          id: 'daily-done',
          icon: '🎉',
          title: 'Hoàn thành mục tiêu ngày!',
          body: `Tuyệt vời! Bé đã đạt ${summary.dailyGoal.completed}/${summary.dailyGoal.target} bài hôm nay.`,
          tone: 'success',
          ctaLabel: 'Chơi game ›',
          onPress: () => {
            setActivePopup('none');
            router.push('/(tabs)/games');
          },
        });
      }

      if (!summary.studiedToday && summary.streakDays > 0) {
        list.push({
          id: 'streak-keep',
          icon: '🔥',
          title: `Giữ chuỗi ${summary.streakDays} ngày học!`,
          body: 'Hôm nay bé chưa học bài nào — làm 1 bài để không bị mất chuỗi nhé.',
          tone: 'warning',
          ctaLabel: 'Vào học ›',
          onPress: () => {
            setActivePopup('none');
            router.push('/(tabs)/lessons');
          },
        });
      }
    }

    list.push({
      id: 'star-tip',
      icon: '⭐',
      title: 'Mẹo đạt 3 sao vàng',
      body: 'Hoàn thành bài học với từ 85% điểm trở lên để đạt 3 sao và mở khóa thành tích đặc biệt!',
      tone: 'info',
    });

    return list;
  }, [unreadCount, summary, loadMessages]);

  const notifAlertCount =
    (unreadCount > 0 ? 1 : 0) +
    (summary && !summary.dailyGoal.reached ? 1 : 0) +
    (summary && !summary.studiedToday && summary.streakDays > 0 ? 1 : 0);

  const popupWidth = Math.min(370, winWidth - 24);
  const chatPopupHeight = Math.min(470, Math.max(320, winHeight - 190));
  const notifPopupMaxHeight = Math.min(410, Math.max(260, winHeight - 190));

  return (
    <>
      {activePopup !== 'none' ? (
        <Pressable
          onPress={() => setActivePopup('none')}
          accessibilityLabel="Thu nhỏ hộp thoại"
          style={styles.outsideBackdrop}
        />
      ) : null}

      {/* POPUP THÔNG BÁO & NHẮC NHỞ HỌC TẬP (GÓC PHẢI) */}
      {notifOpen ? (
        <View
          style={[
            styles.popupCard,
            SHADOWS.lg,
            { width: popupWidth, maxHeight: notifPopupMaxHeight },
          ]}
        >
          <View style={styles.popupHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.popupTitle}>🔔 Thông báo &amp; Nhắc nhở</Text>
              <Text style={styles.popupSub}>Theo dõi mục tiêu học tập mỗi ngày</Text>
            </View>
            <Pressable
              onPress={() => setActivePopup('none')}
              style={styles.popupCloseBtn}
              accessibilityRole="button"
            >
              <Text style={styles.popupCloseText}>✕</Text>
            </Pressable>
          </View>

          <ScrollView
            style={{ flexGrow: 0 }}
            contentContainerStyle={styles.notifListContent}
            showsVerticalScrollIndicator={false}
          >
            {reminders.map((item) => {
              const cardColors =
                item.tone === 'warning'
                  ? { bg: COLORS.warningLight, border: ACCENT_THEMES.orange.border, title: COLORS.warningText }
                  : item.tone === 'success'
                    ? { bg: ACCENT_THEMES.green.cardBg, border: ACCENT_THEMES.green.border, title: ACCENT_THEMES.green.text }
                    : { bg: COLORS.infoLight, border: ACCENT_THEMES.blue.border, title: COLORS.infoText };

              return (
                <Pressable
                  key={item.id}
                  disabled={!item.onPress}
                  onPress={item.onPress}
                  style={({ pressed }) => [
                    styles.notifItem,
                    { backgroundColor: cardColors.bg, borderColor: cardColors.border },
                    pressed && item.onPress && styles.pressed,
                  ]}
                >
                  <Text style={styles.notifIcon}>{item.icon}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.notifTitle, { color: cardColors.title }]}>
                      {item.title}
                    </Text>
                    <Text style={styles.notifBody}>{item.body}</Text>
                    {item.ctaLabel ? (
                      <Text style={styles.notifCta}>{item.ctaLabel}</Text>
                    ) : null}
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      ) : null}

      {/* POPUP CHAT NHỎ GỌN GÓC PHẢI */}
      {chatOpen ? (
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={[
            styles.popupCard,
            SHADOWS.lg,
            { width: popupWidth, height: chatPopupHeight },
          ]}
        >
          {/* HEADER */}
          <View style={styles.popupHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.popupTitle}>💬 Hỗ trợ &amp; Báo lỗi</Text>
              <Text style={styles.popupSub}>● Tự động cập nhật • Kèm ảnh màn hình</Text>
            </View>
            <Pressable
              onPress={() => void loadMessages(true)}
              style={styles.popupIconBtn}
              accessibilityRole="button"
              accessibilityLabel="Làm mới tin nhắn"
            >
              <Text style={styles.popupRefreshText}>↻</Text>
            </Pressable>
            <Pressable
              onPress={() => setActivePopup('none')}
              style={styles.popupCloseBtn}
              accessibilityRole="button"
              accessibilityLabel="Thu gọn chat"
            >
              <Text style={styles.popupCloseText}>✕</Text>
            </Pressable>
          </View>

          {error ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorBannerText}>{error}</Text>
            </View>
          ) : null}

          {/* MESSAGES */}
          {loading ? (
            <View style={styles.centerBox}>
              <ActivityIndicator size="small" color={COLORS.primary} />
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
                  <Text style={styles.emptyTitle}>Bé cần hỗ trợ gì không?</Text>
                  <Text style={styles.emptySub}>
                    Nhắn tin hoặc bấm 📷 để gửi ảnh chụp màn hình cho Admin.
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
                  const isRecalled = msg.message === RECALLED_TEXT;
                  const webContextProps =
                    Platform.OS === 'web' && isStudent
                      ? {
                          onContextMenu: (e: any) => {
                            e?.preventDefault?.();
                            handleOpenMsgMenu(msg);
                          },
                        }
                      : {};

                  return (
                    <View
                      key={msg.id}
                      style={[
                        styles.msgRow,
                        isStudent ? styles.msgRowRight : styles.msgRowLeft,
                      ]}
                    >
                      <Pressable
                        onLongPress={() => handleOpenMsgMenu(msg)}
                        delayLongPress={350}
                        {...webContextProps}
                        style={[
                          styles.msgBubble,
                          isStudent ? styles.msgBubbleStudent : styles.msgBubbleAdmin,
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
                              isRecalled && styles.recalledText,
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
                      </Pressable>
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
                <Text style={styles.previewLabel} numberOfLines={1}>
                  Đã đính kèm ảnh màn hình
                </Text>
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
                placeholder="Nhập câu hỏi hoặc lỗi..."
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
      ) : null}

      {/* FLOATING DOCK: CHUÔNG THÔNG BÁO + BONG BÓNG CHAT */}
      <View style={styles.floatingDock} pointerEvents="box-none">
        <Pressable
          onPress={handleToggleNotifications}
          accessibilityRole="button"
          accessibilityLabel="Thông báo và nhắc nhở học tập"
          style={({ pressed }) => [
            styles.bellBtn,
            notifOpen && styles.dockBtnActive,
            SHADOWS.lg,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.bubbleIcon}>🔔</Text>
          {notifAlertCount > 0 ? (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadText}>{notifAlertCount}</Text>
            </View>
          ) : null}
        </Pressable>

        <Pressable
          onPress={handleToggleChat}
          accessibilityRole="button"
          accessibilityLabel="Chat hỗ trợ với Admin"
          style={({ pressed }) => [
            styles.bubbleBtn,
            chatOpen && styles.dockBtnActive,
            SHADOWS.lg,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.bubbleIcon}>{chatOpen ? '✕' : '💬'}</Text>
          {unreadCount > 0 ? (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadText}>
                {unreadCount > 9 ? '9+' : unreadCount}
              </Text>
            </View>
          ) : null}
        </Pressable>
      </View>

      {/* CONTEXT ACTION MENU (RIGHT-CLICK / LONG-PRESS) */}
      <Modal
        visible={Boolean(actionTarget)}
        transparent
        animationType="fade"
        onRequestClose={() => setActionTarget(null)}
      >
        <View style={styles.actionBackdrop}>
          <Pressable
            style={styles.actionOverlayClose}
            onPress={() => setActionTarget(null)}
          />
          <View style={[styles.actionCard, SHADOWS.lg]}>
            <Text style={styles.actionTitle}>Thao tác tin nhắn</Text>
            {actionTarget?.message !== RECALLED_TEXT ? (
              <>
                <Pressable
                  disabled={actionBusy}
                  onPress={() => {
                    if (!actionTarget) return;
                    setEditingMsg(actionTarget);
                    setEditDraft(actionTarget.message || '');
                    setActionTarget(null);
                  }}
                  style={styles.actionItem}
                >
                  <Text style={styles.actionItemText}>✏️ Sửa tin nhắn</Text>
                </Pressable>
                <Pressable
                  disabled={actionBusy}
                  onPress={() => void handleRecallMsg()}
                  style={styles.actionItem}
                >
                  <Text style={styles.actionItemText}>↩️ Thu hồi tin nhắn</Text>
                </Pressable>
              </>
            ) : null}
            <Pressable
              disabled={actionBusy}
              onPress={() => void handleDeleteMsg()}
              style={[styles.actionItem, styles.actionItemDanger]}
            >
              <Text style={styles.actionDangerText}>🗑️ Xóa tin nhắn</Text>
            </Pressable>
            <Pressable
              onPress={() => setActionTarget(null)}
              style={styles.actionCancel}
            >
              <Text style={styles.actionCancelText}>Đóng</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* EDIT MESSAGE MODAL */}
      <Modal
        visible={Boolean(editingMsg)}
        transparent
        animationType="fade"
        onRequestClose={() => setEditingMsg(null)}
      >
        <View style={styles.actionBackdrop}>
          <View style={[styles.actionCard, SHADOWS.lg]}>
            <Text style={styles.actionTitle}>✏️ Sửa tin nhắn</Text>
            <TextInput
              value={editDraft}
              onChangeText={setEditDraft}
              multiline
              maxLength={2000}
              style={styles.editInput}
              placeholder="Nhập nội dung mới..."
            />
            <View style={styles.editActions}>
              <Pressable
                style={styles.editCancelBtn}
                onPress={() => setEditingMsg(null)}
              >
                <Text style={styles.actionCancelText}>Hủy</Text>
              </Pressable>
              <Pressable
                disabled={actionBusy || !editDraft.trim()}
                style={[styles.editSaveBtn, (!editDraft.trim() || actionBusy) && styles.sendBtnDisabled]}
                onPress={() => void handleSaveEditMsg()}
              >
                <Text style={styles.sendBtnText}>{actionBusy ? '...' : 'Lưu'}</Text>
              </Pressable>
            </View>
          </View>
        </View>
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
  pressed: { opacity: 0.85 },
  recalledText: { fontStyle: 'italic', opacity: 0.78 },
  actionBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  actionOverlayClose: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  actionCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  actionTitle: {
    ...TYPOGRAPHY.title,
    color: COLORS.textHeading,
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },
  actionItem: {
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.border,
  },
  actionItemText: {
    ...TYPOGRAPHY.label,
    color: COLORS.textHeading,
    fontWeight: '700',
  },
  actionItemDanger: {
    backgroundColor: COLORS.dangerLight,
    borderColor: COLORS.borderDanger,
  },
  actionDangerText: {
    ...TYPOGRAPHY.label,
    color: COLORS.dangerText,
    fontWeight: '700',
  },
  actionCancel: {
    paddingVertical: SPACING.sm,
    alignItems: 'center',
  },
  actionCancelText: {
    ...TYPOGRAPHY.label,
    color: COLORS.textSecondary,
    fontWeight: '700',
  },
  editInput: {
    minHeight: 84,
    borderWidth: BORDERS.control,
    borderColor: COLORS.borderStrong,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    ...TYPOGRAPHY.body,
    color: COLORS.text,
    backgroundColor: COLORS.inputBackground,
  },
  editActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  editCancelBtn: {
    flex: 1,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.pill,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
  },
  editSaveBtn: {
    flex: 1,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.pill,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
  },
  outsideBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'transparent',
    zIndex: 998,
  },
  floatingDock: {
    position: 'absolute',
    right: 16,
    bottom: 84,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    zIndex: 1000,
  },
  bellBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.warning,
    borderWidth: 2,
    borderColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubbleBtn: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: COLORS.primary,
    borderWidth: 2,
    borderColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dockBtnActive: {
    borderColor: COLORS.textHeading,
    transform: [{ scale: 0.96 }],
  },
  bubbleIcon: {
    fontSize: 22,
    color: COLORS.white,
    fontWeight: '800',
  },
  unreadBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.danger,
    borderWidth: 2,
    borderColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  unreadText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '800',
  },
  popupCard: {
    position: 'absolute',
    right: 16,
    bottom: 148,
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.border,
    overflow: 'hidden',
    zIndex: 999,
  },
  popupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderBottomWidth: BORDERS.thin,
    borderBottomColor: COLORS.border,
    gap: SPACING.xs,
  },
  popupTitle: {
    ...TYPOGRAPHY.label,
    color: COLORS.textHeading,
    fontWeight: '800',
  },
  popupSub: {
    ...TYPOGRAPHY.caption,
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  popupIconBtn: {
    width: 32,
    height: 32,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  popupRefreshText: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textBrand,
  },
  popupCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  popupCloseText: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textHeading,
  },
  notifListContent: {
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  notifItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
    borderWidth: BORDERS.thin,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.sm,
  },
  notifIcon: {
    fontSize: 20,
    marginTop: 2,
  },
  notifTitle: {
    ...TYPOGRAPHY.caption,
    fontWeight: '800',
    marginBottom: 2,
  },
  notifBody: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  notifCta: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textBrand,
    fontWeight: '800',
    marginTop: 4,
  },
  errorBanner: {
    backgroundColor: COLORS.dangerLight,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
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
    gap: SPACING.sm,
  },
  loadingText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  messagesScroll: {
    flex: 1,
  },
  messagesContent: {
    padding: SPACING.md,
    gap: SPACING.sm,
    flexGrow: 1,
  },
  emptyBox: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.border,
    padding: SPACING.md,
    alignItems: 'center',
    gap: SPACING.xs,
  },
  emptyIcon: {
    fontSize: 30,
  },
  emptyTitle: {
    ...TYPOGRAPHY.label,
    color: COLORS.textHeading,
    fontWeight: '800',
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
    marginTop: SPACING.xs,
  },
  starterChip: {
    backgroundColor: ACCENT_THEMES.blue.badgeBg,
    borderColor: ACCENT_THEMES.blue.border,
    borderWidth: BORDERS.thin,
    borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
  },
  starterText: {
    ...TYPOGRAPHY.caption,
    fontSize: 11,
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
    maxWidth: '85%',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.sm,
    gap: 4,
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
    fontSize: 10,
    fontWeight: '700',
  },
  msgMetaStudent: {
    color: 'rgba(255,255,255,0.85)',
  },
  msgMetaAdmin: {
    color: COLORS.textSecondary,
  },
  msgText: {
    ...TYPOGRAPHY.caption,
    fontSize: 13,
  },
  msgTextStudent: {
    color: COLORS.white,
  },
  msgTextAdmin: {
    color: COLORS.textHeading,
  },
  msgImageWrap: {
    marginTop: 4,
    gap: 2,
  },
  msgImage: {
    width: 180,
    height: 120,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: COLORS.surfaceMuted,
  },
  zoomHint: {
    fontSize: 10,
  },
  inputContainer: {
    backgroundColor: COLORS.surface,
    borderTopWidth: BORDERS.thin,
    borderTopColor: COLORS.border,
    padding: SPACING.sm,
    gap: SPACING.xs,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceMuted,
    borderRadius: BORDER_RADIUS.sm,
    padding: 4,
    gap: SPACING.xs,
  },
  previewThumb: {
    width: 36,
    height: 36,
    borderRadius: BORDER_RADIUS.sm,
  },
  previewLabel: {
    flex: 1,
    ...TYPOGRAPHY.caption,
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  removeImgBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.dangerLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeImgText: {
    color: COLORS.dangerText,
    fontSize: 12,
    fontWeight: '800',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: SPACING.xs,
  },
  attachBtn: {
    width: 38,
    height: 38,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  attachBtnText: {
    fontSize: 18,
  },
  textInput: {
    flex: 1,
    minHeight: 38,
    maxHeight: 86,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: BORDERS.thin,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 6,
    ...TYPOGRAPHY.caption,
    fontSize: 13,
    color: COLORS.textHeading,
  },
  sendBtn: {
    height: 38,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: {
    opacity: 0.5,
  },
  sendBtnText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '800',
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

import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { requestOpenRouterReply } from './openrouter';

type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
};

const AI_TYPING_MESSAGE = 'AI is typing...';
const AI_ERROR_MESSAGE = 'Sorry, I could not get a response. Please try again.';

function replacePendingAssistantMessage(
  prev: ChatMessage[],
  nextContent: string,
): ChatMessage[] {
  const updated = [...prev];
  const last = updated[updated.length - 1];

  if (last?.role === 'assistant' && last.content === AI_TYPING_MESSAGE) {
    updated[updated.length - 1] = {
      role: 'assistant',
      content: nextContent,
    };
    return updated;
  }

  return [...updated, { role: 'assistant', content: nextContent }];
}

export default function App() {
  // Stores the full chat history.
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  // Stores the current text input value.
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const listRef = useRef<FlatList<ChatMessage>>(null);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || loading) {
      return;
    }

    // Add user message immediately for responsive UI.
    const userMessage: ChatMessage = { role: 'user', content: text };
    const requestMessages = [...messages, userMessage];
    setMessages([
      ...requestMessages,
      { role: 'assistant', content: AI_TYPING_MESSAGE },
    ]);
    setInput('');
    setLoading(true);

    try {
      const aiContent = await requestOpenRouterReply(requestMessages);

      // Replace temporary typing bubble with actual assistant reply.
      setMessages((prev) => replacePendingAssistantMessage(prev, aiContent));
    } catch (error) {
      // Logs runtime/network errors for debugging.
      console.log('Request failed:', error);
      setMessages((prev) =>
        replacePendingAssistantMessage(prev, AI_ERROR_MESSAGE),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaProvider style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.chatCard}>
          <Text style={styles.title}>Qwen Chat</Text>

          <FlatList
            ref={listRef}
            data={messages}
            keyExtractor={(_, index) => index.toString()}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => (
              <View
                style={[
                  styles.messageBubble,
                  item.role === 'user' ? styles.userBubble : styles.aiBubble,
                ]}
              >
                <Text style={styles.roleText}>
                  {item.role === 'user' ? 'You' : 'AI'}
                </Text>
                <Text style={styles.messageText}>{item.content}</Text>
              </View>
            )}
            onContentSizeChange={() =>
              listRef.current?.scrollToEnd({ animated: true })
            }
            onLayout={() => listRef.current?.scrollToEnd({ animated: true })}
          />

          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              value={input}
              onChangeText={setInput}
              placeholder="Type your message..."
              placeholderTextColor="#9ca3af"
              editable={!loading}
            />
            <TouchableOpacity
              style={[styles.sendButton, loading && styles.sendButtonDisabled]}
              onPress={handleSend}
              disabled={loading}
            >
              <Text style={styles.sendButtonText}>
                {loading ? '...' : 'Send'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
        <StatusBar style="auto" />
      </KeyboardAvoidingView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    paddingTop: 26,
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: Platform.OS === 'ios' ? 10 : 14,
  },
  chatCard: {
    flex: 1,
    borderRadius: 18,
    overflow: 'hidden',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: 0.2,
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 10,
    fontFamily: Platform.select({
      ios: 'Avenir Next',
      android: 'sans-serif-medium',
      default: 'System',
    }),
  },
  listContent: {
    paddingHorizontal: 14,
    paddingBottom: 16,
  },
  messageBubble: {
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginVertical: 6,
    maxWidth: '90%',
  },
  userBubble: {
    backgroundColor: '#dbeafe',
    alignSelf: 'flex-start',
  },
  aiBubble: {
    backgroundColor: '#e5e7eb',
    alignSelf: 'flex-start',
  },
  roleText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 4,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
    color: '#111827',
    fontFamily: Platform.select({
      ios: 'Avenir Next',
      android: 'sans-serif',
      default: 'System',
    }),
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: Platform.OS === 'ios' ? 18 : 12,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: '#fff',
    fontFamily: Platform.select({
      ios: 'Avenir Next',
      android: 'sans-serif',
      default: 'System',
    }),
  },
  sendButton: {
    backgroundColor: '#2563eb',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
  },
  sendButtonDisabled: {
    opacity: 0.6,
  },
  sendButtonText: {
    color: '#fff',
    fontWeight: '700',
  },
});

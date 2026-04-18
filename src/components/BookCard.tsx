import { View, Text, Pressable, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import type { Book } from '../types/book.types';

interface Props {
  book: Book;
  onToggle: (book: Book) => void;
  onDelete: (id: string, title: string) => void;
}

export function BookCard({ book, onToggle, onDelete }: Props) {
  const handleDelete = () => {
    // Alert.alert is the mobile version of window.confirm
    Alert.alert(
      'Delete book',
      `Remove "${book.title}" from your list?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => onDelete(book._id, book.title) },
      ]
    );
  };

  return (
    // View is the mobile equivalent of div
    <View style={styles.card}>
      {/* Pressable is like a button — gives press feedback */}
      <Pressable onPress={() => onToggle(book)} style={styles.checkBtn}>
        <Ionicons
          name={book.read ? 'checkmark-circle' : 'ellipse-outline'}
          size={24}
          color={book.read ? Colors.primary : Colors.border}
        />
      </Pressable>

      <View style={styles.info}>
        {/* Text is the ONLY way to render text in React Native — no bare strings */}
        <Text style={[styles.title, book.read && styles.titleRead]} numberOfLines={1}>
          {book.title}
        </Text>
        <Text style={styles.meta}>
          {book.author}{book.year ? ` · ${book.year}` : ''}
        </Text>
      </View>

      <View style={styles.right}>
        <View style={[styles.badge, book.read ? styles.badgeRead : styles.badgeUnread]}>
          <Text style={[styles.badgeText, book.read ? styles.badgeTextRead : styles.badgeTextUnread]}>
            {book.read ? 'read' : 'to read'}
          </Text>
        </View>
        <Pressable onPress={handleDelete} style={styles.deleteBtn}>
          <Ionicons name="trash-outline" size={18} color={Colors.danger} />
        </Pressable>
      </View>
    </View>
  );
}

// StyleSheet.create is like writing CSS as a JS object
// It's optimized by React Native — always use it instead of inline styles
const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',      // like display: flex; flex-direction: row
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.border,
    gap: 12,
  },
  checkBtn: {
    padding: 2,
  },
  info: {
    flex: 1,                   // like flex: 1 in CSS — takes remaining space
    minWidth: 0,
  },
  title: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1e293b',
    marginBottom: 2,
  },
  titleRead: {
    textDecorationLine: 'line-through',  // CSS text-decoration: line-through
    color: Colors.textMuted,
  },
  meta: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 0,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 0.5,
  },
  badgeRead: {
    backgroundColor: '#dbeafe',
    borderColor: '#93c5fd',
  },
  badgeUnread: {
    backgroundColor: '#f1f5f9',
    borderColor: '#cbd5e1',
  },
  badgeText: {
    fontSize: 11,
  },
  badgeTextRead: { color: Colors.primaryDark },
  badgeTextUnread: { color: Colors.textMuted },
  deleteBtn: { padding: 4 },
});
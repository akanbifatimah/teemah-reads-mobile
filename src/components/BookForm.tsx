import { useState } from 'react';
import { View, TextInput, Pressable, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { Colors } from '../../constants/colors';

interface Props {
  onAdd: (title: string, author: string, year?: number) => Promise<boolean>;
}

export function BookForm({ onAdd }: Props) {
  const [title, setTitle]     = useState('');
  const [author, setAuthor]   = useState('');
  const [year, setYear]       = useState('');
  const [loading, setLoading] = useState(false);

  const handleAdd = async () => {
    if (!title.trim() || !author.trim()) return;
    setLoading(true);
    const ok = await onAdd(title.trim(), author.trim(), year ? parseInt(year) : undefined);
    if (ok) { setTitle(''); setAuthor(''); setYear(''); }
    setLoading(false);
  };

  return (
    <View style={styles.container}>
      {/* TextInput is the mobile equivalent of <input> */}
      <TextInput
        style={styles.input}
        placeholder="Title *"
        placeholderTextColor={Colors.textMuted}
        value={title}
        onChangeText={setTitle}   // onChangeText gives the string directly, not an event
      />
      <TextInput
        style={styles.input}
        placeholder="Author *"
        placeholderTextColor={Colors.textMuted}
        value={author}
        onChangeText={setAuthor}
      />
      <TextInput
        style={[styles.input, styles.yearInput]}
        placeholder="Year"
        placeholderTextColor={Colors.textMuted}
        value={year}
        onChangeText={setYear}
        keyboardType="numeric"   // shows number keyboard on mobile
        maxLength={4}
      />
      <Pressable
        style={[styles.btn, (!title.trim() || !author.trim()) && styles.btnDisabled]}
        onPress={handleAdd}
        disabled={loading || !title.trim() || !author.trim()}
      >
        {loading
          ? <ActivityIndicator color="#fff" size="small" />
          : <Text style={styles.btnText}>+ Add book</Text>
        }
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 10 },
  input: {
    height: 44,
    borderWidth: 0.5,
    borderColor: Colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 14,
    color: '#1e293b',
    backgroundColor: Colors.white,
  },
  yearInput: { width: 100 },
  btn: {
    height: 44,
    backgroundColor: Colors.primary,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnDisabled: { opacity: 0.5 },
  btnText: { color: '#fff', fontWeight: '600', fontSize: 14 },
});
import { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../src/hooks/useAuth";
import { useBooks } from "../src/hooks/useBooks";
import { BookCard } from "../src/components/BookCard";
import { BookForm } from "../src/components/BookForm";
import { Colors } from "../constants/colors";
import { useToast } from "../src/hooks/useToast";
import { Toast } from "../src/components/Toast";

export default function BooksScreen() {
  const [email, setEmail] = useState("");
  const [showForm, setShowForm] = useState(false);
  const { toast, show } = useToast();
  const { logout } = useAuth();
  const { books, loading, error, addBook, toggleRead, deleteBook, refetch } =
    useBooks(true);

  // Load the email from storage when screen mounts
  useEffect(() => {
    AsyncStorage.getItem("email").then((e) => {
      if (e) setEmail(e);
    });
  }, []);

  const handleLogout = async () => {
    await logout();
    router.replace("/"); // go back to login screen
  };

  const handleAdd = async (title: string, author: string, year?: number) => {
    const ok = await addBook(title, author, year);
    if (ok) {
      show(`"${title}" added!`, "success");

      setShowForm(false);
    } else {
      show(error || "Failed to add book", "error");
    }
    return ok;
  };

  const handleDelete = async (id: string, title: string) => {
    const ok = await deleteBook(id);

    show(
      ok ? `"${title}" deleted` : "Failed to delete",
      ok ? "success" : "error",
    );
  };

  const handleToggle = async (book: any) => {
    await toggleRead(book);
    show(
      book.read ? `"${book.title}" marked unread` : `"${book.title}" read!`,
      "success",
    );
  };

  const readCount = books.filter((b) => b.read).length;
  const initials = email.slice(0, 2).toUpperCase();

  return (
    <View style={styles.root}>
      <Toast
        message={toast.message}
        type={toast.type}
        visible={toast.visible}
      />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.logoBox}>
            <Ionicons name="book" size={20} color="#fff" />
          </View>
          <View>
            <Text style={styles.headerTitle}>BookShelf</Text>
            <Text style={styles.headerEmail} numberOfLines={1}>
              {email}
            </Text>
          </View>
        </View>
        <View style={styles.headerRight}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Pressable onPress={handleLogout} style={styles.logoutBtn}>
            <Ionicons
              name="log-out-outline"
              size={20}
              color={Colors.textMuted}
            />
          </Pressable>
        </View>
      </View>

      {/* Stats */}
      <View style={styles.stats}>
        {[
          { label: "Total", n: books.length, color: Colors.primary },
          { label: "To read", n: books.length - readCount, color: "#7c3aed" },
          { label: "Read", n: readCount, color: "#059669" },
        ].map(({ label, n, color }) => (
          <View key={label} style={styles.statCard}>
            <Text style={[styles.statNum, { color }]}>{n}</Text>
            <Text style={styles.statLabel}>{label}</Text>
          </View>
        ))}
      </View>

      {/* Add book toggle */}
      <Pressable
        style={styles.addToggle}
        onPress={() => setShowForm((f) => !f)}
      >
        <Ionicons
          name={showForm ? "close" : "add"}
          size={20}
          color={Colors.primary}
        />
        <Text style={styles.addToggleText}>
          {showForm ? "Cancel" : "Add a book"}
        </Text>
      </Pressable>

      {/* Add form — only shown when toggled */}
      {showForm && (
        <View style={styles.formCard}>
          <BookForm onAdd={handleAdd} />
        </View>
      )}

      {/* Error */}
      {error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      {/* Book list — FlatList is like map() but optimized for long lists */}
      {/* It only renders items currently visible on screen */}
      <FlatList
        data={books}
        keyExtractor={(item) => item._id} // unique key for each item
        renderItem={({ item }) => (
          <BookCard
            book={item}
            onToggle={handleToggle}
            onDelete={handleDelete}
          />
        )}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        // RefreshControl adds pull-to-refresh (that native gesture users expect)
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={refetch}
            colors={[Colors.primary]}
          />
        }
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator
              color={Colors.primary}
              style={{ marginTop: 40 }}
            />
          ) : (
            <View style={styles.empty}>
              <Ionicons name="book-outline" size={48} color={Colors.border} />
              <Text style={styles.emptyText}>No books yet.</Text>
              <Text style={styles.emptySubText}>
                Tap "Add a book" to get started.
              </Text>
            </View>
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 60, // safe area for notch/status bar
    paddingBottom: 16,
    backgroundColor: Colors.white,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.border,
  },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  logoBox: { backgroundColor: Colors.primary, borderRadius: 8, padding: 6 },
  headerTitle: { fontSize: 16, fontWeight: "600", color: Colors.text },
  headerEmail: { fontSize: 11, color: Colors.textMuted, maxWidth: 160 },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#dbeafe",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 12, fontWeight: "600", color: Colors.primaryDark },
  logoutBtn: { padding: 4 },
  stats: {
    flexDirection: "row",
    gap: 10,
    padding: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 14,
    borderWidth: 0.5,
    borderColor: Colors.border,
    alignItems: "center",
  },
  statNum: { fontSize: 22, fontWeight: "700" },
  statLabel: { fontSize: 11, color: Colors.textMuted, marginTop: 2 },
  addToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 12,
    backgroundColor: Colors.white,
    borderRadius: 10,
    borderWidth: 0.5,
    borderColor: Colors.border,
  },
  addToggleText: { color: Colors.primary, fontWeight: "500", fontSize: 14 },
  formCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    borderWidth: 0.5,
    borderColor: Colors.border,
  },
  errorBox: {
    marginHorizontal: 16,
    marginBottom: 8,
    backgroundColor: "#fef2f2",
    borderRadius: 8,
    padding: 10,
  },
  errorText: { color: Colors.danger, fontSize: 13 },
  list: { flex: 1 },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  empty: { alignItems: "center", paddingTop: 60, gap: 8 },
  emptyText: { fontSize: 16, color: Colors.textMuted, fontWeight: "500" },
  emptySubText: { fontSize: 13, color: Colors.border },
});

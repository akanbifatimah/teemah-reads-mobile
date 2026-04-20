import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../src/hooks/useAuth";
import { Colors } from "../constants/colors";
import { useToast } from "../src/hooks/useToast";
import { Toast } from "../src/components/Toast";

export default function AuthScreen() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [localError, setLocalError] = useState("");
  const { toast, show } = useToast();

  const { login, register, loading, error } = useAuth();

  const handleSubmit = async () => {
    setLocalError("");

    // Client-side validation before hitting the API
    if (!email || !password) {
      setLocalError("All fields are required");
      return;
    }
    if (mode === "register" && password.length < 8) {
      setLocalError("Password must be at least 8 characters");
      return;
    }
    if (mode === "register" && password !== confirm) {
      setLocalError("Passwords do not match");
      return;
    }

    const ok =
      mode === "login"
        ? await login(email, password)
        : await register(email, password);

    if (ok) {
      show(mode === "login" ? "Welcome back!" : "Account created!", "success");

      // router.replace replaces the current screen — user can't go back to login
      router.replace("/books");
    } else {
      show(error || "Something went wrong", "error");
    }
  };

  const displayError = localError || error;

  return (
    // KeyboardAvoidingView pushes content up when keyboard appears
    // Platform.OS checks if we're on iOS or Android
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <Toast
        message={toast.message}
        type={toast.type}
        visible={toast.visible}
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        {/* Logo */}
        <View style={styles.logoWrap}>
          <View style={styles.logoBox}>
            <Ionicons name="book" size={36} color="#fff" />
          </View>
          <Text style={styles.appName}>BookShelf</Text>
          <Text style={styles.appSub}>Your personal reading tracker</Text>
        </View>

        {/* Tab switcher */}
        <View style={styles.tabs}>
          {(["login", "register"] as const).map((m) => (
            <Pressable
              key={m}
              style={[styles.tab, mode === m && styles.tabActive]}
              onPress={() => {
                setMode(m);
                setLocalError("");
              }}
            >
              <Text
                style={[styles.tabText, mode === m && styles.tabTextActive]}
              >
                {m === "login" ? "Sign in" : "Register"}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>
            {mode === "login" ? "Welcome back" : "Create account"}
          </Text>

          {/* Error message */}
          {displayError ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{displayError}</Text>
            </View>
          ) : null}

          {/* Email */}
          <View style={styles.inputWrap}>
            <Ionicons
              name="mail-outline"
              size={18}
              color={Colors.textMuted}
              style={styles.inputIcon}
            />
            <TextInput
              style={styles.input}
              underlineColorAndroid="transparent"
              placeholder="Email addresses"
              placeholderTextColor={Colors.textMuted}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none" // prevents auto-capitalizing emails
              autoCorrect={false}
            />
          </View>

          {/* Password */}
          <View style={styles.inputWrap}>
            <Ionicons
              name="lock-closed-outline"
              size={18}
              color={Colors.textMuted}
              style={styles.inputIcon}
            />
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="Password"
              placeholderTextColor={Colors.textMuted}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPass} // hides password characters
            />
            <Pressable
              onPress={() => setShowPass((p) => !p)}
              style={{ padding: 4 }}
            >
              <Ionicons
                name={showPass ? "eye-off-outline" : "eye-outline"}
                size={18}
                color={Colors.textMuted}
              />
            </Pressable>
          </View>

          {/* Confirm password — only shown on register */}
          {mode === "register" && (
            <View style={styles.inputWrap}>
              <Ionicons
                name="lock-closed-outline"
                size={18}
                color={Colors.textMuted}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder="Confirm password"
                placeholderTextColor={Colors.textMuted}
                value={confirm}
                onChangeText={setConfirm}
                secureTextEntry
              />
            </View>
          )}

          <Pressable
            style={styles.btn}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.btnText}>
                {mode === "login" ? "Sign in" : "Create account"}
              </Text>
            )}
          </Pressable>

          {/* Switch mode link */}
          <View style={styles.switchRow}>
            <Text style={styles.switchText}>
              {mode === "login"
                ? "Don't have an account? "
                : "Already have an account? "}
            </Text>
            <Pressable
              onPress={() => {
                setMode(mode === "login" ? "register" : "login");
                setLocalError("");
              }}
            >
              <Text style={styles.switchLink}>
                {mode === "login" ? "Register" : "Sign in"}
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  scroll: { flexGrow: 1, justifyContent: "center", padding: 24 },
  logoWrap: { alignItems: "center", marginBottom: 32 },
  logoBox: {
    backgroundColor: Colors.primary,
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
  },
  appName: { fontSize: 24, fontWeight: "700", color: Colors.text },
  appSub: { fontSize: 13, color: Colors.textMuted, marginTop: 4 },
  tabs: {
    flexDirection: "row",
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 16,
    borderWidth: 0.5,
    borderColor: Colors.border,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    backgroundColor: "#dbeafe",
  },
  tabActive: { backgroundColor: Colors.primary },
  tabText: { fontSize: 14, color: Colors.textMuted, fontWeight: "500" },
  tabTextActive: { color: "#fff" },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 24,
    borderWidth: 0.5,
    borderColor: Colors.border,
  },
  heading: {
    fontSize: 20,
    fontWeight: "600",
    color: Colors.text,
    marginBottom: 20,
  },
  errorBox: {
    backgroundColor: "#fef2f2",
    borderRadius: 8,
    borderWidth: 0.5,
    borderColor: "#fca5a5",
    padding: 12,
    marginBottom: 14,
  },
  errorText: { color: Colors.danger, fontSize: 13 },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 0.5,
    borderColor: Colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    marginBottom: 12,
    backgroundColor: Colors.background,
    height: 48,
  },
  inputIcon: { marginRight: 8 },
  input: { flex: 1, fontSize: 14, color: "#1e293b" },
  btn: {
    backgroundColor: Colors.primary,
    borderRadius: 10,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  btnText: { color: "#fff", fontSize: 15, fontWeight: "600" },
  switchRow: { flexDirection: "row", justifyContent: "center", marginTop: 20 },
  switchText: { fontSize: 13, color: Colors.textMuted },
  switchLink: { fontSize: 13, color: Colors.primary, fontWeight: "600" },
});

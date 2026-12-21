import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "./src/theme";
import { ROLES, type RoleKey } from "./src/roles";

function Login() {
  const { t, m } = useTheme();
  const insets = useSafeAreaInsets();
  const [role, setRole] = useState<RoleKey | null>(null);
  const current = ROLES.find((r) => r.key === role);

  return (
    <View style={{ flex: 1, backgroundColor: t.color.bg }}>
      <View
        style={{
          backgroundColor: t.color["accent-600"],
          paddingTop: insets.top + t.space["4"],
          paddingBottom: t.space["6"],
          paddingHorizontal: t.space["4"],
        }}
      >
        <View
          style={{
            width: 44,
            height: 44,
            borderRadius: t.radius.md as number,
            backgroundColor: t.color["on-accent"],
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ color: t.color["accent-600"], fontSize: m.type.scale[1], fontWeight: "700" }}>C</Text>
        </View>
        <Text style={{ color: t.color["on-accent"], fontSize: m.type.scale[2], fontWeight: "700", letterSpacing: 1, marginTop: t.space["3"] }}>
          CLEANSEA
        </Text>
        <Text style={{ color: t.color["on-accent"], fontSize: m.type.scale[9] }}>Operational workspace</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: t.space["4"], gap: t.space["3"] }}>
        <Text style={{ color: t.color.text, fontSize: m.type.scale[5], fontWeight: "700" }}>Entrar</Text>
        <Text style={{ color: t.color["text-muted"], fontSize: m.type.scale[9] }}>
          Demonstração com dados simulados. Escolha um perfil.
        </Text>
        {ROLES.map((r) => {
          const selected = r.key === role;
          return (
            <Pressable
              key={r.key}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => setRole(r.key)}
              style={[
                styles.card,
                {
                  minHeight: 60,
                  borderRadius: t.radius.md as number,
                  borderColor: selected ? t.color["accent-600"] : t.color.divider,
                  backgroundColor: selected ? t.color["tag-accent-bg"] : t.color.bg,
                  padding: t.space["3"],
                  gap: t.space["3"],
                },
              ]}
            >
              <View style={[styles.avatar, { backgroundColor: t.color["accent-100"] }]}>
                <Text style={{ color: t.color["accent-700"], fontWeight: "700" }}>{r.name[0]}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: t.color.text, fontSize: m.type.scale[8], fontWeight: "600" }}>{r.name}</Text>
                <Text style={{ color: t.color["text-muted"], fontSize: m.type.scale[10] }}>
                  {r.role} · {r.home}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={{ padding: t.space["4"], paddingBottom: insets.bottom + t.space["4"], borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.color.divider }}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !current }}
          disabled={!current}
          style={{
            minHeight: m.touch.terminal,
            borderRadius: m.radius.button,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: current ? t.color["accent-600"] : t.color["neutral-300"],
          }}
        >
          <Text style={{ color: t.color["on-accent"], fontSize: m.type.scale[8], fontWeight: "600" }}>
            {current ? `Entrar como ${current.name}` : "Escolha um perfil"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: "row", alignItems: "center", borderWidth: 1 },
  avatar: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
});

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Login />
    </SafeAreaProvider>
  );
}

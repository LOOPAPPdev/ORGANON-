import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "./src/theme";
import { ROLES, type RoleKey } from "./src/roles";

// M00 Login por papel (handoff CLEMA), pele do SOT: fundo claro, um azul só para a ação primária,
// títulos em 500, pílula para ação/estado, raio grande para contêineres, borda hairline.
function Login() {
  const { t, m, scheme, type } = useTheme();
  const insets = useSafeAreaInsets();
  const [role, setRole] = useState<RoleKey | null>(null);
  const current = ROLES.find((r) => r.key === role);

  return (
    <View style={{ flex: 1, backgroundColor: t.color.bg }}>
      <StatusBar style={scheme === "dark" ? "light" : "dark"} />
      <View
        style={{
          paddingTop: insets.top + t.space["6"],
          paddingBottom: t.space["5"],
          paddingHorizontal: m.content.padding,
          gap: t.space["2"],
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: t.color.border,
        }}
      >
        <View
          style={{
            width: m.touch.min,
            height: m.touch.min,
            borderRadius: t.radius.field,
            backgroundColor: t.color.actionSoft,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ ...type.titleMd, color: t.color.action }}>C</Text>
        </View>
        <Text style={{ ...type.titleMd, color: t.color.text }}>CLEANSEA</Text>
        <Text style={{ ...type.cta, color: t.color.textMuted }}>Operational workspace</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: m.content.padding, gap: m.content.gap }}>
        <Text accessibilityRole="header" style={{ ...type.titleMd, color: t.color.text }}>
          Entrar
        </Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: t.space["2"], flexWrap: "wrap" }}>
          <Text style={{ ...type.cta, color: t.color.textMuted }}>Demonstração com dados simulados. Escolha um perfil.</Text>
          <View
            style={{
              borderRadius: t.radius.pill,
              borderWidth: StyleSheet.hairlineWidth,
              borderColor: t.viz["3"],
              paddingHorizontal: t.space["2"],
            }}
          >
            <Text style={{ ...type.label, color: t.color.text }}>SIMULADO</Text>
          </View>
        </View>
        {ROLES.map((r) => {
          const selected = r.key === role;
          return (
            <Pressable
              key={r.key}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={`${r.name}, ${r.role}`}
              onPress={() => setRole(r.key)}
              style={[
                styles.card,
                {
                  minHeight: m.touch.terminal,
                  borderRadius: t.radius.panel,
                  borderColor: selected ? t.color.action : t.color.border,
                  backgroundColor: selected ? t.color.actionSoft : t.color.surface,
                  paddingHorizontal: t.space["4"],
                  paddingVertical: t.space["2"],
                  gap: t.space["3"],
                },
              ]}
            >
              <View
                style={{
                  width: t.control.sm,
                  height: t.control.sm,
                  borderRadius: t.radius.pill,
                  backgroundColor: t.color.actionSoft,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ ...type.cta, color: t.color.action }}>{r.name[0]}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ ...type.body, fontWeight: type.titleMd.fontWeight, color: t.color.text }}>{r.name}</Text>
                <Text style={{ ...type.label, color: t.color.textMuted }}>
                  {r.role} · {r.home}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>

      <View
        style={{
          padding: m.content.padding,
          paddingBottom: insets.bottom + m.content.padding,
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: t.color.border,
        }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !current }}
          disabled={!current}
          style={({ pressed }) => ({
            minHeight: m.touch.terminal,
            borderRadius: t.radius.pill,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: !current ? t.color.field : pressed ? t.color.actionPressed : t.color.action,
          })}
        >
          <Text style={{ ...type.cta, color: current ? t.color.onAction : t.color.textMuted }}>
            {current ? `Entrar como ${current.name}` : "Escolha um perfil"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: "row", alignItems: "center", borderWidth: StyleSheet.hairlineWidth },
});

export default function App() {
  return (
    <SafeAreaProvider>
      <Login />
    </SafeAreaProvider>
  );
}

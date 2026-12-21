import { useColorScheme, type TextStyle } from "react-native";
import { dark, light, mobile, type OrganonNativeTheme } from "@organon/design-system/native";

// Tokens vêm do SOT (@organon/design-system/native, ADR-0001); o app nunca declara cor ou medida própria.
type TypeKey = keyof OrganonNativeTheme["typography"];

/** O native tipa `fontWeight` como string ("400"/"500"); o RN exige a união de pesos. */
const asText = (s: OrganonNativeTheme["typography"][TypeKey]): TextStyle => ({
  fontSize: s.fontSize,
  lineHeight: s.lineHeight,
  fontWeight: s.fontWeight as TextStyle["fontWeight"],
});

export function useTheme() {
  const scheme = useColorScheme() === "dark" ? "dark" : "light";
  const t = scheme === "dark" ? dark : light;
  const type = Object.fromEntries(
    (Object.keys(t.typography) as TypeKey[]).map((k) => [k, asText(t.typography[k])]),
  ) as Record<TypeKey, TextStyle>;
  return { scheme, t, m: mobile, type };
}

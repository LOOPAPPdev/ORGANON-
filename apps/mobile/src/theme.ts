import { useColorScheme } from "react-native";
import { themes, mobile } from "@organon/cleansea-tokens/native";

// Tokens vêm do pacote compartilhado; o app nunca declara cor ou medida própria.
export function useTheme() {
  const scheme = useColorScheme() === "dark" ? "dark" : "light";
  return { scheme, t: themes[scheme], m: mobile };
}

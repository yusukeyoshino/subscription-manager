import AsyncStorage from "@react-native-async-storage/async-storage";

export type CustomProvider = {
  id: string; // stable id
  name: string;
  color: string;
  iconType: "ion" | "url" | "none";
  iconValue: string; // ion name or url; "" if none
};

const STORAGE_KEY = "customProviders.v1";

export const loadCustomProviders = async (): Promise<CustomProvider[]> => {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(Boolean);
  } catch {
    return [];
  }
};

export const saveCustomProviders = async (items: CustomProvider[]) => {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items));
};

export const upsertCustomProvider = async (provider: CustomProvider) => {
  const list = await loadCustomProviders();
  const idx = list.findIndex((p) => p.id === provider.id);
  const next = idx >= 0 ? list.map((p) => (p.id === provider.id ? provider : p)) : [provider, ...list];
  await saveCustomProviders(next);
};

export const removeCustomProvider = async (id: string) => {
  const list = await loadCustomProviders();
  await saveCustomProviders(list.filter((p) => p.id !== id));
};

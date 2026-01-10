import * as Localization from "expo-localization";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type AppLanguage = "en" | "ja";

const STORAGE_KEY = "app.language";

const strings = {
  en: {
    monthSpending: "{{month}} spending",
    totalSpending: "Total spending",
    perMonth: "Per month",
    addSubscription: "Add subscription",
    popular: "Popular",
    customs: "Customs",
    createCustomSubscription: "Create custom subscription",
    newSubscription: "New subscription",
    editSubscription: "Edit subscription",
    add: "Add",
    save: "Save",
    cancel: "Cancel",
    delete: "Delete",
    name: "Name",
    description: "Description",
    remindMe: "Remind me",
    remindNever: "Never",
    remindEveryMonthOn: "Every month on {{day}}",
    pickColor: "Pick color",
    addIcon: "Add\nicon",
    price: "Price",
    currencySymbol: "$",
    confirmDeleteTitle: "Delete subscription?",
    confirmDeleteMsg: "This will remove it from your list.",
    confirmDeleteYes: "Delete",
    confirmDeleteNo: "Cancel",
    notificationsPermissionTitle: "Notifications are off",
    notificationsPermissionMsg:
      "Enable notifications in Settings to get renewal reminders.",
    ok: "OK",
  },
  ja: {
    monthSpending: "{{month}}の支出",
    totalSpending: "合計支出",
    perMonth: "月あたり",
    addSubscription: "サブスクを追加",
    popular: "人気",
    customs: "カスタム",
    createCustomSubscription: "カスタムを作成",
    newSubscription: "新規サブスク",
    editSubscription: "編集",
    add: "追加",
    save: "保存",
    cancel: "キャンセル",
    delete: "削除",
    name: "名前",
    description: "メモ",
    remindMe: "リマインド",
    remindNever: "なし",
    remindEveryMonthOn: "毎月{{day}}日",
    pickColor: "色を選ぶ",
    addIcon: "アイコン\n追加",
    price: "料金",
    currencySymbol: "¥",
    confirmDeleteTitle: "削除しますか？",
    confirmDeleteMsg: "リストから削除されます。",
    confirmDeleteYes: "削除",
    confirmDeleteNo: "キャンセル",
    notificationsPermissionTitle: "通知がオフです",
    notificationsPermissionMsg:
      "更新リマインドを受け取るには、設定で通知をオンにしてください。",
    ok: "OK",
  },
} as const;

const monthNames: Record<AppLanguage, string[]> = {
  en: [
    "January","February","March","April","May","June",
    "July","August","September","October","November","December"
  ],
  ja: ["1月","2月","3月","4月","5月","6月","7月","8月","9月","10月","11月","12月"],
};

let currentLanguage: AppLanguage = "en";

export const getMonthLabel = (d: Date, lang: AppLanguage) => {
  const m = d.getMonth();
  return monthNames[lang][m] ?? "";
};

export const detectDeviceLanguage = (): AppLanguage => {
  const locales = Localization.getLocales?.() ?? [];
  const code = locales[0]?.languageCode ?? "en";
  return code === "ja" ? "ja" : "en";
};

export const getLanguage = () => currentLanguage;

export const loadLanguage = async (): Promise<AppLanguage> => {
  const saved = await AsyncStorage.getItem(STORAGE_KEY);
  if (saved === "en" || saved === "ja") {
    currentLanguage = saved;
    return saved;
  }
  const detected = detectDeviceLanguage();
  currentLanguage = detected;
  return detected;
};

export const setLanguage = async (lang: AppLanguage) => {
  currentLanguage = lang;
  await AsyncStorage.setItem(STORAGE_KEY, lang);
};

export const toggleLanguage = async (): Promise<AppLanguage> => {
  const next: AppLanguage = currentLanguage === "ja" ? "en" : "ja";
  await setLanguage(next);
  return next;
};

export const t = (key: keyof typeof strings.en, params?: Record<string, any>) => {
  const table = strings[currentLanguage] ?? strings.en;
  let s = (table as any)[key] ?? (strings.en as any)[key] ?? String(key);
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      s = s.replaceAll(`{{${k}}}`, String(v));
    }
  }
  return s;
};

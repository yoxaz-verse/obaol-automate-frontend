import { postData } from "@/core/api/apiHandler";
import { notificationRoutes } from "@/core/api/apiRoutes";
import { isObaolMobileShell } from "./mobileAuthBridge";

const preferenceKey = "obaol-device-notifications";

export const mobilePushEnabled = () =>
  typeof window !== "undefined" && localStorage.getItem(preferenceKey) === "enabled";

export async function updateMobilePush(enabled: boolean, prompt = false) {
  if (!isObaolMobileShell()) return false;
  const token = await window.flutter_inappwebview?.callHandler("obaolPushToken", prompt);
  if (typeof token !== "string") return false;
  await postData(notificationRoutes.pushDevice, { token, enabled }, {}, { timeoutMs: 8000 });
  if (enabled) localStorage.setItem(preferenceKey, "enabled");
  else localStorage.removeItem(preferenceKey);
  return true;
}

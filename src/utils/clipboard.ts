import { M3eSnackbar } from "@m3e/react/snackbar";

export async function copyToClipboard(text: string, label = "Copied to clipboard"): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      textarea.remove();
    }
    M3eSnackbar.open(label, { duration: 2400 });
    return true;
  } catch {
    M3eSnackbar.open("Clipboard access unavailable in this browser context", { duration: 3000 });
    return false;
  }
}

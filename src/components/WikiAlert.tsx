import type { ReactNode } from "react";
import { M3eIcon } from "@m3e/react/icon";

export type WikiAlertTone = "warning" | "important" | "note" | "tip";

interface WikiAlertProps {
  tone: WikiAlertTone;
  prefix?: string;
  id?: string;
  children: ReactNode;
}

const ALERT_META: Record<WikiAlertTone, { icon: string; defaultPrefix: string }> = {
  warning: { icon: "warning", defaultPrefix: "Warning:" },
  important: { icon: "warning", defaultPrefix: "Important:" },
  note: { icon: "info", defaultPrefix: "Note:" },
  tip: { icon: "check", defaultPrefix: "Tip:" },
};

export function WikiAlert({ tone, prefix, id, children }: WikiAlertProps) {
  const meta = ALERT_META[tone];
  return (
    <div id={id} className={`wiki-alert wiki-alert--${tone}`} role="note">
      <M3eIcon name={meta.icon} />
      <div className="wiki-alert__body">
        <span className="wiki-alert__prefix">{prefix ?? meta.defaultPrefix}</span>
        {children}
      </div>
    </div>
  );
}

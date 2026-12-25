import { useState } from "react";
import { M3eIcon } from "@m3e/react/icon";
import { copyToClipboard } from "../utils/clipboard";

interface CommandStepProps {
  index: number;
  title: string;
  description: string;
  command: string;
}

export function CommandStep({ index, title, description, command }: CommandStepProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const ok = await copyToClipboard(command, `Copied: ${title}`);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="cmd-step">
      <div className="cmd-step__head">
        <span className="cmd-step__badge" aria-hidden="true">
          {index}
        </span>
        <div className="cmd-step__text">
          <h3 className="cmd-step__title">{title}</h3>
          <p className="cmd-step__desc">{description}</p>
        </div>
      </div>

      <div className="cmd-step__code">
        <pre className="cmd-step__pre">
          <code>{command}</code>
        </pre>
        <button
          type="button"
          className={`cmd-step__copy ${copied ? "cmd-step__copy--copied" : ""}`}
          aria-label={`Copy ${title} command`}
          onClick={handleCopy}
        >
          <M3eIcon name={copied ? "check" : "content_copy"} />
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
    </div>
  );
}

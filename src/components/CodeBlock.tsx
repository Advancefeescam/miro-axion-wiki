import { useState } from "react";
import { M3eIcon } from "@m3e/react/icon";
import { M3eIconButton } from "@m3e/react/icon-button";
import { copyToClipboard } from "../utils/clipboard";

interface CodeBlockProps {
  code: string;
  label?: string;
  copyMessage?: string;
}

export function CodeBlock({ code, label, copyMessage }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const ok = await copyToClipboard(code, copyMessage ?? "Copied to clipboard");
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="code-well">
      <div className="code-well__copy">
        <M3eIconButton
          variant="standard"
          size="extra-small"
          aria-label={label ? `Copy ${label}` : "Copy command"}
          title={copied ? "Copied" : "Copy to clipboard"}
          onClick={handleCopy}
        >
          <M3eIcon name={copied ? "check" : "content_copy"} />
        </M3eIconButton>
      </div>
      <pre className="code-well__pre">
        <code>{code}</code>
      </pre>
    </div>
  );
}

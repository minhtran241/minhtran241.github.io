'use client';

import { useState } from 'react';

const labels = {
  idle: 'Copy BibTeX',
  copied: 'Copied',
  failed: 'Select the text to copy it',
};

export function CopyButton({ text }: { text: string }) {
  const [status, setStatus] = useState<keyof typeof labels>('idle');

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus('copied');
    } catch {
      setStatus('failed');
    }
    setTimeout(() => setStatus('idle'), 2000);
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="link my-2 cursor-pointer font-medium"
    >
      <span aria-live="polite">{labels[status]}</span>
    </button>
  );
}

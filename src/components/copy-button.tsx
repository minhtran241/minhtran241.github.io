'use client';

import { useState } from 'react';
import { Icon } from './icon';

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
      className="group my-2 cursor-pointer font-medium"
    >
      <Icon name={status === 'copied' ? 'check' : 'copy'} />
      <span aria-live="polite" className="link [--rest:0%]">
        {labels[status]}
      </span>
    </button>
  );
}

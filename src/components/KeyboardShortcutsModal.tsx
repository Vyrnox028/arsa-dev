import React from 'react';
import { useArsa } from '../context/ArsaContext';
import { Modal } from './ui/Modal';

export const KeyboardShortcutsModal: React.FC = () => {
  const { isShortcutsModalOpen, setIsShortcutsModalOpen } = useArsa();

  const shortcuts = [
    { keys: 'Ctrl / Cmd + K', action: 'Open Command Palette (jump to any view or theme)' },
    { keys: '?', action: 'Open Keyboard Shortcuts panel' },
    { keys: 'Esc', action: 'Close active dialog, drawer, or palette' },
    { keys: 'Tab / Shift + Tab', action: 'Navigate interactive controls with focus ring' },
    { keys: 'Enter / Space', action: 'Activate focused button, card, or switch' }
  ];

  return (
    <Modal
      isOpen={isShortcutsModalOpen}
      onClose={() => setIsShortcutsModalOpen(false)}
      title="Keyboard Shortcuts"
      subtitle="Navigate Arsa Studio quickly without leaving your keyboard."
    >
      <div className="space-y-2.5">
        {shortcuts.map((item) => (
          <div
            key={item.keys}
            className="flex items-center justify-between gap-3 p-3 rounded-[var(--radius-control)] bg-[var(--surface-subtle)] border border-[var(--border-subtle)]"
          >
            <span className="text-xs text-[var(--text-secondary)]">{item.action}</span>
            <kbd className="px-2.5 py-1 rounded bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[11px] font-mono font-bold text-[var(--text-primary)] shrink-0">
              {item.keys}
            </kbd>
          </div>
        ))}
      </div>
    </Modal>
  );
};

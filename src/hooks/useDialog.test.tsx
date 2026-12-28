import React, { useRef } from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useDialog } from './useDialog';

const Dialog: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const firstRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useDialog({ onClose, initialFocusRef: firstRef });

  return (
    <div ref={panelRef} role="dialog" aria-modal="true" aria-label="Test dialog" tabIndex={-1}>
      <button ref={firstRef} type="button">
        first
      </button>
      <a href="#anchor">second</a>
      <input aria-label="third" />
    </div>
  );
};

/** Mounts the dialog only while open, the way App.tsx does. */
const Harness: React.FC<{ open: boolean; onClose?: () => void }> = ({
  open,
  onClose = () => {},
}) => (
  <div>
    <button type="button">trigger</button>
    {open && <Dialog onClose={onClose} />}
  </div>
);

/**
 * jsdom does not implement Tab traversal, so a test asserts either the focus
 * move the hook performs itself or whether it cancelled the event.
 */
const pressTab = (shiftKey = false) => {
  const event = new KeyboardEvent('keydown', {
    key: 'Tab',
    shiftKey,
    bubbles: true,
    cancelable: true,
  });
  window.dispatchEvent(event);
  return event;
};

const trigger = () => screen.getByRole('button', { name: 'trigger' });
const first = () => screen.getByRole('button', { name: 'first' });
const third = () => screen.getByLabelText('third');

afterEach(cleanup);

describe('useDialog', () => {
  it('moves focus into the dialog when it mounts', () => {
    render(<Harness open />);

    expect(document.activeElement).toBe(first());
  });

  it('wraps forward Tab from the last item back to the first', () => {
    render(<Harness open />);

    third().focus();
    const event = pressTab();

    expect(document.activeElement).toBe(first());
    expect(event.defaultPrevented).toBe(true);
  });

  it('wraps Shift+Tab from the first item round to the last', () => {
    render(<Harness open />);

    const event = pressTab(true);

    expect(document.activeElement).toBe(third());
    expect(event.defaultPrevented).toBe(true);
  });

  it('leaves the browser traversal alone between the first and last items', () => {
    render(<Harness open />);

    const event = pressTab();

    expect(event.defaultPrevented).toBe(false);
  });

  it('pulls Tab back inside, in either direction, when focus is outside the panel', () => {
    render(<Harness open />);

    trigger().focus();
    expect(pressTab().defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(first());

    trigger().focus();
    expect(pressTab(true).defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(third());
  });

  it('closes on Escape', () => {
    const onClose = vi.fn();
    render(<Harness open onClose={onClose} />);

    window.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    );

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('returns focus to the trigger when it unmounts', () => {
    const { rerender } = render(<Harness open={false} />);
    trigger().focus();

    rerender(<Harness open />);
    expect(document.activeElement).toBe(first());

    rerender(<Harness open={false} />);
    expect(document.activeElement).toBe(trigger());
  });
});

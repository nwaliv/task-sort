import { useEffect, useRef } from 'react';
import { MAX_TITLE } from '../core/tasks';

interface Props {
  title: string;
  /** Called once, with null when the edit is cancelled. viaKeyboard says whether to move focus back. */
  onFinish: (title: string | null, viaKeyboard: boolean) => void;
}

/** Edits a task's wording. Enter or clicking away saves, and Escape cancels. */
export function TitleInput({ title, onFinish }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const finished = useRef(false);

  useEffect(() => input.current?.select(), []);

  const finish = (value: string | null, viaKeyboard: boolean) => {
    // Removing a focused input can also fire blur, which must not save again.
    if (finished.current) return;
    finished.current = true;
    onFinish(value, viaKeyboard);
  };

  return (
    <input
      ref={input}
      autoFocus
      className="edit"
      aria-label="Task wording"
      defaultValue={title}
      maxLength={MAX_TITLE}
      autoComplete="off"
      onBlur={(event) => finish(event.target.value, false)}
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing) return;
        if (event.key !== 'Enter' && event.key !== 'Escape') return;
        // Otherwise the same key press also activates the button that gets focus next.
        event.preventDefault();
        finish(event.key === 'Enter' ? event.currentTarget.value : null, true);
      }}
    />
  );
}

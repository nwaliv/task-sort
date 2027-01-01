import { MAX_TITLE } from '../core/tasks';

interface Props {
  id: string;
  className: string;
  placeholder: string;
  draft: string;
  onDraft: (draft: string) => void;
  onAdd: (title: string) => void;
}

export function AddTask({ id, className, placeholder, draft, onDraft, onAdd }: Props) {
  return (
    <form
      className={className}
      onSubmit={(event) => {
        event.preventDefault();
        if (!draft.trim()) return;
        onAdd(draft);
        onDraft('');
        document.getElementById(id)?.focus();
      }}
    >
      <input
        id={id}
        aria-label="New task"
        placeholder={placeholder}
        maxLength={MAX_TITLE}
        autoComplete="off"
        value={draft}
        onChange={(event) => onDraft(event.target.value)}
      />
      <button className="main">Add</button>
    </form>
  );
}

"use client";

import { ghostBtn } from "./ui";

/** Asks before deleting. The action itself re-checks admin access. */
export function DeleteButton({ action, name }: { action: () => Promise<void>; name: string }) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm(`Delete "${name}"? This can't be undone.`)) e.preventDefault();
      }}
    >
      <button type="submit" className={`${ghostBtn} hover:!text-[#f0a37a] hover:!ring-[#f0a37a]/50`}>
        Delete
      </button>
    </form>
  );
}

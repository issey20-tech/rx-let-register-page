"use client";

import { deleteUserAction } from "@/app/actions";

export function DeleteButton({ userId, name }: { userId: number; name: string }) {
  return (
    <form
      action={deleteUserAction}
      onSubmit={(e) => {
        if (!confirm(`Delete the account "${name}"? This cannot be undone.`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="user_id" value={userId} />
      <button className="rounded-lg border border-red-300 px-3 py-1 text-sm font-medium text-red-700 hover:bg-red-50">
        Delete
      </button>
    </form>
  );
}

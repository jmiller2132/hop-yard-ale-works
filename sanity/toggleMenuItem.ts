import { useState } from "react";
import { useClient, type DocumentActionComponent } from "sanity";

/**
 * One click to take an item off the menu or put it back. Goes live right away and
 * leaves any other unpublished edits to the item alone.
 */
export const ToggleOnMenuAction: DocumentActionComponent = ({ published, draft, onComplete }) => {
  const client = useClient({ apiVersion: "2024-01-01" });
  const [saving, setSaving] = useState(false);
  if (!published) return null;

  const isOff = published.isActive === false;
  const label = isOff ? "Put back on the menu" : "Take off the menu";
  return {
    label: saving ? "Saving…" : label,
    disabled: saving,
    tone: isOff ? "positive" : "caution",
    onHandle: async () => {
      setSaving(true);
      try {
        const tx = client.transaction();
        for (const doc of [published, draft]) {
          if (doc) tx.patch(doc._id, (p) => p.set({ isActive: isOff }));
        }
        await tx.commit();
      } catch (err) {
        console.error(err);
        window.alert("That didn't save. Check your connection and try again.");
      } finally {
        setSaving(false);
        onComplete();
      }
    },
  };
};

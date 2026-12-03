
import { useState } from "react";
import type { FormEvent } from "react";
import { FolderPlus, X } from "lucide-react";

import type { PlaceFolder } from "../../types/place";

interface FolderModalProps {
  folder?: PlaceFolder;
  existingFolders: PlaceFolder[];
  onClose: () => void;
  onSave: (name: string) => void;
}

export default function FolderModal({
  folder,
  existingFolders,
  onClose,
  onSave,
}: FolderModalProps) {
  const [name, setName] = useState(
    folder?.name ?? ""
  );

  const duplicate = existingFolders.some(
    (item) =>
      item.id !== folder?.id &&
      item.name.trim().toLowerCase() ===
        name.trim().toLowerCase()
  );

  const isValid =
    name.trim().length > 0 && !duplicate;

  const handleSubmit = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!isValid) return;

    onSave(name.trim());
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="folder-modal-title"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => {
          if (event.key === "Escape") onClose();
        }}
        className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl"
      >
        <div className="mb-6 flex items-start justify-between">

          <div>
            <div className="mb-4 inline-flex rounded-xl bg-blue-50 p-3">
              <FolderPlus className="h-6 w-6 text-blue-600" />
            </div>

            <h2
              id="folder-modal-title"
              className="text-2xl font-bold"
            >
              {folder ? "Rename Folder" : "New Folder"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="cursor-pointer rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>

        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >
          <label className="block">

            <span className="mb-2 block text-sm font-semibold">
              Folder Name
            </span>

            <input
              autoFocus
              required
              maxLength={60}
              value={name}
              onChange={(event) =>
                setName(event.target.value)
              }
              placeholder="e.g. Tokyo Restaurants"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
            />

          </label>

          {duplicate && (
            <p className="text-sm text-red-500">
              A folder with this name already exists.
            </p>
          )}

          <div className="flex gap-3">

            <button
              type="button"
              onClick={onClose}
              className="flex-1 cursor-pointer rounded-xl border border-slate-200 py-3 font-medium hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={!isValid}
              className="flex-1 cursor-pointer rounded-xl bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {folder ? "Save Changes" : "Create Folder"}
            </button>

          </div>
        </form>
      </div>
    </div>
  );
}

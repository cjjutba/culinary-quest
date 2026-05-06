import { useCallback, useState } from 'react';
import type { AvatarId, SaveSlot, SaveSlotIndex } from '@/types';
import {
  createNewSave,
  deleteSaveSlot,
  getAllSaveSlots,
  setSaveSlot,
} from '@/storage/saves';

export function useSaveSlots() {
  const [slots, setSlots] = useState<(SaveSlot | null)[]>(() => getAllSaveSlots());

  const refresh = useCallback(() => {
    setSlots(getAllSaveSlots());
  }, []);

  const create = useCallback(
    (index: SaveSlotIndex, name: string, avatarId: AvatarId) => {
      const created = createNewSave(index, name, avatarId);
      refresh();
      return created;
    },
    [refresh],
  );

  const update = useCallback(
    (slot: SaveSlot) => {
      const saved = setSaveSlot(slot);
      refresh();
      return saved;
    },
    [refresh],
  );

  const remove = useCallback(
    (index: SaveSlotIndex) => {
      deleteSaveSlot(index);
      refresh();
    },
    [refresh],
  );

  return { slots, refresh, create, update, remove } as const;
}

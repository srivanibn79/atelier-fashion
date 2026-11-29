"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  setDoc,
  writeBatch,
} from "firebase/firestore";
import { useAuth } from "@/context/AuthContext";
import { getFirebaseDb, isFirebaseConfigured } from "@/lib/firebase";
import type {
  Article,
  DailyColorPromptCard,
  DesignerSpotlightCard,
  FashionTermCard,
  IndianCraftCard,
  MetArtifact,
  SavedItem,
  SearchImage,
} from "@/types";

export interface AtelierStorageAdapter {
  getAll(): SavedItem[];
  saveAll(items: SavedItem[]): void;
}

const STORAGE_KEY = "atelier.saved_items.v1";

class LocalAtelierStorage implements AtelierStorageAdapter {
  getAll(): SavedItem[] {
    if (typeof window === "undefined") return [];
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  saveAll(items: SavedItem[]): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Gracefully ignore storage quota errors
    }
  }
}

export const storageAdapter: AtelierStorageAdapter = new LocalAtelierStorage();

/**
 * Firestore document IDs cannot contain forward slashes.
 */
function toSafeDocId(id: string): string {
  return encodeURIComponent(id).replace(/\./g, "%2E").slice(0, 180);
}

/**
 * Strip undefined fields and keep Firestore payloads compact (metadata, URLs, notes)
 * so usage stays well inside Firebase Spark's 1 GiB / 50K reads/day free limits.
 */
function serializeForFirestore(item: SavedItem): Record<string, unknown> {
  const docData: Record<string, unknown> = {
    id: item.id,
    kind: item.kind,
    savedAt: item.savedAt,
    readLater: Boolean(item.readLater),
    note: item.note || "",
    tags: Array.isArray(item.tags) ? item.tags.slice(0, 6) : [],
    title: item.title,
    subtitle: item.subtitle,
    category: item.category,
  };

  if (item.imageUrl) docData.imageUrl = item.imageUrl;
  if (item.url) docData.url = item.url;
  if (item.accentHex) docData.accentHex = item.accentHex;
  if (item.swatches && item.swatches.length > 0) {
    docData.swatches = item.swatches.slice(0, 6);
  }
  if (item.article) {
    docData.article = {
      id: item.article.id,
      title: item.article.title,
      summary: item.article.summary.slice(0, 320),
      url: item.article.url,
      source: item.article.source,
      sourceGroup: item.article.sourceGroup,
      category: item.article.category,
      publishedAt: item.article.publishedAt,
      tags: item.article.tags.slice(0, 4),
      readingTimeMinutes: item.article.readingTimeMinutes,
      accentTone: item.article.accentTone,
      ...(item.article.imageUrl ? { imageUrl: item.article.imageUrl } : {}),
      ...(item.article.author ? { author: item.article.author } : {}),
    };
  }

  return docData;
}

export function articleToSavedItem(
  article: Article,
  readLater = false
): SavedItem {
  return {
    id: article.id,
    kind: "article",
    savedAt: new Date().toISOString(),
    readLater,
    note: "",
    tags: article.tags,
    title: article.title,
    subtitle: `${article.source} · ${article.readingTimeMinutes} min read`,
    category: article.category,
    imageUrl: article.imageUrl,
    url: article.url,
    article,
  };
}

export function craftToSavedItem(craft: IndianCraftCard): SavedItem {
  return {
    id: craft.id,
    kind: "craft",
    savedAt: new Date().toISOString(),
    readLater: false,
    note: "",
    tags: [craft.originState, "Indian Craft", "Heritage Textile"],
    title: craft.name,
    subtitle: `${craft.originState} — ${craft.region}`,
    category: "Indian Textile & Craft",
    accentHex: craft.palette[0],
    swatches: craft.palette.map((hex, i) => ({
      name: `Tone ${i + 1}`,
      hex,
      role: "Craft Pigment",
    })),
  };
}

export function designerToSavedItem(
  designer: DesignerSpotlightCard
): SavedItem {
  return {
    id: designer.id,
    kind: "designer",
    savedAt: new Date().toISOString(),
    readLater: false,
    note: "",
    tags: [designer.label, "Designer Spotlight", "Atelier Archive"],
    title: designer.name,
    subtitle: `${designer.label} · ${designer.origin}`,
    category: "Designer Spotlight",
    accentHex: designer.accentHex,
  };
}

export function termToSavedItem(term: FashionTermCard): SavedItem {
  return {
    id: term.id,
    kind: "term",
    savedAt: new Date().toISOString(),
    readLater: false,
    note: "",
    tags: [term.category, "Fashion Lexicon"],
    title: term.term,
    subtitle: term.definition,
    category: "Fashion Term",
    accentHex: "#556146",
  };
}

export function paletteToSavedItem(palette: DailyColorPromptCard): SavedItem {
  return {
    id: palette.id,
    kind: "palette",
    savedAt: new Date().toISOString(),
    readLater: false,
    note: "",
    tags: ["Daily Creative Brief", palette.seasonMood],
    title: palette.title,
    subtitle: palette.sketchPrompt,
    category: "Color & Creative Brief",
    accentHex: palette.swatches[0]?.hex ?? "#B84A39",
    swatches: palette.swatches,
  };
}

export function artifactToSavedItem(artifact: MetArtifact): SavedItem {
  return {
    id: `met-${artifact.objectID}`,
    kind: "artifact",
    savedAt: new Date().toISOString(),
    readLater: false,
    note: "",
    tags: [
      artifact.eraTag || artifact.objectDate,
      artifact.culture,
      "Met Museum",
    ],
    title: artifact.title,
    subtitle: `${artifact.objectDate} · ${artifact.artistDisplayName} (${artifact.culture})`,
    category: "Museum Costume Archive",
    imageUrl: artifact.imageUrl || undefined,
    url: artifact.objectURL,
    accentHex: "#3A322C",
  };
}

export function searchImageToSavedItem(img: SearchImage): SavedItem {
  return {
    id: img.id,
    kind: "image",
    savedAt: new Date().toISOString(),
    readLater: false,
    note: "",
    tags: [img.sourceName, img.license || "Reference"].filter(Boolean),
    title: img.title,
    subtitle: `${img.sourceName}${img.creator ? ` · ${img.creator}` : ""}`,
    category: "Visual Reference",
    imageUrl: img.thumbnailUrl,
    url: img.sourceUrl,
    accentHex: "#B84A39",
  };
}

export type SyncStatus = "guest" | "syncing" | "synced" | "paused";

function mergeSavedItems(
  localItems: SavedItem[],
  remoteItems: SavedItem[]
): { merged: SavedItem[]; toUpload: SavedItem[] } {
  const remoteMap = new Map<string, SavedItem>();
  for (const r of remoteItems) {
    if (r?.id) remoteMap.set(r.id, r);
  }

  const mergedMap = new Map<string, SavedItem>(remoteMap);
  const toUpload: SavedItem[] = [];

  for (const local of localItems) {
    if (!local?.id) continue;
    const existing = mergedMap.get(local.id);
    if (!existing) {
      mergedMap.set(local.id, local);
      toUpload.push(local);
    } else {
      // Preserve local note or readLater flag if remote lacked them
      const mergedNote = existing.note || local.note || "";
      const mergedReadLater = Boolean(existing.readLater || local.readLater);
      if (
        mergedNote !== existing.note ||
        mergedReadLater !== existing.readLater
      ) {
        const combined: SavedItem = {
          ...existing,
          note: mergedNote,
          readLater: mergedReadLater,
        };
        mergedMap.set(local.id, combined);
        toUpload.push(combined);
      }
    }
  }

  const merged = Array.from(mergedMap.values()).sort(
    (a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime()
  );

  return { merged, toUpload };
}

export function useAtelierStore() {
  const { user } = useAuth();
  const [items, setItems] = useState<SavedItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("guest");
  const [syncToast, setSyncToast] = useState<string | null>(null);

  const cloudPausedRef = useRef(false);
  const noteTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(
    new Map()
  );

  // Initial local hydration (instant Guest Mode)
  useEffect(() => {
    setItems(storageAdapter.getAll());
    setHydrated(true);
  }, []);

  // Auto-dismiss subtle sync toasts
  useEffect(() => {
    if (!syncToast) return;
    const t = setTimeout(() => setSyncToast(null), 4200);
    return () => clearTimeout(t);
  }, [syncToast]);

  const pauseCloudWithToast = useCallback(() => {
    cloudPausedRef.current = true;
    setSyncStatus("paused");
    setSyncToast("Saved locally — cloud sync paused");
  }, []);

  // First-sign-in merge & Firestore hydration when user signs in with Google
  useEffect(() => {
    if (!hydrated) return;

    if (!user || !isFirebaseConfigured) {
      cloudPausedRef.current = false;
      setSyncStatus("guest");
      return;
    }

    const db = getFirebaseDb();
    if (!db) {
      setSyncStatus("guest");
      return;
    }

    let cancelled = false;
    cloudPausedRef.current = false;
    setSyncStatus("syncing");

    (async () => {
      try {
        const colRef = collection(db, "users", user.uid, "savedItems");
        const snapshot = await getDocs(colRef);
        const remoteItems: SavedItem[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data() as SavedItem;
          if (data?.id && data?.title) {
            remoteItems.push({
              ...data,
              note: data.note || "",
              readLater: Boolean(data.readLater),
              tags: Array.isArray(data.tags) ? data.tags : [],
            });
          }
        });

        const localItems = storageAdapter.getAll();
        const { merged, toUpload } = mergeSavedItems(localItems, remoteItems);

        // Push guest localStorage items into Firestore in batches of 400
        if (toUpload.length > 0) {
          for (let i = 0; i < toUpload.length; i += 400) {
            const batch = writeBatch(db);
            for (const entry of toUpload.slice(i, i + 400)) {
              const ref = doc(
                db,
                "users",
                user.uid,
                "savedItems",
                toSafeDocId(entry.id)
              );
              batch.set(ref, serializeForFirestore(entry), { merge: true });
            }
            await batch.commit();
          }
        }

        if (!cancelled) {
          storageAdapter.saveAll(merged);
          setItems(merged);
          setSyncStatus("synced");
          if (toUpload.length > 0 && remoteItems.length > 0) {
            setSyncToast(
              `Synced ${merged.length} items (merged ${toUpload.length} local saves)`
            );
          }
        }
      } catch {
        if (!cancelled) {
          pauseCloudWithToast();
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user, hydrated, pauseCloudWithToast]);

  // Helper to sync a single item upsert to Firestore cleanly
  const cloudUpsert = useCallback(
    async (item: SavedItem) => {
      if (!user || !isFirebaseConfigured || cloudPausedRef.current) return;
      const db = getFirebaseDb();
      if (!db) return;
      try {
        const ref = doc(
          db,
          "users",
          user.uid,
          "savedItems",
          toSafeDocId(item.id)
        );
        await setDoc(ref, serializeForFirestore(item), { merge: true });
        setSyncStatus("synced");
      } catch {
        pauseCloudWithToast();
      }
    },
    [user, pauseCloudWithToast]
  );

  // Helper to sync a single item deletion to Firestore cleanly
  const cloudDelete = useCallback(
    async (id: string) => {
      if (!user || !isFirebaseConfigured || cloudPausedRef.current) return;
      const db = getFirebaseDb();
      if (!db) return;
      try {
        const ref = doc(db, "users", user.uid, "savedItems", toSafeDocId(id));
        await deleteDoc(ref);
        setSyncStatus("synced");
      } catch {
        pauseCloudWithToast();
      }
    },
    [user, pauseCloudWithToast]
  );

  const persistLocal = useCallback(
    (updater: (prev: SavedItem[]) => SavedItem[]) => {
      setItems((prev) => {
        const next = updater(prev);
        storageAdapter.saveAll(next);
        return next;
      });
    },
    []
  );

  const isSaved = useCallback(
    (id: string) => items.some((item) => item.id === id),
    [items]
  );

  const isReadLater = useCallback(
    (id: string) => items.some((item) => item.id === id && item.readLater),
    [items]
  );

  const toggleSave = useCallback(
    (candidate: SavedItem) => {
      let removed = false;
      persistLocal((prev) => {
        const exists = prev.some((item) => item.id === candidate.id);
        if (exists) {
          removed = true;
          return prev.filter((item) => item.id !== candidate.id);
        }
        return [candidate, ...prev];
      });

      if (removed) {
        void cloudDelete(candidate.id);
      } else {
        void cloudUpsert(candidate);
      }
    },
    [persistLocal, cloudDelete, cloudUpsert]
  );

  const toggleReadLater = useCallback(
    (candidate: SavedItem) => {
      let updatedItem: SavedItem = { ...candidate, readLater: true };
      persistLocal((prev) => {
        const existing = prev.find((item) => item.id === candidate.id);
        if (existing) {
          updatedItem = { ...existing, readLater: !existing.readLater };
          return prev.map((item) =>
            item.id === candidate.id ? updatedItem : item
          );
        }
        return [updatedItem, ...prev];
      });
      void cloudUpsert(updatedItem);
    },
    [persistLocal, cloudUpsert]
  );

  const updateNote = useCallback(
    (id: string, note: string) => {
      let targetItem: SavedItem | null = null;
      persistLocal((prev) =>
        prev.map((item) => {
          if (item.id === id) {
            targetItem = { ...item, note };
            return targetItem;
          }
          return item;
        })
      );

      // Debounce Firestore note writes (650ms) to conserve Spark free-tier write quota
      const prevTimer = noteTimersRef.current.get(id);
      if (prevTimer) clearTimeout(prevTimer);

      const timer = setTimeout(() => {
        noteTimersRef.current.delete(id);
        const latest =
          targetItem || storageAdapter.getAll().find((i) => i.id === id);
        if (latest) {
          void cloudUpsert({ ...latest, note });
        }
      }, 650);
      noteTimersRef.current.set(id, timer);
    },
    [persistLocal, cloudUpsert]
  );

  const removeItem = useCallback(
    (id: string) => {
      persistLocal((prev) => prev.filter((item) => item.id !== id));
      void cloudDelete(id);
    },
    [persistLocal, cloudDelete]
  );

  const importItems = useCallback(
    (incoming: SavedItem[]): number => {
      const valid = incoming.filter(
        (item) =>
          item &&
          typeof item.id === "string" &&
          typeof item.title === "string" &&
          typeof item.kind === "string"
      );
      if (valid.length === 0) return 0;

      let addedCount = 0;
      let toSync: SavedItem[] = [];

      persistLocal((prev) => {
        const existingIds = new Set(prev.map((i) => i.id));
        const normalizedIncoming = valid.map((item) => ({
          ...item,
          savedAt: item.savedAt || new Date().toISOString(),
          readLater: Boolean(item.readLater),
          note: typeof item.note === "string" ? item.note : "",
          tags: Array.isArray(item.tags) ? item.tags : [],
          subtitle: item.subtitle || "",
          category: item.category || "Atelier Reference",
        }));

        const fresh = normalizedIncoming.filter((i) => !existingIds.has(i.id));
        addedCount = fresh.length;
        toSync = fresh;
        return [...fresh, ...prev];
      });

      // Mirror imported items to Firestore if signed in
      if (
        user &&
        isFirebaseConfigured &&
        !cloudPausedRef.current &&
        toSync.length > 0
      ) {
        const db = getFirebaseDb();
        if (db) {
          void (async () => {
            try {
              for (let i = 0; i < toSync.length; i += 400) {
                const batch = writeBatch(db);
                for (const entry of toSync.slice(i, i + 400)) {
                  const ref = doc(
                    db,
                    "users",
                    user.uid,
                    "savedItems",
                    toSafeDocId(entry.id)
                  );
                  batch.set(ref, serializeForFirestore(entry), { merge: true });
                }
                await batch.commit();
              }
              setSyncStatus("synced");
            } catch {
              pauseCloudWithToast();
            }
          })();
        }
      }

      setSyncToast(
        addedCount > 0
          ? `Imported ${addedCount} item${addedCount === 1 ? "" : "s"} into My Atelier`
          : "All items in that backup are already in My Atelier"
      );
      return addedCount;
    },
    [persistLocal, user, pauseCloudWithToast]
  );

  // Clean up note timers on unmount
  useEffect(() => {
    const timers = noteTimersRef.current;
    return () => {
      timers.forEach((t) => clearTimeout(t));
      timers.clear();
    };
  }, []);

  const dismissSyncToast = useCallback(() => setSyncToast(null), []);

  return {
    items,
    hydrated,
    syncStatus,
    syncToast,
    dismissSyncToast,
    isSaved,
    isReadLater,
    toggleSave,
    toggleReadLater,
    updateNote,
    removeItem,
    importItems,
  };
}

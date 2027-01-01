import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export interface CmsTextEntry {
  key: string;
  value: string;
  original: string;
  page: string;
  tag: string;
  updatedAt: string;
}

export interface CmsImageEntry {
  key: string;
  src: string;
  alt: string;
  originalSrc: string;
  originalAlt: string;
  page: string;
  updatedAt: string;
}

interface AdminCmsBackupPayload {
  version: 1;
  exportedAt: string;
  texts: Record<string, CmsTextEntry>;
  images: Record<string, CmsImageEntry>;
}

interface AdminCmsContextValue {
  isAdmin: boolean;
  editMode: boolean;
  hasPassword: boolean;
  loginModalOpen: boolean;
  drawerOpen: boolean;
  storageError: string | null;
  textOverrides: Record<string, CmsTextEntry>;
  imageOverrides: Record<string, CmsImageEntry>;
  textEditCount: number;
  imageEditCount: number;
  setLoginModalOpen: (open: boolean) => void;
  setDrawerOpen: (open: boolean) => void;
  setEditMode: (enabled: boolean) => void;
  clearStorageError: () => void;
  unlockWithoutPassword: () => void;
  setupAdminPassword: (password: string) => Promise<void>;
  verifyAdminPassword: (password: string) => Promise<boolean>;
  removeAdminPassword: () => void;
  logoutAdmin: () => void;
  saveTextOverride: (entry: Omit<CmsTextEntry, 'updatedAt'>) => void;
  resetTextOverride: (key: string) => void;
  saveImageOverride: (entry: Omit<CmsImageEntry, 'updatedAt'>) => void;
  resetImageOverride: (key: string) => void;
  resolveImage: (
    originalSrc: string,
    originalAlt: string,
    slotKey?: string,
  ) => { src: string; alt: string; overrideKey: string | null };
  resetAllOverrides: () => void;
  exportBackupJson: () => string;
  importBackupJson: (rawJson: string) => { ok: boolean; error?: string };
}

const TEXTS_STORAGE_KEY = 'tallsoft_cms_texts_v1';
const IMAGES_STORAGE_KEY = 'tallsoft_cms_images_v1';
const PASSWORD_HASH_STORAGE_KEY = 'tallsoft_cms_admin_hash_v1';
const SESSION_ADMIN_KEY = 'tallsoft_cms_admin_session_v1';

const AdminCmsContext = createContext<AdminCmsContextValue | null>(null);

async function hashSecret(plain: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(`tallsoft_cms_salt::${plain}`);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic fallback hash for non-secure local contexts
  let h = 2166136261;
  for (let i = 0; i < data.length; i += 1) {
    h ^= data[i];
    h = Math.imul(h, 16777619);
  }
  return `fnv_${(h >>> 0).toString(16)}`;
}

function loadRecord<T>(storageKey: string): Record<string, T> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as Record<string, T>;
  } catch {
    return {};
  }
}

export function normalizeImageSrcKey(src: string): string {
  if (!src) return '';
  try {
    if (typeof window !== 'undefined' && src.startsWith(window.location.origin)) {
      return src.slice(window.location.origin.length);
    }
  } catch {
    // ignore URL normalization issues
  }
  return src;
}

export async function compressImageFile(file: File): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Görsel okunamadı.'));
      }
    };
    reader.onerror = () => reject(new Error('Görsel okunurken hata oluştu.'));
    reader.readAsDataURL(file);
  });

  // Preserve small SVG/PNG/WebP directly if under 180 KB
  if (file.type === 'image/svg+xml' || dataUrl.length < 240_000) {
    return dataUrl;
  }

  return new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1400;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      const isTransparentType = file.type === 'image/png' || file.type === 'image/webp';
      const mimeType = isTransparentType ? 'image/webp' : 'image/jpeg';
      let compressed = canvas.toDataURL(mimeType, 0.84);
      if (compressed.length > 650_000) {
        compressed = canvas.toDataURL(mimeType, 0.72);
      }
      resolve(compressed.length < dataUrl.length ? compressed : dataUrl);
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export function AdminCmsProvider({ children }: { children: ReactNode }) {
  const [textOverrides, setTextOverrides] = useState<Record<string, CmsTextEntry>>(() =>
    loadRecord<CmsTextEntry>(TEXTS_STORAGE_KEY),
  );
  const [imageOverrides, setImageOverrides] = useState<Record<string, CmsImageEntry>>(() =>
    loadRecord<CmsImageEntry>(IMAGES_STORAGE_KEY),
  );
  const [passwordHash, setPasswordHash] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    try {
      return window.localStorage.getItem(PASSWORD_HASH_STORAGE_KEY) ?? '';
    } catch {
      return '';
    }
  });
  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.sessionStorage.getItem(SESSION_ADMIN_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [editMode, setEditModeState] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.sessionStorage.getItem(SESSION_ADMIN_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);

  const persistTexts = useCallback((next: Record<string, CmsTextEntry>) => {
    try {
      window.localStorage.setItem(TEXTS_STORAGE_KEY, JSON.stringify(next));
      setStorageError(null);
      return true;
    } catch {
      setStorageError(
        'Tarayıcı depolama alanı doldu. Bazı büyük fotoğrafları URL ile değiştirebilir veya eski düzenlemeleri temizleyebilirsiniz.',
      );
      return false;
    }
  }, []);

  const persistImages = useCallback((next: Record<string, CmsImageEntry>) => {
    try {
      window.localStorage.setItem(IMAGES_STORAGE_KEY, JSON.stringify(next));
      setStorageError(null);
      return true;
    } catch {
      setStorageError(
        'Tarayıcı depolama alanı fotoğraf için yeterli değil. Daha küçük bir görsel seçin veya görsel URL adresi kullanın.',
      );
      return false;
    }
  }, []);

  const setAdminSession = useCallback((active: boolean) => {
    setIsAdmin(active);
    setEditModeState(active);
    try {
      if (active) {
        window.sessionStorage.setItem(SESSION_ADMIN_KEY, '1');
      } else {
        window.sessionStorage.removeItem(SESSION_ADMIN_KEY);
      }
    } catch {
      // ignore storage failure
    }
  }, []);

  // Keyboard shortcut Ctrl+Shift+E / Cmd+Shift+E for live CMS edit mode
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === 'e') {
        event.preventDefault();
        if (isAdmin) {
          setEditModeState((prev) => !prev);
        } else {
          setLoginModalOpen(true);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isAdmin]);

  const setEditMode = useCallback(
    (enabled: boolean) => {
      if (!isAdmin) return;
      setEditModeState(enabled);
    },
    [isAdmin],
  );

  const unlockWithoutPassword = useCallback(() => {
    if (passwordHash) return;
    setAdminSession(true);
    setLoginModalOpen(false);
  }, [passwordHash, setAdminSession]);

  const setupAdminPassword = useCallback(
    async (password: string) => {
      const hashed = await hashSecret(password.trim());
      setPasswordHash(hashed);
      try {
        window.localStorage.setItem(PASSWORD_HASH_STORAGE_KEY, hashed);
      } catch {
        // ignore
      }
      setAdminSession(true);
      setLoginModalOpen(false);
    },
    [setAdminSession],
  );

  const verifyAdminPassword = useCallback(
    async (password: string) => {
      if (!passwordHash) {
        setAdminSession(true);
        setLoginModalOpen(false);
        return true;
      }
      const hashed = await hashSecret(password.trim());
      if (hashed === passwordHash) {
        setAdminSession(true);
        setLoginModalOpen(false);
        return true;
      }
      return false;
    },
    [passwordHash, setAdminSession],
  );

  const removeAdminPassword = useCallback(() => {
    setPasswordHash('');
    try {
      window.localStorage.removeItem(PASSWORD_HASH_STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const logoutAdmin = useCallback(() => {
    setDrawerOpen(false);
    setAdminSession(false);
  }, [setAdminSession]);

  const saveTextOverride = useCallback(
    (entry: Omit<CmsTextEntry, 'updatedAt'>) => {
      setTextOverrides((prev) => {
        const next = { ...prev };
        if (entry.value === entry.original) {
          delete next[entry.key];
        } else {
          next[entry.key] = {
            ...entry,
            updatedAt: new Date().toISOString(),
          };
        }
        persistTexts(next);
        return next;
      });
    },
    [persistTexts],
  );

  const resetTextOverride = useCallback(
    (key: string) => {
      setTextOverrides((prev) => {
        if (!(key in prev)) return prev;
        const next = { ...prev };
        delete next[key];
        persistTexts(next);
        return next;
      });
    },
    [persistTexts],
  );

  const saveImageOverride = useCallback(
    (entry: Omit<CmsImageEntry, 'updatedAt'>) => {
      setImageOverrides((prev) => {
        const next = { ...prev };
        if (entry.src === entry.originalSrc && entry.alt === entry.originalAlt) {
          delete next[entry.key];
        } else {
          next[entry.key] = {
            ...entry,
            updatedAt: new Date().toISOString(),
          };
        }
        const ok = persistImages(next);
        return ok ? next : prev;
      });
    },
    [persistImages],
  );

  const resetImageOverride = useCallback(
    (key: string) => {
      setImageOverrides((prev) => {
        if (!(key in prev)) return prev;
        const next = { ...prev };
        delete next[key];
        persistImages(next);
        return next;
      });
    },
    [persistImages],
  );

  const resolveImage = useCallback(
    (originalSrc: string, originalAlt: string, slotKey?: string) => {
      if (slotKey && imageOverrides[slotKey]) {
        const hit = imageOverrides[slotKey];
        return { src: hit.src, alt: hit.alt || originalAlt, overrideKey: slotKey };
      }
      const normSrc = normalizeImageSrcKey(originalSrc);
      const globalKey = `src:${normSrc}`;
      if (imageOverrides[globalKey]) {
        const hit = imageOverrides[globalKey];
        return { src: hit.src, alt: hit.alt || originalAlt, overrideKey: globalKey };
      }
      return { src: originalSrc, alt: originalAlt, overrideKey: null };
    },
    [imageOverrides],
  );

  const resetAllOverrides = useCallback(() => {
    setTextOverrides({});
    setImageOverrides({});
    try {
      window.localStorage.removeItem(TEXTS_STORAGE_KEY);
      window.localStorage.removeItem(IMAGES_STORAGE_KEY);
    } catch {
      // ignore
    }
    setStorageError(null);
  }, []);

  const exportBackupJson = useCallback(() => {
    const payload: AdminCmsBackupPayload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      texts: textOverrides,
      images: imageOverrides,
    };
    return JSON.stringify(payload, null, 2);
  }, [imageOverrides, textOverrides]);

  const importBackupJson = useCallback(
    (rawJson: string): { ok: boolean; error?: string } => {
      try {
        const parsed = JSON.parse(rawJson) as Partial<AdminCmsBackupPayload>;
        if (!parsed || typeof parsed !== 'object') {
          return { ok: false, error: 'Geçersiz yedek dosyası biçimi.' };
        }
        const nextTexts =
          parsed.texts && typeof parsed.texts === 'object' && !Array.isArray(parsed.texts)
            ? (parsed.texts as Record<string, CmsTextEntry>)
            : {};
        const nextImages =
          parsed.images && typeof parsed.images === 'object' && !Array.isArray(parsed.images)
            ? (parsed.images as Record<string, CmsImageEntry>)
            : {};

        const okTexts = persistTexts(nextTexts);
        const okImages = persistImages(nextImages);
        if (!okTexts || !okImages) {
          return { ok: false, error: 'Yedek dosyası tarayıcı depolama limitini aşıyor.' };
        }
        setTextOverrides(nextTexts);
        setImageOverrides(nextImages);
        return { ok: true };
      } catch {
        return { ok: false, error: 'JSON dosyası okunamadı. Lütfen geçerli bir yedek seçin.' };
      }
    },
    [persistImages, persistTexts],
  );

  const value = useMemo<AdminCmsContextValue>(
    () => ({
      isAdmin,
      editMode,
      hasPassword: Boolean(passwordHash),
      loginModalOpen,
      drawerOpen,
      storageError,
      textOverrides,
      imageOverrides,
      textEditCount: Object.keys(textOverrides).length,
      imageEditCount: Object.keys(imageOverrides).length,
      setLoginModalOpen,
      setDrawerOpen,
      setEditMode,
      clearStorageError: () => setStorageError(null),
      unlockWithoutPassword,
      setupAdminPassword,
      verifyAdminPassword,
      removeAdminPassword,
      logoutAdmin,
      saveTextOverride,
      resetTextOverride,
      saveImageOverride,
      resetImageOverride,
      resolveImage,
      resetAllOverrides,
      exportBackupJson,
      importBackupJson,
    }),
    [
      drawerOpen,
      editMode,
      exportBackupJson,
      imageOverrides,
      importBackupJson,
      isAdmin,
      loginModalOpen,
      logoutAdmin,
      passwordHash,
      removeAdminPassword,
      resetAllOverrides,
      resetImageOverride,
      resetTextOverride,
      resolveImage,
      saveImageOverride,
      saveTextOverride,
      setEditMode,
      setupAdminPassword,
      storageError,
      textOverrides,
      unlockWithoutPassword,
      verifyAdminPassword,
    ],
  );

  return <AdminCmsContext.Provider value={value}>{children}</AdminCmsContext.Provider>;
}

export function useAdminCms(): AdminCmsContextValue {
  const ctx = useContext(AdminCmsContext);
  if (!ctx) {
    throw new Error('useAdminCms must be used within an AdminCmsProvider');
  }
  return ctx;
}

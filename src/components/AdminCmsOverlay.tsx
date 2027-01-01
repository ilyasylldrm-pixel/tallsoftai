import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Download,
  Edit3,
  Eye,
  Image as ImageIcon,
  KeyRound,
  Lock,
  LogOut,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  Type,
  Upload,
  X,
} from 'lucide-react';
import {
  compressImageFile,
  normalizeImageSrcKey,
  useAdminCms,
  type CmsImageEntry,
  type CmsTextEntry,
} from '../context/AdminCmsContext';

interface AdminCmsOverlayProps {
  routeKey: string;
  routeLabel: string;
  onNavigateAdmin?: () => void;
}

interface TextEditTarget {
  key: string;
  original: string;
  current: string;
  tag: string;
  page: string;
  segments?: { key: string; original: string; current: string }[];
}

interface ImageEditTarget {
  globalKey: string;
  slotKey: string;
  originalSrc: string;
  originalAlt: string;
  currentSrc: string;
  currentAlt: string;
  activeOverrideKey: string | null;
  page: string;
}

interface ScannedPageImage {
  slotKey: string;
  globalKey: string;
  originalSrc: string;
  originalAlt: string;
  currentSrc: string;
  currentAlt: string;
  isEdited: boolean;
}

interface HoverBoxState {
  top: number;
  left: number;
  width: number;
  height: number;
  kind: 'text' | 'image';
  label: string;
}

const SKIP_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'NOSCRIPT',
  'SVG',
  'PATH',
  'CIRCLE',
  'RECT',
  'LINE',
  'POLYGON',
  'POLYLINE',
  'INPUT',
  'TEXTAREA',
  'SELECT',
  'OPTION',
  'IFRAME',
  'CANVAS',
  'VIDEO',
  'AUDIO',
  'BR',
  'HR',
]);

// Track original text node arrays per element so resetting restores exact React text nodes without DOM corruption
const originalLeafNodesMap = new WeakMap<HTMLElement, string[]>();
const originalSingleTextNodeMap = new WeakMap<Text, string>();

function normalizeKeyText(text: string): string {
  return text.replace(/\s+/g, ' ').trim().slice(0, 140);
}

function getScopeForElement(el: Element, routeKey: string): string {
  if (el.closest('header')) return 'header';
  if (el.closest('footer')) return 'footer';
  return routeKey;
}

function isInsideCmsUi(node: Node | null): boolean {
  if (!node) return false;
  const el = node.nodeType === Node.ELEMENT_NODE ? (node as Element) : node.parentElement;
  return Boolean(el?.closest('[data-cms-ui="true"]'));
}

function isSliderNavControl(el: Element | null): boolean {
  if (!el) return false;
  const btn = el.closest('button');
  if (!btn) return false;
  const label = (btn.getAttribute('aria-label') || '').toLowerCase();
  if (
    label.includes('önceki') ||
    label.includes('sonraki') ||
    label.includes('duraklat') ||
    label.includes('oynat') ||
    label.includes('geç') ||
    label.includes('kapat') ||
    label.includes('slayt')
  ) {
    return true;
  }
  return false;
}

function getDirectTextNodes(el: HTMLElement): Text[] {
  const nodes: Text[] = [];
  for (let i = 0; i < el.childNodes.length; i += 1) {
    const child = el.childNodes[i];
    if (child.nodeType === Node.TEXT_NODE) {
      nodes.push(child as Text);
    }
  }
  return nodes;
}

function getMeaningfulDirectTextNodes(el: HTMLElement): Text[] {
  return getDirectTextNodes(el).filter((n) => (n.nodeValue ?? '').trim().length > 0);
}

function isPureTextLeaf(el: HTMLElement): boolean {
  if (SKIP_TAGS.has(el.tagName)) return false;
  if (el.children.length > 0) return false;
  return (el.textContent ?? '').trim().length > 0;
}

function isIconPlusTextLeaf(el: HTMLElement): boolean {
  if (SKIP_TAGS.has(el.tagName)) return false;
  if (el.children.length === 0) return false;
  for (let i = 0; i < el.children.length; i += 1) {
    if (el.children[i].tagName.toLowerCase() !== 'svg') {
      return false;
    }
  }
  return getMeaningfulDirectTextNodes(el).length > 0;
}

function isEditableTextElement(el: HTMLElement): boolean {
  if (SKIP_TAGS.has(el.tagName)) return false;
  if (isInsideCmsUi(el)) return false;
  if (isPureTextLeaf(el) || isIconPlusTextLeaf(el)) return true;
  return getMeaningfulDirectTextNodes(el).length > 0;
}

function findEditableTargetAtPoint(
  clientX: number,
  clientY: number,
  rawTarget: EventTarget | null,
): { kind: 'image'; img: HTMLImageElement } | { kind: 'text'; el: HTMLElement } | null {
  if (rawTarget instanceof Node && isInsideCmsUi(rawTarget)) return null;

  const stack = document.elementsFromPoint(clientX, clientY);
  for (const node of stack) {
    if (!(node instanceof HTMLElement)) continue;
    if (isInsideCmsUi(node)) return null;
    if (isSliderNavControl(node)) return null;

    if (node.tagName === 'IMG') {
      return { kind: 'image', img: node as HTMLImageElement };
    }
  }

  // Check if user directly clicked an editable text element
  let cur: HTMLElement | null =
    rawTarget instanceof HTMLElement
      ? rawTarget
      : rawTarget instanceof Node
        ? rawTarget.parentElement
        : null;

  while (cur && cur !== document.body) {
    if (isInsideCmsUi(cur)) return null;
    if (isSliderNavControl(cur)) return null;

    if (cur.tagName === 'IMG') {
      return { kind: 'image', img: cur as HTMLImageElement };
    }
    if (isEditableTextElement(cur)) {
      return { kind: 'text', el: cur };
    }
    // If clicking a figure/button wrapper that contains an <img> and no direct text, select its image
    if (cur.tagName === 'FIGURE' || cur.getAttribute('role') === 'img') {
      const nestedImg = cur.querySelector('img');
      if (nestedImg) {
        return { kind: 'image', img: nestedImg };
      }
    }
    cur = cur.parentElement;
  }

  return null;
}

function computePageScanAndApply(
  routeKey: string,
  textOverrides: Record<string, CmsTextEntry>,
  imageOverrides: Record<string, CmsImageEntry>,
): ScannedPageImage[] {
  const root = document.getElementById('root');
  if (!root) return [];

  const textOccurrences = new Map<string, number>();
  const imgOccurrences = new Map<string, number>();
  const scannedImages: ScannedPageImage[] = [];

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT);
  let node = walker.nextNode();

  while (node) {
    const el = node as HTMLElement;
    if (el.getAttribute('data-cms-ui') === 'true') {
      // Skip entire admin UI subtree
      let sibling: Node | null = el.nextSibling;
      let parent: Node | null = el.parentNode;
      while (!sibling && parent && parent !== root) {
        sibling = parent.nextSibling;
        parent = parent.parentNode;
      }
      if (!sibling) break;
      walker.currentNode = sibling;
      node = sibling;
      continue;
    }

    if (el.tagName === 'IMG') {
      const img = el as HTMLImageElement;
      const scope = getScopeForElement(img, routeKey);
      const origSrc = normalizeImageSrcKey(
        img.dataset.cmsOrigSrc || img.getAttribute('src') || '',
      );
      const origAlt = img.dataset.cmsOrigAlt ?? img.getAttribute('alt') ?? '';

      if (!img.dataset.cmsOrigSrc && origSrc) {
        img.dataset.cmsOrigSrc = origSrc;
      }
      if (img.dataset.cmsOrigAlt === undefined) {
        img.dataset.cmsOrigAlt = origAlt;
      }

      const baseImgKey = `${scope}::${origSrc}`;
      const occ = imgOccurrences.get(baseImgKey) ?? 0;
      imgOccurrences.set(baseImgKey, occ + 1);

      const slotKey = `slot:${scope}:${occ}:${origSrc}`;
      const globalKey = `src:${origSrc}`;
      img.dataset.cmsSlotKey = slotKey;
      img.dataset.cmsGlobalKey = globalKey;

      const slotOverride = imageOverrides[slotKey];
      const globalOverride = imageOverrides[globalKey];
      const activeOverride = slotOverride ?? globalOverride ?? null;

      // Apply to raw <img> elements (ResilientImage already handles React-native resolution,
      // and setting src/alt only when different is idempotent and safe for raw <img> like avatars/logos)
      const desiredSrc = activeOverride ? activeOverride.src : origSrc;
      const desiredAlt = activeOverride ? activeOverride.alt || origAlt : origAlt;

      if (desiredSrc && normalizeImageSrcKey(img.getAttribute('src') || '') !== normalizeImageSrcKey(desiredSrc)) {
        img.setAttribute('src', desiredSrc);
      }
      if ((img.getAttribute('alt') ?? '') !== desiredAlt) {
        img.setAttribute('alt', desiredAlt);
      }

      scannedImages.push({
        slotKey,
        globalKey,
        originalSrc: origSrc,
        originalAlt: origAlt,
        currentSrc: desiredSrc,
        currentAlt: desiredAlt,
        isEdited: Boolean(activeOverride),
      });

      node = walker.nextNode();
      continue;
    }

    if (!SKIP_TAGS.has(el.tagName)) {
      const scope = getScopeForElement(el, routeKey);
      const tag = el.tagName.toLowerCase();

      if (isPureTextLeaf(el) || isIconPlusTextLeaf(el)) {
        const directTextNodes = getDirectTextNodes(el);
        const meaningfulNodes = directTextNodes.filter((n) => (n.nodeValue ?? '').trim().length > 0);

        if (meaningfulNodes.length > 0) {
          if (!originalLeafNodesMap.has(el)) {
            originalLeafNodesMap.set(
              el,
              directTextNodes.map((n) => n.nodeValue ?? ''),
            );
          }
          const origValues = originalLeafNodesMap.get(el) ?? [];
          const origText = origValues.join('');
          const normOrig = normalizeKeyText(origText);

          if (normOrig.length > 0) {
            const baseKey = `${scope}::${tag}::${normOrig}`;
            const occ = textOccurrences.get(baseKey) ?? 0;
            textOccurrences.set(baseKey, occ + 1);
            const fullKey = `${baseKey}::${occ}`;

            el.dataset.cmsTextKey = fullKey;
            el.dataset.cmsOrigText = origText;

            const override = textOverrides[fullKey];
            if (override) {
              const targetNode = meaningfulNodes[0] ?? directTextNodes[0];
              if (targetNode && targetNode.nodeValue !== override.value) {
                targetNode.nodeValue = override.value;
              }
              for (const other of directTextNodes) {
                if (other !== targetNode && other.nodeValue !== '') {
                  other.nodeValue = '';
                }
              }
              el.dataset.cmsApplied = '1';
            } else if (el.dataset.cmsApplied === '1') {
              // Restore exact original React text node values
              directTextNodes.forEach((txtNode, idx) => {
                const origVal = origValues[idx] ?? '';
                if (txtNode.nodeValue !== origVal) {
                  txtNode.nodeValue = origVal;
                }
              });
              delete el.dataset.cmsApplied;
            }
          }
        }
      } else {
        // Mixed element with inline children (e.g., <p>Text <strong>Bold</strong> more text</p>)
        const meaningfulNodes = getMeaningfulDirectTextNodes(el);
        if (meaningfulNodes.length > 0) {
          const segmentKeys: string[] = [];
          meaningfulNodes.forEach((txtNode, segIdx) => {
            if (!originalSingleTextNodeMap.has(txtNode)) {
              originalSingleTextNodeMap.set(txtNode, txtNode.nodeValue ?? '');
            }
            const origSeg = originalSingleTextNodeMap.get(txtNode) ?? '';
            const normSeg = normalizeKeyText(origSeg);
            if (!normSeg) return;

            const baseKey = `${scope}::${tag}#${segIdx}::${normSeg}`;
            const occ = textOccurrences.get(baseKey) ?? 0;
            textOccurrences.set(baseKey, occ + 1);
            const fullKey = `${baseKey}::${occ}`;
            segmentKeys.push(fullKey);

            const override = textOverrides[fullKey];
            if (override) {
              if (txtNode.nodeValue !== override.value) {
                txtNode.nodeValue = override.value;
              }
              el.dataset.cmsMixedApplied = '1';
            } else if (el.dataset.cmsMixedApplied === '1') {
              if (txtNode.nodeValue !== origSeg) {
                txtNode.nodeValue = origSeg;
              }
            }
          });

          if (segmentKeys.length > 0) {
            el.dataset.cmsSegmentKeys = JSON.stringify(segmentKeys);
          }
        }
      }
    }

    node = walker.nextNode();
  }

  return scannedImages;
}

export function AdminCmsOverlay({
  routeKey,
  routeLabel,
  onNavigateAdmin,
}: AdminCmsOverlayProps) {
  const {
    isAdmin,
    editMode,
    hasPassword,
    loginModalOpen,
    drawerOpen,
    storageError,
    textOverrides,
    imageOverrides,
    textEditCount,
    imageEditCount,
    setLoginModalOpen,
    setDrawerOpen,
    setEditMode,
    clearStorageError,
    unlockWithoutPassword,
    setupAdminPassword,
    verifyAdminPassword,
    removeAdminPassword,
    logoutAdmin,
    saveTextOverride,
    resetTextOverride,
    saveImageOverride,
    resetImageOverride,
    resetAllOverrides,
    exportBackupJson,
    importBackupJson,
  } = useAdminCms();

  const [hoverBox, setHoverBox] = useState<HoverBoxState | null>(null);
  const [textTarget, setTextTarget] = useState<TextEditTarget | null>(null);
  const [textDraft, setTextDraft] = useState('');
  const [segmentDrafts, setSegmentDrafts] = useState<Record<string, string>>({});

  const [imageTarget, setImageTarget] = useState<ImageEditTarget | null>(null);
  const [imageSrcDraft, setImageSrcDraft] = useState('');
  const [imageAltDraft, setImageAltDraft] = useState('');
  const [imageScope, setImageScope] = useState<'global' | 'slot'>('global');
  const [isCompressingImage, setIsCompressingImage] = useState(false);
  const [imageUploadHint, setImageUploadHint] = useState('');
  const imageFileInputRef = useRef<HTMLInputElement | null>(null);

  // Login modal state
  const [loginPassword, setLoginPassword] = useState('');
  const [loginPasswordConfirm, setLoginPasswordConfirm] = useState('');
  const [loginError, setLoginError] = useState('');

  // Drawer state
  const [drawerTab, setDrawerTab] = useState<'images' | 'texts' | 'settings'>('images');
  const [scannedImages, setScannedImages] = useState<ScannedPageImage[]>([]);
  const [textSearch, setTextSearch] = useState('');
  const [confirmResetAll, setConfirmResetAll] = useState(false);
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [passwordStatusMsg, setPasswordStatusMsg] = useState('');
  const [backupStatusMsg, setBackupStatusMsg] = useState('');
  const importFileInputRef = useRef<HTMLInputElement | null>(null);

  const runApplyPass = useCallback(() => {
    const foundImages = computePageScanAndApply(routeKey, textOverrides, imageOverrides);
    setScannedImages(foundImages);
  }, [imageOverrides, routeKey, textOverrides]);

  // Apply overrides on mount, route change, state change, and DOM mutations
  useEffect(() => {
    let rafId = window.requestAnimationFrame(runApplyPass);
    const root = document.getElementById('root');
    if (!root) {
      return () => window.cancelAnimationFrame(rafId);
    }

    const observer = new MutationObserver((mutations) => {
      const relevant = mutations.some((m) => !isInsideCmsUi(m.target));
      if (!relevant) return;
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(runApplyPass);
    });

    observer.observe(root, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['src'],
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [runApplyPass]);

  // Refresh scanned images when drawer opens
  useEffect(() => {
    if (drawerOpen) {
      runApplyPass();
    }
  }, [drawerOpen, runApplyPass]);

  // Open image editor helper
  const openImageEditor = useCallback(
    (imgMeta: {
      globalKey: string;
      slotKey: string;
      originalSrc: string;
      originalAlt: string;
      currentSrc: string;
      currentAlt: string;
    }) => {
      const hasSlot = Boolean(imageOverrides[imgMeta.slotKey]);
      const hasGlobal = Boolean(imageOverrides[imgMeta.globalKey]);
      const activeKey = hasSlot ? imgMeta.slotKey : hasGlobal ? imgMeta.globalKey : null;
      setImageTarget({
        ...imgMeta,
        activeOverrideKey: activeKey,
        page: routeLabel,
      });
      setImageSrcDraft(imgMeta.currentSrc);
      setImageAltDraft(imgMeta.currentAlt);
      setImageScope(hasSlot ? 'slot' : 'global');
      setImageUploadHint('');
      setHoverBox(null);
    },
    [imageOverrides, routeLabel],
  );

  // Interactive hover highlight + click-to-edit capture listener
  useEffect(() => {
    if (!isAdmin || !editMode || textTarget || imageTarget || drawerOpen || loginModalOpen) {
      setHoverBox(null);
      return;
    }

    let hoverRaf = 0;

    const handleMouseMove = (event: MouseEvent) => {
      window.cancelAnimationFrame(hoverRaf);
      hoverRaf = window.requestAnimationFrame(() => {
        const found = findEditableTargetAtPoint(event.clientX, event.clientY, event.target);
        if (!found) {
          setHoverBox(null);
          return;
        }
        const targetEl = found.kind === 'image' ? found.img : found.el;
        const rect = targetEl.getBoundingClientRect();
        if (rect.width < 4 || rect.height < 4) {
          setHoverBox(null);
          return;
        }
        setHoverBox({
          top: rect.top,
          left: rect.left,
          width: rect.width,
          height: rect.height,
          kind: found.kind,
          label: found.kind === 'image' ? 'Fotoğrafı Değiştir' : 'Yazıyı Düzenle',
        });
      });
    };

    const handleScroll = () => {
      setHoverBox(null);
    };

    const handleClickCapture = (event: MouseEvent) => {
      if (isInsideCmsUi(event.target as Node | null)) return;
      if (event.target instanceof Element && isSliderNavControl(event.target)) return;

      const found = findEditableTargetAtPoint(event.clientX, event.clientY, event.target);
      if (!found) return;

      event.preventDefault();
      event.stopPropagation();

      if (found.kind === 'image') {
        // Ensure latest keys are stamped
        computePageScanAndApply(routeKey, textOverrides, imageOverrides);
        const img = found.img;
        const originalSrc = normalizeImageSrcKey(
          img.dataset.cmsOrigSrc || img.getAttribute('src') || '',
        );
        const originalAlt = img.dataset.cmsOrigAlt ?? img.getAttribute('alt') ?? '';
        const slotKey =
          img.dataset.cmsSlotKey || `slot:${getScopeForElement(img, routeKey)}:0:${originalSrc}`;
        const globalKey = img.dataset.cmsGlobalKey || `src:${originalSrc}`;

        openImageEditor({
          globalKey,
          slotKey,
          originalSrc,
          originalAlt,
          currentSrc: img.getAttribute('src') || originalSrc,
          currentAlt: img.getAttribute('alt') || originalAlt,
        });
        return;
      }

      // Text element clicked
      computePageScanAndApply(routeKey, textOverrides, imageOverrides);
      const el = found.el;
      const scope = getScopeForElement(el, routeKey);
      const pageName =
        scope === 'header' ? 'Üst Menü' : scope === 'footer' ? 'Alt Bilgi (Footer)' : routeLabel;

      if (el.dataset.cmsTextKey) {
        const key = el.dataset.cmsTextKey;
        const original = el.dataset.cmsOrigText ?? el.textContent ?? '';
        const current = textOverrides[key]?.value ?? original;
        setTextTarget({
          key,
          original,
          current,
          tag: el.tagName.toLowerCase(),
          page: pageName,
        });
        setTextDraft(current);
        setSegmentDrafts({});
        setHoverBox(null);
        return;
      }

      if (el.dataset.cmsSegmentKeys) {
        try {
          const keys = JSON.parse(el.dataset.cmsSegmentKeys) as string[];
          const meaningfulNodes = getMeaningfulDirectTextNodes(el);
          const segments = keys
            .map((key, idx) => {
              const txtNode = meaningfulNodes[idx];
              if (!txtNode) return null;
              const original = originalSingleTextNodeMap.get(txtNode) ?? txtNode.nodeValue ?? '';
              const current = textOverrides[key]?.value ?? original;
              return { key, original, current };
            })
            .filter((item): item is { key: string; original: string; current: string } =>
              Boolean(item),
            );

          if (segments.length === 1) {
            setTextTarget({
              key: segments[0].key,
              original: segments[0].original,
              current: segments[0].current,
              tag: el.tagName.toLowerCase(),
              page: pageName,
            });
            setTextDraft(segments[0].current);
            setSegmentDrafts({});
            setHoverBox(null);
          } else if (segments.length > 1) {
            const draftMap: Record<string, string> = {};
            segments.forEach((seg) => {
              draftMap[seg.key] = seg.current;
            });
            setTextTarget({
              key: segments[0].key,
              original: segments[0].original,
              current: segments[0].current,
              tag: el.tagName.toLowerCase(),
              page: pageName,
              segments,
            });
            setSegmentDrafts(draftMap);
            setHoverBox(null);
          }
        } catch {
          // ignore malformed segment keys
        }
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true, capture: true });
    window.addEventListener('click', handleClickCapture, true);

    return () => {
      window.cancelAnimationFrame(hoverRaf);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('click', handleClickCapture, true);
    };
  }, [
    drawerOpen,
    editMode,
    imageOverrides,
    imageTarget,
    isAdmin,
    loginModalOpen,
    openImageEditor,
    routeKey,
    routeLabel,
    textOverrides,
    textTarget,
  ]);

  // Escape key closes active modal
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (textTarget) setTextTarget(null);
      else if (imageTarget) setImageTarget(null);
      else if (loginModalOpen) setLoginModalOpen(false);
      else if (drawerOpen) setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen, imageTarget, loginModalOpen, setDrawerOpen, setLoginModalOpen, textTarget]);

  const handleSaveTextModal = () => {
    if (!textTarget) return;
    if (textTarget.segments && textTarget.segments.length > 1) {
      textTarget.segments.forEach((seg) => {
        saveTextOverride({
          key: seg.key,
          original: seg.original,
          value: segmentDrafts[seg.key] ?? seg.original,
          tag: textTarget.tag,
          page: textTarget.page,
        });
      });
    } else {
      saveTextOverride({
        key: textTarget.key,
        original: textTarget.original,
        value: textDraft,
        tag: textTarget.tag,
        page: textTarget.page,
      });
    }
    setTextTarget(null);
  };

  const handleResetTextModal = () => {
    if (!textTarget) return;
    if (textTarget.segments && textTarget.segments.length > 1) {
      textTarget.segments.forEach((seg) => resetTextOverride(seg.key));
    } else {
      resetTextOverride(textTarget.key);
    }
    setTextTarget(null);
  };

  const handleImageFileSelected = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setImageUploadHint('Lütfen geçerli bir görsel dosyası seçin (PNG, JPG, WEBP).');
      return;
    }
    setIsCompressingImage(true);
    setImageUploadHint('');
    try {
      const compressed = await compressImageFile(file);
      const kb = Math.max(1, Math.round((compressed.length * 3) / 4 / 1024));
      setImageSrcDraft(compressed);
      setImageUploadHint(`Görsel hazırlandı (${kb} KB). Kaydet butonuna basarak uygulayın.`);
    } catch {
      setImageUploadHint('Görsel işlenirken bir hata oluştu. Lütfen başka bir dosya deneyin.');
    } finally {
      setIsCompressingImage(false);
    }
  };

  const handleSaveImageModal = () => {
    if (!imageTarget) return;
    const cleanSrc = imageSrcDraft.trim();
    if (!cleanSrc) return;
    const targetKey = imageScope === 'slot' ? imageTarget.slotKey : imageTarget.globalKey;

    // If switching scope, remove the old scope key so there are no conflicting overrides
    if (imageTarget.activeOverrideKey && imageTarget.activeOverrideKey !== targetKey) {
      resetImageOverride(imageTarget.activeOverrideKey);
    }

    saveImageOverride({
      key: targetKey,
      src: cleanSrc,
      alt: imageAltDraft.trim() || imageTarget.originalAlt,
      originalSrc: imageTarget.originalSrc,
      originalAlt: imageTarget.originalAlt,
      page: imageTarget.page,
    });
    setImageTarget(null);
  };

  const handleResetImageModal = () => {
    if (!imageTarget) return;
    resetImageOverride(imageTarget.slotKey);
    resetImageOverride(imageTarget.globalKey);
    setImageTarget(null);
  };

  const handleLoginSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoginError('');

    if (!hasPassword) {
      if (loginPassword.trim().length < 4) {
        setLoginError('Şifre en az 4 karakter olmalıdır.');
        return;
      }
      if (loginPassword !== loginPasswordConfirm) {
        setLoginError('Girilen şifreler birbiriyle eşleşmiyor.');
        return;
      }
      await setupAdminPassword(loginPassword);
      setLoginPassword('');
      setLoginPasswordConfirm('');
      return;
    }

    const ok = await verifyAdminPassword(loginPassword);
    if (!ok) {
      setLoginError('Yönetici şifresi hatalı. Lütfen tekrar deneyin.');
      return;
    }
    setLoginPassword('');
  };

  const handleExportBackup = () => {
    const json = exportBackupJson();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `tallsoft-icerik-yedegi-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setBackupStatusMsg('Yedek dosyası indirildi.');
  };

  const handleImportBackup = async (file: File | undefined) => {
    if (!file) return;
    try {
      const raw = await file.text();
      const res = importBackupJson(raw);
      if (res.ok) {
        setBackupStatusMsg('Yedek başarıyla yüklendi ve siteye uygulandı.');
      } else {
        setBackupStatusMsg(res.error || 'Yedek yüklenemedi.');
      }
    } catch {
      setBackupStatusMsg('Dosya okunamadı.');
    }
  };

  // Deduplicate page images for the Media tab by globalKey (keeping slot info)
  const uniquePageImages = useMemo(() => {
    const map = new Map<string, ScannedPageImage>();
    scannedImages.forEach((img) => {
      if (!map.has(img.globalKey)) {
        map.set(img.globalKey, img);
      }
    });
    return Array.from(map.values());
  }, [scannedImages]);

  const savedTextList = useMemo(() => {
    const q = textSearch.trim().toLowerCase();
    return Object.values(textOverrides)
      .filter((entry) => {
        if (!q) return true;
        return (
          entry.value.toLowerCase().includes(q) ||
          entry.original.toLowerCase().includes(q) ||
          entry.page.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [textOverrides, textSearch]);

  const savedImageList = useMemo(
    () => Object.values(imageOverrides).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [imageOverrides],
  );

  return (
    <div data-cms-ui="true">
      {/* Live Hover Highlight Box (pointer-events-none) */}
      {isAdmin && editMode && hoverBox && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-[9990] rounded-lg border-2 border-dashed border-[#6c63ff] bg-[#6c63ff]/10 transition-all duration-75"
          style={{
            top: Math.max(0, hoverBox.top - 3),
            left: Math.max(0, hoverBox.left - 3),
            width: hoverBox.width + 6,
            height: hoverBox.height + 6,
          }}
        >
          <span className="absolute -top-6 left-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#161433] text-white text-[11px] font-semibold shadow-md whitespace-nowrap">
            {hoverBox.kind === 'image' ? (
              <ImageIcon className="w-3 h-3 text-[#c4c1ff]" />
            ) : (
              <Edit3 className="w-3 h-3 text-[#c4c1ff]" />
            )}
            <span>{hoverBox.label}</span>
          </span>
        </div>
      )}

      {/* Storage Quota Warning Toast */}
      {storageError && (
        <div className="fixed top-4 right-4 z-[9998] max-w-sm bg-[#161433] text-white border border-amber-400/60 rounded-xl p-4 shadow-2xl flex items-start gap-3">
          <p className="text-xs leading-relaxed flex-1">{storageError}</p>
          <button
            type="button"
            onClick={clearStorageError}
            aria-label="Uyarıyı kapat"
            className="text-slate-300 hover:text-white shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Floating Bottom Admin Bar */}
      {isAdmin && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[9992] w-[calc(100%-24px)] max-w-3xl bg-[#161433]/95 backdrop-blur-md text-white border border-[#6c63ff]/50 rounded-2xl px-3.5 sm:px-4 py-2.5 shadow-[0_14px_40px_rgba(11,10,25,0.45)] flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#564fcc] shrink-0">
              <ShieldCheck className="w-4 h-4 text-white" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold leading-tight truncate">TALLSOFT Admin</p>
              <p className="text-[11px] text-[#c4c1ff] tabular-nums">
                {textEditCount} Yazı · {imageEditCount} Fotoğraf düzenlendi
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setEditMode(!editMode)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                editMode
                  ? 'bg-[#6c63ff] hover:bg-[#564fcc] text-white'
                  : 'bg-white/10 hover:bg-white/20 text-slate-200 border border-white/15'
              }`}
            >
              {editMode ? (
                <>
                  <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Düzenleme Açık</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Önizleme Modu</span>
                </>
              )}
            </button>

            {onNavigateAdmin && (
              <button
                type="button"
                onClick={onNavigateAdmin}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl bg-[#564fcc] hover:bg-[#4c45b3] text-white text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Operasyon</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl bg-white hover:bg-[#f0efff] text-[#161433] text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <ImageIcon className="w-3.5 h-3.5 text-[#564fcc]" aria-hidden="true" />
              <span>Medya &amp; İçerik</span>
            </button>

            <button
              type="button"
              onClick={logoutAdmin}
              title="Yönetici modundan çık"
              className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-xl bg-white/10 hover:bg-rose-500/80 text-slate-200 hover:text-white text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Çıkış</span>
            </button>
          </div>
        </div>
      )}

      {/* Admin Login / Setup Modal */}
      {loginModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Yönetici Girişi"
          onClick={() => setLoginModalOpen(false)}
          className="fixed inset-0 z-[9996] bg-[#0b0a19]/75 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white border border-[#d3d0ff] rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-4 bg-[#161433] text-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#564fcc]">
                  <Lock className="w-4 h-4 text-white" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-base font-bold">TALLSOFT Yönetici Girişi</h2>
                  <p className="text-[11px] text-[#c4c1ff]">
                    Tüm yazı ve fotoğrafları canlı olarak düzenleyin
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLoginModalOpen(false)}
                aria-label="Kapat"
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 inline-flex items-center justify-center text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleLoginSubmit} className="p-6 space-y-4">
              {!hasPassword ? (
                <>
                  <p className="text-xs sm:text-sm leading-relaxed text-slate-600">
                    İlk kez yönetici panelini açıyorsunuz. Site içeriklerini korumak için kendi
                    yönetici şifrenizi belirleyebilir veya hemen tek tıkla düzenlemeye
                    başlayabilirsiniz.
                  </p>

                  <button
                    type="button"
                    onClick={unlockWithoutPassword}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[46px] rounded-xl bg-[#564fcc] hover:bg-[#4c45b3] text-white text-sm font-semibold transition-colors"
                  >
                    <Edit3 className="w-4 h-4" aria-hidden="true" />
                    <span>Hemen Yönetici Modunu Başlat</span>
                  </button>

                  <div className="relative py-1 flex items-center">
                    <div className="flex-1 border-t border-[#e2e0ff]" />
                    <span className="px-3 text-[11px] font-medium text-slate-400">
                      veya şifre ile koruyun
                    </span>
                    <div className="flex-1 border-t border-[#e2e0ff]" />
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#161433] mb-1">
                        Yeni Yönetici Şifresi
                      </label>
                      <input
                        type="password"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="En az 4 karakter"
                        className="w-full px-3.5 py-2.5 min-h-[42px] rounded-xl border border-[#d3d0ff] focus:outline-none focus:border-[#564fcc] text-sm text-[#161433]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#161433] mb-1">
                        Şifre Tekrar
                      </label>
                      <input
                        type="password"
                        value={loginPasswordConfirm}
                        onChange={(e) => setLoginPasswordConfirm(e.target.value)}
                        placeholder="Şifreyi tekrar girin"
                        className="w-full px-3.5 py-2.5 min-h-[42px] rounded-xl border border-[#d3d0ff] focus:outline-none focus:border-[#564fcc] text-sm text-[#161433]"
                      />
                    </div>
                  </div>
                </>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs sm:text-sm text-slate-600">
                    Düzenleme modunu açmak için belirlediğiniz yönetici şifresini girin.
                  </p>
                  <div>
                    <label className="block text-xs font-semibold text-[#161433] mb-1">
                      Yönetici Şifresi
                    </label>
                    <input
                      type="password"
                      autoFocus
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Şifreniz"
                      className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#d3d0ff] focus:outline-none focus:border-[#564fcc] text-sm text-[#161433]"
                    />
                  </div>
                </div>
              )}

              {loginError && (
                <p className="text-xs font-medium text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl text-sm font-semibold transition-colors ${
                  hasPassword
                    ? 'bg-[#564fcc] hover:bg-[#4c45b3] text-white'
                    : 'bg-[#f0efff] hover:bg-[#e2e0ff] text-[#4c45b3] border border-[#c4c1ff]'
                }`}
              >
                <KeyRound className="w-4 h-4" aria-hidden="true" />
                <span>{hasPassword ? 'Yönetici Girişi Yap' : 'Şifre Oluştur ve Giriş Yap'}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Inline Text Editor Modal */}
      {textTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Yazı Düzenleme"
          onClick={() => setTextTarget(null)}
          className="fixed inset-0 z-[9997] bg-[#0b0a19]/75 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-white border border-[#d3d0ff] rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-3.5 bg-[#f0efff] border-b border-[#d3d0ff] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <Type className="w-4 h-4 text-[#564fcc] shrink-0" />
                <div className="min-w-0">
                  <h3 className="font-display text-sm sm:text-base font-bold text-[#161433] truncate">
                    Yazıyı Düzenle
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {textTarget.page} · &lt;{textTarget.tag}&gt;
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setTextTarget(null)}
                aria-label="Kapat"
                className="w-8 h-8 rounded-lg border border-[#d3d0ff] bg-white hover:bg-[#e2e0ff]/60 inline-flex items-center justify-center text-[#161433]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {textTarget.segments && textTarget.segments.length > 1 ? (
                <div className="space-y-3">
                  <p className="text-xs text-slate-500">
                    Bu paragraf içinde kalın veya bağlantılı bölümler bulunuyor. Her metin parçasını
                    ayrı ayrı düzenleyebilirsiniz:
                  </p>
                  {textTarget.segments.map((seg, idx) => (
                    <div key={seg.key} className="space-y-1">
                      <label className="block text-xs font-semibold text-[#161433]">
                        Metin Parçası {idx + 1}
                      </label>
                      <textarea
                        rows={2}
                        value={segmentDrafts[seg.key] ?? seg.current}
                        onChange={(e) =>
                          setSegmentDrafts((prev) => ({ ...prev, [seg.key]: e.target.value }))
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#d3d0ff] focus:outline-none focus:border-[#564fcc] focus:ring-2 focus:ring-[#6c63ff]/25 text-sm text-[#161433] leading-relaxed"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-[#161433]">Yeni Metin</label>
                    <span className="text-[11px] text-slate-400 tabular-nums">
                      {textDraft.length} karakter
                    </span>
                  </div>
                  <textarea
                    autoFocus
                    rows={Math.min(8, Math.max(3, Math.ceil(textDraft.length / 68)))}
                    value={textDraft}
                    onChange={(e) => setTextDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                        e.preventDefault();
                        handleSaveTextModal();
                      }
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#d3d0ff] focus:outline-none focus:border-[#564fcc] focus:ring-2 focus:ring-[#6c63ff]/25 text-sm text-[#161433] leading-relaxed"
                  />
                  {textDraft !== textTarget.original && (
                    <div className="rounded-lg bg-[#f8f7ff] border border-[#e2e0ff] px-3 py-2 text-[11px] text-slate-500">
                      <span className="font-semibold text-[#161433]">Orijinal metin: </span>
                      {textTarget.original}
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#e2e0ff]">
                <button
                  type="button"
                  onClick={handleResetTextModal}
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl border border-[#d3d0ff] bg-white hover:bg-[#f0efff] text-xs font-semibold text-slate-600 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Orijinale Dön</span>
                </button>

                <div className="flex items-center gap-2 ml-auto">
                  <button
                    type="button"
                    onClick={() => setTextTarget(null)}
                    className="px-4 py-2 min-h-[40px] rounded-xl border border-[#d3d0ff] bg-white hover:bg-[#f0efff] text-xs font-semibold text-[#161433] transition-colors"
                  >
                    İptal
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveTextModal}
                    className="inline-flex items-center gap-1.5 px-5 py-2 min-h-[40px] rounded-xl bg-[#564fcc] hover:bg-[#4c45b3] text-white text-xs font-semibold transition-colors"
                  >
                    <Check className="w-4 h-4" />
                    <span>Kaydet</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Photo Editor Modal */}
      {imageTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Fotoğraf Düzenleme"
          onClick={() => setImageTarget(null)}
          className="fixed inset-0 z-[9997] bg-[#0b0a19]/75 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-white border border-[#d3d0ff] rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
          >
            <div className="px-5 py-3.5 bg-[#f0efff] border-b border-[#d3d0ff] flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <ImageIcon className="w-4 h-4 text-[#564fcc] shrink-0" />
                <div className="min-w-0">
                  <h3 className="font-display text-sm sm:text-base font-bold text-[#161433] truncate">
                    Fotoğrafı Değiştir
                  </h3>
                  <p className="text-[11px] text-slate-500 truncate">{imageTarget.page}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setImageTarget(null)}
                aria-label="Kapat"
                className="w-8 h-8 rounded-lg border border-[#d3d0ff] bg-white hover:bg-[#e2e0ff]/60 inline-flex items-center justify-center text-[#161433]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto">
              {/* Live Preview */}
              <div className="w-full h-48 sm:h-56 rounded-xl border border-[#d3d0ff] bg-[#f8f7ff] flex items-center justify-center overflow-hidden p-3">
                {imageSrcDraft ? (
                  <img
                    src={imageSrcDraft}
                    alt={imageAltDraft || 'Önizleme'}
                    className="max-w-full max-h-full object-contain rounded-lg"
                  />
                ) : (
                  <p className="text-xs text-slate-400">Görsel önizlemesi yok</p>
                )}
              </div>

              {/* Upload From Device */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <input
                  ref={imageFileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    void handleImageFileSelected(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  disabled={isCompressingImage}
                  onClick={() => imageFileInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#564fcc] hover:bg-[#4c45b3] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold transition-colors"
                >
                  <Upload className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {isCompressingImage ? 'Görsel hazırlanıyor...' : 'Bilgisayardan Fotoğraf Seç'}
                  </span>
                </button>
                <p className="text-[11px] text-slate-500">
                  PNG, JPG, WEBP veya SVG yükleyebilirsiniz.
                </p>
              </div>

              {imageUploadHint && (
                <p className="text-xs font-medium text-[#4c45b3] bg-[#f0efff] border border-[#d3d0ff] rounded-lg px-3 py-2">
                  {imageUploadHint}
                </p>
              )}

              {/* Direct URL */}
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#161433]">
                  veya Görsel URL Adresi
                </label>
                <input
                  type="text"
                  value={imageSrcDraft.startsWith('data:image/') ? '' : imageSrcDraft}
                  onChange={(e) => {
                    setImageSrcDraft(e.target.value);
                    setImageUploadHint('');
                  }}
                  placeholder={
                    imageSrcDraft.startsWith('data:image/')
                      ? 'Yüklenen yerel görsel aktif (değiştirmek için URL yapıştırın)'
                      : 'https://... veya /assets/...'
                  }
                  className="w-full px-3.5 py-2.5 min-h-[42px] rounded-xl border border-[#d3d0ff] focus:outline-none focus:border-[#564fcc] text-xs sm:text-sm text-[#161433]"
                />
              </div>

              {/* Alt Text */}
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#161433]">
                  Alt Metin (Açıklama / SEO)
                </label>
                <input
                  type="text"
                  value={imageAltDraft}
                  onChange={(e) => setImageAltDraft(e.target.value)}
                  placeholder="Görsel açıklaması"
                  className="w-full px-3.5 py-2.5 min-h-[42px] rounded-xl border border-[#d3d0ff] focus:outline-none focus:border-[#564fcc] text-xs sm:text-sm text-[#161433]"
                />
              </div>

              {/* Scope Selection */}
              <div className="rounded-xl bg-[#f8f7ff] border border-[#e2e0ff] p-3 space-y-2">
                <p className="text-[11px] font-semibold text-[#161433]">Uygulama Kapsamı</p>
                <div className="flex flex-wrap gap-3 text-xs">
                  <label className="inline-flex items-center gap-2 cursor-pointer text-slate-700">
                    <input
                      type="radio"
                      name="cms-img-scope"
                      checked={imageScope === 'global'}
                      onChange={() => setImageScope('global')}
                      className="accent-[#564fcc]"
                    />
                    <span>Bu görselin geçtiği tüm yerlerde değiştir</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer text-slate-700">
                    <input
                      type="radio"
                      name="cms-img-scope"
                      checked={imageScope === 'slot'}
                      onChange={() => setImageScope('slot')}
                      className="accent-[#564fcc]"
                    />
                    <span>Yalnızca bu konumda değiştir</span>
                  </label>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#e2e0ff]">
                <button
                  type="button"
                  onClick={handleResetImageModal}
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl border border-[#d3d0ff] bg-white hover:bg-[#f0efff] text-xs font-semibold text-slate-600 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Orijinale Dön</span>
                </button>

                <div className="flex items-center gap-2 ml-auto">
                  <button
                    type="button"
                    onClick={() => setImageTarget(null)}
                    className="px-4 py-2 min-h-[40px] rounded-xl border border-[#d3d0ff] bg-white hover:bg-[#f0efff] text-xs font-semibold text-[#161433] transition-colors"
                  >
                    İptal
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveImageModal}
                    disabled={!imageSrcDraft.trim() || isCompressingImage}
                    className="inline-flex items-center gap-1.5 px-5 py-2 min-h-[40px] rounded-xl bg-[#564fcc] hover:bg-[#4c45b3] disabled:opacity-50 text-white text-xs font-semibold transition-colors"
                  >
                    <Check className="w-4 h-4" />
                    <span>Kaydet</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Slide-Over Admin CMS Drawer */}
      {isAdmin && drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Yönetici Medya ve İçerik Paneli"
          onClick={() => setDrawerOpen(false)}
          className="fixed inset-0 z-[9995] bg-[#0b0a19]/60 backdrop-blur-xs flex justify-end"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white h-full shadow-2xl border-l border-[#d3d0ff] flex flex-col"
          >
            {/* Drawer Header */}
            <div className="px-5 py-4 bg-[#161433] text-white flex items-center justify-between gap-3 shrink-0">
              <div>
                <h2 className="font-display text-base font-bold">Site İçerik ve Medya Yönetimi</h2>
                <p className="text-[11px] text-[#c4c1ff]">
                  Aktif sayfa: {routeLabel} · {textEditCount} yazı, {imageEditCount} fotoğraf
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Paneli kapat"
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 inline-flex items-center justify-center text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Tabs */}
            <div className="px-4 pt-3 pb-2 bg-[#f8f7ff] border-b border-[#e2e0ff] grid grid-cols-3 gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setDrawerTab('images')}
                className={`inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-semibold transition-colors ${
                  drawerTab === 'images'
                    ? 'bg-[#564fcc] text-white'
                    : 'bg-white text-[#161433] border border-[#d3d0ff] hover:bg-[#f0efff]'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Fotoğraflar</span>
              </button>
              <button
                type="button"
                onClick={() => setDrawerTab('texts')}
                className={`inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-semibold transition-colors ${
                  drawerTab === 'texts'
                    ? 'bg-[#564fcc] text-white'
                    : 'bg-white text-[#161433] border border-[#d3d0ff] hover:bg-[#f0efff]'
                }`}
              >
                <Type className="w-3.5 h-3.5" />
                <span>Yazılar ({textEditCount})</span>
              </button>
              <button
                type="button"
                onClick={() => setDrawerTab('settings')}
                className={`inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-semibold transition-colors ${
                  drawerTab === 'settings'
                    ? 'bg-[#564fcc] text-white'
                    : 'bg-white text-[#161433] border border-[#d3d0ff] hover:bg-[#f0efff]'
                }`}
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Yedek &amp; Ayar</span>
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {drawerTab === 'images' && (
                <>
                  <div className="rounded-xl bg-[#f0efff]/70 border border-[#d3d0ff] p-3.5 text-xs text-slate-700 leading-relaxed">
                    Düzenleme Modu açıkken sayfadaki herhangi bir fotoğrafa doğrudan tıklayabilir
                    veya aşağıdan bu sayfadaki tüm slider ve görselleri (gizli slaytlar dahil) tek
                    tıkla değiştirebilirsiniz.
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#564fcc]">
                      Bu Sayfadaki Fotoğraflar ({uniquePageImages.length})
                    </h3>

                    {uniquePageImages.length === 0 ? (
                      <p className="text-xs text-slate-500">Bu sayfada görsel bulunamadı.</p>
                    ) : (
                      <div className="space-y-2.5">
                        {uniquePageImages.map((img) => (
                          <div
                            key={img.slotKey}
                            className="flex items-center gap-3 p-3 rounded-xl border border-[#d3d0ff] bg-white hover:border-[#6c63ff] transition-colors"
                          >
                            <div className="w-16 h-12 rounded-lg border border-[#e2e0ff] bg-[#f8f7ff] overflow-hidden flex items-center justify-center shrink-0 p-1">
                              <img
                                src={img.currentSrc}
                                alt={img.currentAlt}
                                className="max-w-full max-h-full object-contain"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-semibold text-[#161433] truncate">
                                {img.currentAlt || 'İsimsiz görsel'}
                              </p>
                              <p className="text-[11px] text-slate-500 truncate">
                                {img.isEdited ? 'Düzenlendi' : img.originalSrc}
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => openImageEditor(img)}
                                className="px-3 py-1.5 rounded-lg bg-[#564fcc] hover:bg-[#4c45b3] text-white text-xs font-semibold transition-colors"
                              >
                                Değiştir
                              </button>
                              {img.isEdited && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    resetImageOverride(img.slotKey);
                                    resetImageOverride(img.globalKey);
                                  }}
                                  title="Orijinale dön"
                                  className="p-1.5 rounded-lg border border-[#d3d0ff] hover:bg-[#f0efff] text-slate-600"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {savedImageList.length > 0 && (
                    <div className="pt-4 border-t border-[#e2e0ff] space-y-2.5">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#564fcc]">
                        Tüm Sitede Değiştirilen Fotoğraflar ({savedImageList.length})
                      </h3>
                      {savedImageList.map((entry: CmsImageEntry) => (
                        <div
                          key={entry.key}
                          className="flex items-center gap-3 p-2.5 rounded-xl border border-[#e2e0ff] bg-[#f8f7ff]"
                        >
                          <div className="w-14 h-10 rounded-lg border border-[#d3d0ff] bg-white overflow-hidden flex items-center justify-center shrink-0 p-0.5">
                            <img
                              src={entry.src}
                              alt={entry.alt}
                              className="max-w-full max-h-full object-contain"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-[#161433] truncate">
                              {entry.alt || entry.originalAlt || 'Görsel'}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate">{entry.page}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => resetImageOverride(entry.key)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#d3d0ff] bg-white hover:bg-rose-50 text-xs font-semibold text-slate-600 hover:text-rose-600 transition-colors"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Sıfırla</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {drawerTab === 'texts' && (
                <div className="space-y-4">
                  <div className="rounded-xl bg-[#f0efff]/70 border border-[#d3d0ff] p-3.5 text-xs text-slate-700 leading-relaxed">
                    <strong>Canlı Yazı Düzenleme:</strong> Alt çubuktan{' '}
                    <strong>Düzenleme Açık</strong> konumundayken sayfadaki herhangi bir başlığa,
                    paragrafa, tablo hücresine veya butona tıklayarak anında değiştirebilirsiniz.
                  </div>

                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={textSearch}
                      onChange={(e) => setTextSearch(e.target.value)}
                      placeholder="Düzenlenen yazılarda ara..."
                      className="w-full pl-9 pr-3.5 py-2.5 min-h-[42px] rounded-xl border border-[#d3d0ff] focus:outline-none focus:border-[#564fcc] text-xs sm:text-sm"
                    />
                  </div>

                  {savedTextList.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#c4c1ff] p-6 text-center space-y-1.5">
                      <p className="text-sm font-semibold text-[#161433]">
                        Henüz düzenlenmiş yazı yok
                      </p>
                      <p className="text-xs text-slate-500">
                        Paneli kapatıp sayfadaki istediğiniz herhangi bir yazıya tıklayarak
                        düzenlemeye başlayın.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {savedTextList.map((entry) => (
                        <div
                          key={entry.key}
                          className="rounded-xl border border-[#d3d0ff] bg-white p-3.5 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold text-[#564fcc]">
                              {entry.page} · &lt;{entry.tag}&gt;
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setTextTarget({
                                    key: entry.key,
                                    original: entry.original,
                                    current: entry.value,
                                    tag: entry.tag,
                                    page: entry.page,
                                  });
                                  setTextDraft(entry.value);
                                  setSegmentDrafts({});
                                }}
                                className="px-2.5 py-1 rounded-lg bg-[#f0efff] hover:bg-[#e2e0ff] text-[11px] font-semibold text-[#4c45b3]"
                              >
                                Düzenle
                              </button>
                              <button
                                type="button"
                                onClick={() => resetTextOverride(entry.key)}
                                className="px-2.5 py-1 rounded-lg border border-[#d3d0ff] hover:bg-rose-50 text-[11px] font-semibold text-slate-600 hover:text-rose-600"
                              >
                                Sıfırla
                              </button>
                            </div>
                          </div>
                          <p className="text-xs font-medium text-[#161433] leading-relaxed">
                            {entry.value}
                          </p>
                          <p className="text-[11px] text-slate-400 line-through truncate">
                            {entry.original}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {drawerTab === 'settings' && (
                <div className="space-y-5">
                  {/* Backup / Restore */}
                  <div className="rounded-xl border border-[#d3d0ff] p-4 space-y-3">
                    <h3 className="font-display text-sm font-bold text-[#161433]">
                      İçerik Yedekleme ve Geri Yükleme
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Yaptığınız tüm yazı ve fotoğraf değişikliklerini JSON dosyası olarak
                      indirebilir veya başka bir tarayıcıya aktarabilirsiniz.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={handleExportBackup}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-[#564fcc] hover:bg-[#4c45b3] text-white text-xs font-semibold transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Yedeği İndir (.json)</span>
                      </button>

                      <input
                        ref={importFileInputRef}
                        type="file"
                        accept="application/json,.json"
                        className="hidden"
                        onChange={(e) => {
                          void handleImportBackup(e.target.files?.[0]);
                          e.target.value = '';
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => importFileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl border border-[#c4c1ff] bg-[#f0efff] hover:bg-[#e2e0ff] text-[#4c45b3] text-xs font-semibold transition-colors"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Yedekten Yükle</span>
                      </button>
                    </div>
                    {backupStatusMsg && (
                      <p className="text-xs font-medium text-[#4c45b3]">{backupStatusMsg}</p>
                    )}
                  </div>

                  {/* Admin Password Management */}
                  <div className="rounded-xl border border-[#d3d0ff] p-4 space-y-3">
                    <h3 className="font-display text-sm font-bold text-[#161433]">
                      Yönetici Şifresi
                    </h3>
                    <p className="text-xs text-slate-600">
                      {hasPassword
                        ? 'Yönetici paneli şu anda şifre ile korunuyor. Aşağıdan şifrenizi güncelleyebilir veya kaldırabilirsiniz.'
                        : 'Şu anda şifre belirlenmemiş. Yönetici panelini korumak için yeni bir şifre belirleyebilirsiniz.'}
                    </p>
                    <div className="flex gap-2">
                      <input
                        type="password"
                        value={newPasswordInput}
                        onChange={(e) => setNewPasswordInput(e.target.value)}
                        placeholder="Yeni şifre (en az 4 karakter)"
                        className="flex-1 px-3 py-2 min-h-[40px] rounded-xl border border-[#d3d0ff] focus:outline-none focus:border-[#564fcc] text-xs"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          if (newPasswordInput.trim().length < 4) {
                            setPasswordStatusMsg('Şifre en az 4 karakter olmalıdır.');
                            return;
                          }
                          await setupAdminPassword(newPasswordInput);
                          setNewPasswordInput('');
                          setPasswordStatusMsg('Yönetici şifresi güncellendi.');
                        }}
                        className="px-3.5 py-2 min-h-[40px] rounded-xl bg-[#161433] hover:bg-[#0b0a19] text-white text-xs font-semibold whitespace-nowrap"
                      >
                        Kaydet
                      </button>
                    </div>
                    {hasPassword && (
                      <button
                        type="button"
                        onClick={() => {
                          removeAdminPassword();
                          setPasswordStatusMsg('Yönetici şifresi kaldırıldı.');
                        }}
                        className="text-xs font-semibold text-rose-600 hover:text-rose-700"
                      >
                        Şifre korumasını kaldır
                      </button>
                    )}
                    {passwordStatusMsg && (
                      <p className="text-xs font-medium text-[#4c45b3]">{passwordStatusMsg}</p>
                    )}
                  </div>

                  {/* Reset All */}
                  <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-4 space-y-3">
                    <h3 className="font-display text-sm font-bold text-rose-900">
                      Tüm Değişiklikleri Sıfırla
                    </h3>
                    <p className="text-xs text-rose-700 leading-relaxed">
                      Sitede yaptığınız tüm yazı ve fotoğraf düzenlemelerini silerek başlangıç
                      içeriklerine döner.
                    </p>
                    {!confirmResetAll ? (
                      <button
                        type="button"
                        onClick={() => setConfirmResetAll(true)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-xl bg-white border border-rose-300 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Varsayılan İçeriklere Dön</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            resetAllOverrides();
                            setConfirmResetAll(false);
                          }}
                          className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
                        >
                          Evet, Tümünü Sıfırla
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmResetAll(false)}
                          className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-slate-700 text-xs font-semibold"
                        >
                          Vazgeç
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

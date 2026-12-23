import Animated, { FadeInDown, FadeOut, LinearTransition, ReduceMotion } from 'react-native-reanimated';
import { MotionPressable } from '../components/motion/Motion';
import { displayFont } from '../theme/tokens';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSettings } from '../store/SettingsStore';
import { useNotes } from '../store/NotesStore';
import { useSnackbar } from '../components/Snackbar';
import { Icon, IconButton, Button, ThinDivider } from '../components/ui/primitives';
import { TagChipRow } from '../components/NoteBits';
import { useSheet, SheetList } from '../components/Sheet';
import * as ImagePicker from 'expo-image-picker';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'react-native';
import { ImageGrid } from '../components/ImageGrid';

import type { ScreenProps } from '../navigation/types';
import type { Block, BlockType, Note } from '../types';
import { uid, formatDateTime } from '../utils/format';
import { goBackSafe } from '../utils/nav';

const SAVE_AFTER = 700;

function placeholderFor(type: BlockType): string {
  switch (type) {
    case 'h1':
      return 'Heading 1';
    case 'h2':
      return 'Heading 2';
    case 'h3':
      return 'Heading 3';
    case 'bullet':
      return 'List item';
    case 'number':
      return 'List item';
    case 'checklist':
      return 'To-do item';
    case 'quote':
      return 'Quote…';
    case 'voice':
      return 'Voice transcript';
    default:
      return 'Write something…';
  }
}

function emptyBlock(type: BlockType = 'paragraph'): Block {
  return { id: uid(), type, text: '' };
}

export function NoteEditorScreen({ navigation, route }: ScreenProps<'Editor'>) {
  const { theme } = useSettings();
  const insets = useSafeAreaInsets();
  const t = theme.typography;
  const { notes, hydrated, dispatch } = useNotes();
  const { show } = useSnackbar();
  const { openSheet, closeSheet } = useSheet();

  const noteId = route.params?.noteId;
  const [draft, setDraft] = useState<Note | null>(null);
  const [saveState, setSaveState] = useState<'saved' | 'saving'>('saved');
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [viewer, setViewer] = useState<number | null>(null);

  const inputRefs = useRef<Record<string, TextInput | null>>({});
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const titleRef = useRef<TextInput | null>(null);
  const wasBlurred = useRef(false);

  const noteNotFound = useMemo(() => {
    if (!hydrated) return false;
    if (!noteId) return false;
    return !notes.some((n) => n.id === noteId && !n.deletedAt);
  }, [hydrated, noteId, notes]);

  // Load note into local draft
  useEffect(() => {
    if (hydrated && noteId) {
      const found = notes.find((n) => n.id === noteId);
      if (found && !found.deletedAt) setDraft(found);
    } else if (hydrated && !noteId) {
      // transient unsaved editor is not used; route always provides id
      goBackSafe(navigation);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  useFocusEffect(
    useCallback(() => {
      return () => {
        wasBlurred.current = true;
      };
    }, [])
  );

  useFocusEffect(
    useCallback(() => {
      if (!hydrated || !noteId || !wasBlurred.current) return;
      wasBlurred.current = false;
      const found = notes.find((n) => n.id === noteId);
      if (found && !found.deletedAt) setDraft(found);
    }, [hydrated, noteId, notes])
  );

  // Autofocus title only when note is brand-new (not when editing / converting blocks)
  useEffect(() => {
    if (!draft || !noteId) return;
    // Only autofocus if the note was created very recently and has only one empty block
    const isBrandNew = Date.now() - draft.createdAt < 3000;
    const isEmpty = draft.title === '' && draft.blocks.length <= 1 && draft.blocks[0]?.text === '';
    if (draft.title === '' && isEmpty && isBrandNew && !focusedId) {
      const timer = setTimeout(() => titleRef.current?.focus(), 350);
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, draft?.title, draft?.blocks.length, draft?.createdAt, focusedId]);

  // Keyboard visibility tracking
  useEffect(() => {
    const sh = Keyboard.addListener('keyboardDidShow', () => setKeyboardVisible(true));
    const hd = Keyboard.addListener('keyboardDidHide', () => setKeyboardVisible(false));
    return () => {
      sh.remove();
      hd.remove();
    };
  }, []);

  const commitUpdate = useCallback(
    (mutator: (d: Note) => Note) => {
      setDraft((prev) => {
        if (!prev) return prev;
        const next = mutator({ ...prev });
        if (saveTimer.current) clearTimeout(saveTimer.current);
        setSaveState('saving');
        saveTimer.current = setTimeout(() => {
          dispatch({ type: 'upsertNote', note: { ...next, updatedAt: Date.now() } });
          setSaveState('saved');
        }, SAVE_AFTER);
        return next;
      });
    },
    [dispatch]
  );

  const setTitle = (text: string) => commitUpdate((d) => ({ ...d, title: text }));

  const setBlockText = (id: string, text: string) =>
    commitUpdate((d) => ({
      ...d,
      blocks: d.blocks.map((b) => (b.id === id ? { ...b, text } : b)),
    }));

  const updateBlock = (id: string, patch: Partial<Block>) =>
    commitUpdate((d) => ({
      ...d,
      blocks: d.blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    }));

  const insertBlockAfter = (afterId: string | null, type: BlockType = 'paragraph', focus = true) => {
    const newBlock = emptyBlock(type);
    commitUpdate((d) => {
      const idx = afterId ? d.blocks.findIndex((b) => b.id === afterId) : d.blocks.length - 1;
      const blocks = [...d.blocks];
      blocks.splice(idx + 1, 0, newBlock);
      return { ...d, blocks };
    });
    if (focus) {
      setTimeout(() => {
        inputRefs.current[newBlock.id]?.focus();
        setFocusedId(newBlock.id);
      }, 60);
    }
  };

  const removeBlock = (id: string) => {
    commitUpdate((d) => {
      const idx = d.blocks.findIndex((b) => b.id === id);
      const blocks = d.blocks.filter((b) => b.id !== id);
      const focusId = blocks[Math.min(idx, blocks.length - 1)]?.id ?? null;
      if (focusId) setTimeout(() => inputRefs.current[focusId]?.focus(), 60);
      return { ...d, blocks };
    });
  };

  const moveBlock = (id: string, dir: -1 | 1) => {
    commitUpdate((d) => {
      const idx = d.blocks.findIndex((b) => b.id === id);
      const target = idx + dir;
      if (idx < 0 || target < 0 || target >= d.blocks.length) return d;
      const blocks = [...d.blocks];
      const [item] = blocks.splice(idx, 1);
      blocks.splice(target, 0, item);
      return { ...d, blocks };
    });
  };

  const duplicateBlock = (id: string) => {
    commitUpdate((d) => {
      const idx = d.blocks.findIndex((b) => b.id === id);
      const src = d.blocks[idx];
      if (!src) return d;
      const copy: Block = { ...src, id: uid() };
      const blocks = [...d.blocks];
      blocks.splice(idx + 1, 0, copy);
      return { ...d, blocks };
    });
  };

  const toggleChecklist = (id: string) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    commitUpdate((d) => ({
      ...d,
      blocks: d.blocks.map((b) => (b.id === id ? { ...b, checked: !b.checked } : b)),
    }));
  };

  const toggleFormat = (key: 'bold' | 'italic' | 'underline' | 'strike') => {
    if (!focusedId) return;
    commitUpdate((d) => ({
      ...d,
      blocks: d.blocks.map((b) =>
        b.id === focusedId ? { ...b, format: { ...(b.format ?? {}), [key]: !(b.format?.[key] ?? false) } } : b
      ),
    }));
  };

  const convertBlock = (id: string, type: BlockType) => {
    commitUpdate((d) => ({
      ...d,
      blocks: d.blocks.map((b) => (b.id === id ? { ...b, type, checked: false } : b)),
    }));
    // Keep focus on converted block after update
    setTimeout(() => {
      setFocusedId(id);
      inputRefs.current[id]?.focus();
    }, 50);
  };

  // Typing "/" on an empty paragraph opens the add-block sheet
  const handleBlockTextChange = (id: string, text: string) => {
    const block = draft?.blocks.find((b) => b.id === id);
    if (block && text === '/' && block.text === '' && block.type === 'paragraph') {
      setBlockText(id, '');
      openAddBlockSheet(id);
      return;
    }
    setBlockText(id, text);
  };

  const openAddBlockSheet = (afterId: string | null = null) => {
    const addOption = (label: string, description: string, icon: any, type: BlockType) => ({
      icon: <Icon name={icon} size={20} color={theme.colors.accent} />,
      label,
      description,
      onPress: () => insertBlockAfter(afterId, type),
    });
    openSheet(
      <SheetList
        title="Add to note"
        onClose={closeSheet}
        options={[
          addOption('Text', 'A paragraph', 'text-outline', 'paragraph'),
          { icon: <MaterialCommunityIcons name="format-header-1" size={20} color={theme.colors.accent} />, label: 'Heading', description: 'Large heading', onPress: () => insertBlockAfter(afterId, 'h1') },
          addOption('Checklist', 'Track completed items', 'checkbox-outline', 'checklist'),
          addOption('Bullet list', 'Simple bullets', 'list-outline', 'bullet'),
          addOption('Numbered list', 'Numbered steps', 'list-circle-outline', 'number'),
          addOption('Quote', 'Highlight a line', 'chatbox-ellipses-outline', 'quote'),
          addOption('Divider', 'Separate sections', 'remove-outline', 'divider'),
          { icon: <Icon name="image-outline" size={20} color={theme.colors.accent} />, label: 'Image', description: 'Add from gallery or camera', onPress: () => addImageFlow() },
          { icon: <Icon name="mic-outline" size={20} color={theme.colors.accent} />, label: 'Voice', description: 'Dictate a transcript', onPress: () => navigation.navigate('Voice', { noteId }) },
        ]}
      />
    );
  };

  const openBlockMenu = (id: string, type: BlockType) => {
    openSheet(
      <SheetList
        title="Block"
        onClose={closeSheet}
        options={[
          { icon: <Icon name="arrow-up-outline" size={20} />, label: 'Move up', onPress: () => moveBlock(id, -1) },
          { icon: <Icon name="arrow-down-outline" size={20} />, label: 'Move down', onPress: () => moveBlock(id, 1) },
          { icon: <Icon name="copy-outline" size={20} />, label: 'Duplicate', onPress: () => duplicateBlock(id) },
          {
            icon: <Icon name="git-branch-outline" size={20} />,
            label: 'Convert',
            onPress: () =>
              openSheet(
                <SheetList
                  title="Convert to"
                  onClose={closeSheet}
                  options={[
                    { label: 'Paragraph', onPress: () => convertBlock(id, 'paragraph') },
                    { label: 'Heading', onPress: () => convertBlock(id, 'h1') },
                    { label: 'Checklist', onPress: () => convertBlock(id, 'checklist') },
                    { label: 'Bullet list', onPress: () => convertBlock(id, 'bullet') },
                    { label: 'Numbered list', onPress: () => convertBlock(id, 'number') },
                    { label: 'Quote', onPress: () => convertBlock(id, 'quote') },
                    { label: 'Divider', onPress: () => convertBlock(id, 'divider') },
                  ]}
                />
              ),
          },
          { icon: <Icon name="trash-outline" size={20} />, label: 'Delete', destructive: true, onPress: () => removeBlock(id) },
        ]}
      />
    );
  };

  // ---- Sharing / clipboard / menu ----
  const buildPlainText = () => {
    const lines: string[] = [];
    let num = 0;
    draft?.blocks.forEach((b) => {
      switch (b.type) {
        case 'h1': lines.push(`# ${b.text}`); break;
        case 'h2': lines.push(`## ${b.text}`); break;
        case 'h3': lines.push(`### ${b.text}`); break;
        case 'bullet': lines.push(`• ${b.text}`); break;
        case 'number': num += 1; lines.push(`${num}. ${b.text}`); break;
        case 'checklist': lines.push(`[${b.checked ? 'x' : ' '}] ${b.text}`); break;
        case 'quote': lines.push(`> ${b.text}`); break;
        case 'divider': lines.push('—'); break;
        case 'voice': lines.push(`[voice] ${b.text}`); break;
        default: lines.push(b.text);
      }
    });
    return `${draft?.title || 'Untitled'}\n\n${lines.join('\n')}`.trim();
  };

  const shareNote = async () => {
    if (!draft) return;
    const text = buildPlainText();
    openSheet(
      <SheetList
        title="Share Note"
        onClose={closeSheet}
        options={[
          { icon: <Icon name="text-outline" size={20} />, label: 'Text', description: 'Title and contents as text', onPress: () => Share.share({ message: text }).catch(() => {}) },
          draft.images.length > 0
            ? { icon: <Icon name="images-outline" size={20} />, label: 'Text + Images', description: 'Include attached images', onPress: () => Share.share({ message: text, url: draft.images[0] }).catch(() => {}) }
            : { icon: <Icon name="images-outline" size={20} />, label: 'Text + Images', description: 'No images attached yet', disabled: true, onPress: () => {} },
        ]}
      />
    );
  };

  const copyNote = () => {
    Clipboard.setStringAsync(buildPlainText()).then(() => show('Note copied'));
  };

  const openNoteMenu = () => {
    if (!draft) return;
    const pinned = draft.pinned;
    openSheet(
      <SheetList
        onClose={closeSheet}
        options={[
          { icon: <Icon name="copy-outline" size={20} />, label: 'Duplicate', onPress: () => { dispatch({ type: 'createNote', note: { ...draft, id: uid(), pinned: false, createdAt: Date.now(), updatedAt: Date.now(), blocks: draft.blocks.map((b) => ({ ...b, id: uid() })) } }); show('Note duplicated'); } },
          { icon: <Icon name="copy-outline" size={20} />, label: 'Copy', onPress: copyNote },
          { icon: <Icon name="share-outline" size={20} />, label: 'Share', onPress: shareNote },
          { icon: <Icon name={pinned ? 'push-outline' : 'push'} size={20} />, label: pinned ? 'Unpin' : 'Pin', onPress: () => { dispatch({ type: 'togglePin', id: draft.id }); show(pinned ? 'Note unpinned' : 'Note pinned'); } },
          { icon: <Icon name="pricetags-outline" size={20} />, label: 'Tags', onPress: openTagsSheet },
          { icon: <Icon name="image-outline" size={20} />, label: 'Add Image', onPress: () => addImageFlow() },
          { icon: <Icon name="mic-outline" size={20} />, label: 'Voice Dictation', onPress: () => navigation.navigate('Voice', { noteId: draft.id }) },
          { icon: <Icon name="download-outline" size={20} />, label: 'Export', onPress: () => navigation.navigate('Export') },
          { icon: <Icon name="trash-outline" size={20} />, label: 'Move to Trash', destructive: true, onPress: () => { dispatch({ type: 'deleteNotes', ids: [draft.id] }); show('Note moved to Trash'); goBackSafe(navigation); } },
          { icon: <Icon name="flame-outline" size={20} />, label: 'Delete Permanently', destructive: true, onPress: () => { dispatch({ type: 'purgeNotes', ids: [draft.id] }); show('Note deleted'); goBackSafe(navigation); } },
        ]}
      />
    );
  };

  const openTagsSheet = () => {
    if (!draft) return;
    const onSubmit = (tags: string[]) => {
      dispatch({ type: 'updateTags', id: draft.id, tags });
      setDraft((p) => (p ? { ...p, tags } : p));
      show('Tags updated');
    };
    openSheet(<TagsEditor initial={draft.tags} onDone={onSubmit} />);
  };

  const addImageFlow = async () => {
    openSheet(
      <SheetList
        title="Add Image"
        onClose={closeSheet}
        options={[
          { icon: <Icon name="images-outline" size={20} />, label: 'Choose from Gallery', onPress: async () => { await pickImages('gallery'); } },
          { icon: <Icon name="camera-outline" size={20} />, label: 'Take Photo', onPress: async () => { await pickImages('camera'); } },
        ]}
      />
    );
  };

  const pickImages = async (source: 'gallery' | 'camera') => {
    if (!draft || draft.images.length >= 8) {
      if (draft) show('Maximum 8 images per note');
      return;
    }
    const remaining = 8 - draft.images.length;
    try {
      if (source === 'gallery') {
        const res = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          quality: 0.8,
          allowsMultipleSelection: true,
          selectionLimit: remaining,
        });
        if (res.canceled) return;
        const newUris = res.assets.map((a) => a.uri).slice(0, remaining);
        commitUpdate((d) => ({ ...d, images: [...d.images, ...newUris] }));
        show('Image added');
      } else {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) {
          show('Camera access is off. Allow it in Settings.');
          return;
        }
        const res = await ImagePicker.launchCameraAsync({ quality: 0.8 });
        if (res.canceled) return;
        commitUpdate((d) => ({ ...d, images: [...d.images, res.assets[0].uri] }));
        show('Image added');
      }
    } catch {
      show('Image unavailable');
    }
  };

  const removeImage = (index: number) => {
    commitUpdate((d) => ({ ...d, images: d.images.filter((_, i) => i !== index) }));
    show('Image removed');
  };

  if (noteNotFound) {
    return (
      <View style={[styles.noteMissing, { backgroundColor: theme.colors.bg }]}>
        <Icon name="document-outline" size={34} color={theme.colors.textFaint} />
        <Text style={[styles.missingTitle, { color: theme.colors.text }]}>Note not found</Text>
        <Button label="Go back" onPress={() => goBackSafe(navigation)} style={{ marginTop: 16 }} />
      </View>
    );
  }

  if (!draft) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.colors.bg, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={theme.colors.accent} />
      </View>
    );
  }

  const numCount = { current: 0 };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={0}
      style={styles.root}
    >
      <View style={[styles.topBar, { backgroundColor: theme.colors.bg, paddingTop: insets.top + 6 }]}>
        <IconButton icon="arrow-back" onPress={() => goBackSafe(navigation)} label="Back" />
        <Text style={[styles.saveState, { color: saveState === 'saved' ? theme.colors.textFaint : theme.colors.accent }]}>
          {saveState === 'saved' ? 'Saved locally' : 'Saving locally…'}
        </Text>
        <View style={styles.topActions}>
          <IconButton icon="share-outline" onPress={shareNote} label="Share" />
          <IconButton icon="ellipsis-horizontal" onPress={openNoteMenu} label="More" />
        </View>
      </View>

      <ScrollView
        style={{ flex: 1, backgroundColor: theme.colors.bg }}
        contentContainerStyle={styles.editorContent}
        keyboardShouldPersistTaps="handled"
      >
        <TextInput
          ref={titleRef}
          value={draft.title}
          placeholder="Untitled"
          placeholderTextColor={theme.colors.textFaint}
          onChangeText={setTitle}
          autoCorrect={false}
          multiline
          style={[styles.titleInput, { color: theme.colors.text, fontSize: t.noteTitle }]}
        />

        <View style={[styles.editorTipWrap, { backgroundColor: theme.colors.accentSoft, borderColor: theme.colors.accentSoftBorder }]}>
          <Text style={[styles.editorTip, { color: theme.colors.accent, fontSize: t.metadata }]}>
            Tap a line handle for options. Type / on an empty line for blocks.
          </Text>
        </View>

        {draft.blocks.map((block, idx) => (
          <EditorBlock
            key={block.id}
            block={block}
            blockIndex={idx}
            isFocused={focusedId === block.id}
            onFocus={() => setFocusedId(block.id)}
            onBlur={() => setFocusedId((f) => (f === block.id ? null : f))}
            onText={(text) => handleBlockTextChange(block.id, text)}
            onToggleCheck={() => toggleChecklist(block.id)}
            onOpenMenu={() => openBlockMenu(block.id, block.type)}
            onAddBelow={() => insertBlockAfter(block.id, 'paragraph')}
            onDelete={() => removeBlock(block.id)}
            numCount={numCount}
            onRegisterRef={(id, el) => { inputRefs.current[id] = el; }}
          />
        ))}

        <MotionPressable
          onPress={() => insertBlockAfter(null, 'paragraph')}
          style={({ pressed }) => [styles.addBlockRow, { backgroundColor: pressed ? theme.colors.pressed : 'transparent' }]}
        >
          <Icon name="add" size={18} color={theme.colors.textFaint} />
          <Text style={[styles.addBlockText, { color: theme.colors.textFaint }]}>Add to note</Text>
        </MotionPressable>

        <ThinDivider style={{ marginTop: 24 }} />

        <ImageGrid
          images={draft.images}
          onOpen={(i) => setViewer(i)}
          onRemove={removeImage}
          onAddImage={() => addImageFlow()}
        />

        <View style={styles.tagsRow}>
          {draft.tags.length > 0 ? <TagChipRow tags={draft.tags} /> : null}
          <MotionPressable onPress={openTagsSheet} hitSlop={8}>
            <View style={[styles.addTag, { borderColor: theme.colors.border }]}>
              <Icon name="add" size={13} color={theme.colors.textFaint} />
              <Text style={{ color: theme.colors.textFaint, fontSize: 12 }}>Tag</Text>
            </View>
          </MotionPressable>
        </View>

        <MotionPressable onPress={() => setDetailsOpen((v) => !v)} style={styles.detailsToggle}>
          <Icon name="information-circle-outline" size={16} color={theme.colors.textFaint} />
          <Text style={{ color: theme.colors.textFaint, fontSize: 13 }}>Details</Text>
          <Icon name="chevron-down" size={14} color={theme.colors.textFaint} />
        </MotionPressable>
        {detailsOpen && (
          <Animated.View entering={FadeInDown.duration(220).reduceMotion(ReduceMotion.System)} exiting={FadeOut.duration(120).reduceMotion(ReduceMotion.System)} layout={LinearTransition.duration(180).reduceMotion(ReduceMotion.System)} style={[styles.details, { backgroundColor: theme.colors.surfaceMuted, borderRadius: 14 }]}>
            <DetailRow label="Created" value={formatDateTime(draft.createdAt)} />
            <DetailRow label="Updated" value={formatDateTime(draft.updatedAt)} />
            <DetailRow label="Images" value={`${draft.images.length} of 8`} />
            <DetailRow label="Voice transcript" value={draft.voiceTranscript ? 'Yes' : 'No'} />
          </Animated.View>
        )}

        <View style={{ height: 120 }} />
      </ScrollView>

      {keyboardVisible && (
        <EditorToolbar
          onBold={() => toggleFormat('bold')}
          onItalic={() => toggleFormat('italic')}
          onUnderline={() => toggleFormat('underline')}
          onStrike={() => toggleFormat('strike')}
          onBullet={() => focusedId && convertBlock(focusedId, 'bullet')}
          onNumbered={() => focusedId && convertBlock(focusedId, 'number')}
          onChecklist={() => focusedId && convertBlock(focusedId, 'checklist')}
          onQuote={() => focusedId && convertBlock(focusedId, 'quote')}
          onHeading={() => {
            if (!focusedId) return;
            const blk = draft.blocks.find((b) => b.id === focusedId);
            const next = blk?.type === 'h1' ? 'paragraph' : blk?.type === 'h2' ? 'h1' : blk?.type === 'h3' ? 'h2' : 'h1';
            convertBlock(focusedId, next as BlockType);
          }}
          onImage={() => addImageFlow()}
          onVoice={() => navigation.navigate('Voice', { noteId })}
        />
      )}

      {viewer !== null && (
        <ImageViewer
          initialIndex={viewer}
          images={draft.images}
          onClose={() => setViewer(null)}
          onDelete={(i) => {
            removeImage(i);
            setViewer(null);
          }}
        />
      )}
    </KeyboardAvoidingView>
  );
}

function EditorBlock({
  block,
  blockIndex,
  isFocused,
  onFocus,
  onBlur,
  onText,
  onToggleCheck,
  onOpenMenu,
  onAddBelow,
  onDelete,
  numCount,
  onRegisterRef,
}: {
  block: Block;
  blockIndex: number;
  isFocused: boolean;
  onFocus: () => void;
  onBlur: () => void;
  onText: (t: string) => void;
  onToggleCheck: () => void;
  onOpenMenu: () => void;
  onAddBelow: () => void;
  onDelete: () => void;
  numCount: { current: number };
  onRegisterRef: (id: string, el: TextInput | null) => void;
}) {
  const { theme } = useSettings();
  const t = theme.typography;

  if (block.type === 'divider') {
    return (
      <View style={styles.dividerBlock}>
        <View style={{ flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: theme.colors.divider }} />
        <MotionPressable onPress={onDelete} hitSlop={10}><Icon name="close" size={16} color={theme.colors.textFaint} /></MotionPressable>
      </View>
    );
  }

  const styleFor = (): object => {
    const f = block.format ?? {};
    const base: Record<string, unknown> = { color: theme.colors.text };
    switch (block.type) {
      case 'h1': base.fontSize = t.largeHeading; base.fontWeight = '700'; break;
      case 'h2': base.fontSize = t.heading; base.fontWeight = '700'; break;
      case 'h3': base.fontSize = t.subheading; base.fontWeight = '700'; break;
      case 'quote': base.fontSize = t.blockQuote; base.fontStyle = 'italic'; base.color = theme.colors.textSecondary; break;
      case 'bullet': case 'number': case 'checklist': case 'voice': base.fontSize = t.body; break;
      default: base.fontSize = t.blockParagraph;
    }
    if (f.bold) base.fontWeight = '700';
    if (f.italic) base.fontStyle = 'italic';
    if (f.strike) base.textDecorationLine = 'line-through';
    if (f.underline) base.textDecorationLine = base.textDecorationLine ? 'underline line-through' : 'underline';
    return base;
  };

  const numberLabel = block.type === 'number' ? `${(numCount.current += 1)}.` : null;
  const showBullet = block.type === 'bullet';

  return (
    <View style={styles.blockRow}>
      {isFocused ? (
        <View style={styles.blockHandle}>
          <MotionPressable onPress={onOpenMenu} hitSlop={8} accessibilityLabel="Line options: move, duplicate, convert, or delete">
            <Icon name="reorder-three" size={20} color={theme.colors.textFaint} />
          </MotionPressable>
        </View>
      ) : (
        <View style={styles.blockHandleGhost} />
      )}
      <View style={[styles.blockBody, block.type === 'quote' && { borderLeftWidth: 3, borderLeftColor: theme.colors.accent, paddingLeft: 12 }]}>
        <View style={styles.blockInline}>
          {block.type === 'checklist' ? (
            <MotionPressable onPress={onToggleCheck} hitSlop={8} style={[styles.checkbox, { borderColor: block.checked ? theme.colors.accent : theme.colors.border, backgroundColor: block.checked ? theme.colors.accent : 'transparent' }]}>
              {block.checked ? <Icon name="checkmark" size={14} color={theme.colors.onAccent} /> : null}
            </MotionPressable>
          ) : null}
          {numberLabel ? <Text style={[styles.numberLabel, { color: theme.colors.textSecondary }]}>{numberLabel}</Text> : null}
          {showBullet ? <Text style={[styles.bullet, { color: theme.colors.textSecondary }]}>•</Text> : null}
          {block.type === 'voice' ? (
            <View style={[styles.voiceBadge, { backgroundColor: theme.colors.accentSoft }]}>
              <Icon name="mic" size={12} color={theme.colors.accent} />
            </View>
          ) : null}
          <TextInput
            key={block.id + (block.type === 'quote' ? 'q' : block.type)}
            ref={(r) => onRegisterRef(block.id, r)}
            value={block.text}
            placeholder={placeholderFor(block.type)}
            placeholderTextColor={theme.colors.textFaint}
            onChangeText={onText}
            onFocus={onFocus}
            onBlur={onBlur}
            multiline
            scrollEnabled={false}
            blurOnSubmit={false}
            style={[styles.blockInput, styleFor(), block.checked && { color: theme.colors.textFaint }]}
          />
        </View>
        {isFocused && block.type !== 'voice' && (
          <View style={styles.blockQuickActions}>
            <MotionPressable hitSlop={8} onPress={onAddBelow}><Icon name="add" size={16} color={theme.colors.textFaint} /></MotionPressable>
          </View>
        )}
      </View>
    </View>
  );
}

function EditorToolbar({
  onBold,
  onItalic,
  onUnderline,
  onStrike,
  onBullet,
  onNumbered,
  onChecklist,
  onQuote,
  onHeading,
  onImage,
  onVoice,
}: {
  onBold: () => void;
  onItalic: () => void;
  onUnderline: () => void;
  onStrike: () => void;
  onBullet: () => void;
  onNumbered: () => void;
  onChecklist: () => void;
  onQuote: () => void;
  onHeading: () => void;
  onImage: () => void;
  onVoice: () => void;
}) {
  const { theme } = useSettings();
  const insets = useSafeAreaInsets();
  const items: { icon: keyof typeof MaterialCommunityIcons.glyphMap; onPress: () => void; label: string }[] = [
    { icon: 'format-bold', onPress: onBold, label: 'Bold' },
    { icon: 'format-italic', onPress: onItalic, label: 'Italic' },
    { icon: 'format-underline', onPress: onUnderline, label: 'Underline' },
    { icon: 'format-strikethrough', onPress: onStrike, label: 'Strike' },
    { icon: 'format-header-1', onPress: onHeading, label: 'Heading' },
    { icon: 'format-list-bulleted', onPress: onBullet, label: 'Bullet' },
    { icon: 'format-list-numbered', onPress: onNumbered, label: 'Numbered' },
    { icon: 'format-list-checks', onPress: onChecklist, label: 'Checklist' },
    { icon: 'format-quote-open', onPress: onQuote, label: 'Quote' },
    { icon: 'image-plus', onPress: onImage, label: 'Image' },
    { icon: 'microphone', onPress: onVoice, label: 'Voice' },
  ];
  return (
    <Animated.View entering={FadeInDown.duration(180).reduceMotion(ReduceMotion.System)} style={[styles.toolbar, { backgroundColor: theme.colors.surfaceRaised, borderTopColor: theme.colors.divider, paddingBottom: Math.max(insets.bottom - 6, 8) }]}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {items.map((item) => (
          <MotionPressable key={item.label} onPress={item.onPress} style={({ pressed }) => [styles.toolbarBtn, { backgroundColor: pressed ? theme.colors.pressed : 'transparent' }]}>
            <MaterialCommunityIcons name={item.icon} size={20} color={theme.colors.text} />
          </MotionPressable>
        ))}
      </ScrollView>
    </Animated.View>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  const { theme } = useSettings();
  return (
    <View style={styles.detailRow}>
      <Text style={{ color: theme.colors.textSecondary, fontSize: 13 }}>{label}</Text>
      <Text style={{ color: theme.colors.text, fontSize: 13, fontWeight: '500' }}>{value}</Text>
    </View>
  );
}

function TagsEditor({ initial, onDone }: { initial: string[]; onDone: (t: string[]) => void }) {
  const { theme } = useSettings();
  const { tags, dispatch } = useNotes();
  const [selected, setSelected] = useState<string[]>(initial);
  const [query, setQuery] = useState('');
  const { openSheet, closeSheet } = useSheet();

  const toggle = (name: string) =>
    setSelected((p) => (p.includes(name) ? p.filter((x) => x !== name) : [...p, name]));

  const createTag = () => {
    const name = query.trim().toLowerCase();
    dispatch({ type: 'addTag', tag: { name, createdAt: Date.now() } });
    setSelected((p) => (p.includes(name) ? p : [...p, name]));
    setQuery('');
  };

  return (
    <View style={{ paddingBottom: 8 }}>
      <Text style={[styles.sheetTitle, { color: theme.colors.text }]}>Tags</Text>
      <View style={[styles.tagInput, { backgroundColor: theme.colors.surfaceMuted }]}>
        <Icon name="search" size={16} color={theme.colors.textFaint} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search or add a tag"
          placeholderTextColor={theme.colors.textFaint}
          style={[styles.tagInputField, { color: theme.colors.text }]}
          autoCapitalize="none"
        />
        {query.trim() && !tags.some((t) => t.name === query.trim().toLowerCase()) ? (
          <MotionPressable onPress={createTag} hitSlop={8}>
            <Text style={{ color: theme.colors.accent, fontSize: 14, fontWeight: '600' }}>Create</Text>
          </MotionPressable>
        ) : null}
      </View>
      <View style={styles.tagChips}>
        {tags.map((tag) => (
          <MotionPressable key={tag.name} onPress={() => toggle(tag.name)}>
            <View style={[styles.pickTag, { backgroundColor: selected.includes(tag.name) ? theme.colors.accentSoft : theme.colors.surfaceMuted, borderColor: selected.includes(tag.name) ? theme.colors.accentSoftBorder : 'transparent' }]}>
              <Text style={{ color: selected.includes(tag.name) ? theme.colors.accent : theme.colors.textSecondary, fontSize: 14, fontWeight: '500' }}>
                #{tag.name}
              </Text>
              {selected.includes(tag.name) ? <Icon name="checkmark" size={14} color={theme.colors.accent} /> : null}
            </View>
          </MotionPressable>
        ))}
      </View>
      <Button label="Done" onPress={() => { onDone(selected); closeSheet(); setTimeout(() => { closeSheet(); }, 50); }} style={[styles.doneBtn, { alignSelf: 'stretch' }]} />
    </View>
  );
}

function dispatchTag(action: unknown) {
  // helper executed through store
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 8, paddingBottom: 4 },
  saveState: { fontSize: 13, fontWeight: '500' },
  topActions: { flexDirection: 'row', gap: 2 },
  editorContent: { paddingHorizontal: 24, paddingTop: 12 },
  titleInput: { fontFamily: displayFont, fontWeight: '400', letterSpacing: -0.8, paddingVertical: 8 },
  editorTipWrap: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7, marginBottom: 10 },
  editorTip: { fontWeight: '600' },
  blockRow: { flexDirection: 'row', alignItems: 'flex-start', marginVertical: 1 },
  blockHandle: { width: 30, alignItems: 'center', paddingTop: 12 },
  blockHandleGhost: { width: 30 },
  blockBody: { flex: 1 },
  blockInline: { flexDirection: 'row', alignItems: 'flex-start' },
  checkbox: { width: 22, height: 22, borderRadius: 7, borderWidth: 1.5, marginRight: 10, marginTop: 14, alignItems: 'center', justifyContent: 'center' },
  numberLabel: { width: 28, marginTop: 14, fontSize: 17, textAlign: 'right', marginRight: 4 },
  bullet: { width: 18, marginTop: 14, fontSize: 20, textAlign: 'center' },
  voiceBadge: { width: 22, height: 22, borderRadius: 7, marginRight: 8, marginTop: 13, alignItems: 'center', justifyContent: 'center' },
  blockInput: { flex: 1, paddingVertical: 10, lineHeight: 24, maxWidth: '100%' },
  blockQuickActions: { paddingLeft: 2 },
  dividerBlock: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, paddingHorizontal: 6, gap: 10 },
  addBlockRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 14, marginTop: 2 },
  addBlockText: { fontSize: 14 },
  detailsToggle: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 20, alignSelf: 'flex-start' },
  details: { marginTop: 10, padding: 14, gap: 8 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between' },
  toolbar: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 8, paddingHorizontal: 6 },
  toolbarBtn: { width: 42, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  tagsRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 18, flexWrap: 'wrap' },
  addTag: { flexDirection: 'row', alignItems: 'center', gap: 3, borderWidth: StyleSheet.hairlineWidth, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 4 },
  sheetTitle: { fontSize: 20, fontWeight: '700', paddingHorizontal: 12, marginBottom: 8 },
  tagInput: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 12, paddingHorizontal: 12, marginHorizontal: 6, marginBottom: 10 },
  tagInputField: { flex: 1, paddingVertical: 10, fontSize: 15 },
  tagChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 8, marginTop: 6 },
  pickTag: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 },
  doneBtn: { marginTop: 18, marginHorizontal: 6 },
  noteMissing: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  missingTitle: { fontSize: 18, fontWeight: '600', marginTop: 12 },
});

function ImageViewer({
  initialIndex,
  images,
  onClose,
  onDelete,
}: {
  initialIndex: number;
  images: string[];
  onClose: () => void;
  onDelete: (i: number) => void;
}) {
  const { theme } = useSettings();
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(initialIndex);
  const scrollRef = useRef<ScrollView>(null);
  useEffect(() => {
    const t = setTimeout(() => {
      scrollRef.current?.scrollTo({ x: initialIndex * 390, animated: false });
    }, 80);
    return () => clearTimeout(t);
  }, [initialIndex]);
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.95)' }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingTop: insets.top + 10, paddingHorizontal: 16 }}>
          <MotionPressable onPress={onClose} hitSlop={10}><Icon name="close" size={24} color="#fff" /></MotionPressable>
          <View style={{ flexDirection: 'row', gap: 18 }}>
            <MotionPressable onPress={() => Share.share({ url: images[index] }).catch(() => {})} hitSlop={10}><Icon name="share-outline" size={22} color="#fff" /></MotionPressable>
            <MotionPressable onPress={() => onDelete(index)} hitSlop={10}><Icon name="trash-outline" size={22} color="#fff" /></MotionPressable>
          </View>
        </View>
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / e.nativeEvent.layoutMeasurement.width))}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ alignItems: 'center' }}
        >
          {images.map((uri, i) => (
            <View key={i} style={{ width: 390, height: '100%', justifyContent: 'center', padding: 24 }}>
              <ImageDetail uri={uri} />
            </View>
          ))}
        </ScrollView>
        <Text style={{ color: '#fff', textAlign: 'center', paddingBottom: insets.bottom + 20, fontSize: 13 }}>
          {index + 1} / {images.length}
        </Text>
      </View>
    </Modal>
  );
}

function ImageDetail({ uri }: { uri: string }) {
  const [scale, setScale] = useState(1);
  useEffect(() => setScale(1), [uri]);
  return (
    <MotionPressable onPress={() => setScale((s) => (s > 1 ? 1 : 1.6))} style={{ alignItems: 'center' }}>
      <Image
        source={{ uri }}
        style={{ width: '100%', height: undefined, aspectRatio: 1, transform: [{ scale }] }}
        resizeMode="contain"
        borderRadius={12}
      />
    </MotionPressable>
  );
}
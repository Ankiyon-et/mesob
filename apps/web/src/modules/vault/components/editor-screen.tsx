'use client';

import {
  Badge,
  Button,
  Camera,
  Card,
  CardContent,
  Checkbox,
  cn,
  ConfirmDialog,
  Input,
  Label,
  Mic,
  PageHeader,
  Square,
  Textarea,
  X,
} from '@bruh/ui';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { VoiceDraftButton } from './voice-draft-button';
import { useAppStore } from '@/shared/app-state/store';
import {
  addEntry,
  deleteEntry,
  getEntry,
  saveMedia,
  updateEntry,
  type VaultEntry,
} from '../lib/repo';
import { createAudioRecorder, downscaleImage } from '../lib/media';

const TAGS = ['physical', 'sexual', 'emotional', 'economic', 'online', 'other'] as const;

type Attachment = Readonly<{ id: string; kind: 'photo' | 'audio' }>;

function toLocalDateTimeInput(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function EditorScreen() {
  const t = useTranslations('vault');
  const tCommon = useTranslations('common');
  const goTo = useAppStore((state) => state.goTo);
  const params = useAppStore((state) => state.screenParams);
  const editId = typeof params?.id === 'string' ? params.id : null;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [occurredAt, setOccurredAt] = useState('');
  const [approximate, setApproximate] = useState(false);
  const [location, setLocation] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [dateError, setDateError] = useState('');
  const [loaded, setLoaded] = useState<VaultEntry | null>(null);
  const recorderRef = useRef<ReturnType<typeof createAudioRecorder> | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!editId) return;
    void getEntry(editId).then((entry) => {
      if (!entry) return;
      setLoaded(entry);
      setTitle(entry.payload.title);
      setDescription(entry.payload.description);
      setOccurredAt(entry.payload.occurredAt ?? '');
      setApproximate(Boolean(entry.payload.occurredAtApproximate));
      setLocation(entry.payload.location ?? '');
      setTags([...(entry.payload.tags ?? [])]);
      setAttachments((entry.payload.mediaIds ?? []).map((id) => ({ id, kind: 'photo' as const })));
    });
  }, [editId]);

  const toggleTag = (tag: string) => {
    setTags((current) =>
      current.includes(tag) ? current.filter((item) => item !== tag) : [...current, tag],
    );
  };

  const onPhotoPicked = async (file: File) => {
    setBusy(true);
    try {
      const bytes = await downscaleImage(file);
      const id = await saveMedia(bytes);
      setAttachments((current) => [...current, { id, kind: 'photo' }]);
    } finally {
      setBusy(false);
    }
  };

  const startRecording = () => {
    recorderRef.current = createAudioRecorder(
      (bytes) => {
        setRecording(false);
        void saveMedia(bytes).then((id) => {
          setAttachments((current) => [...current, { id, kind: 'audio' }]);
        });
      },
      () => setRecording(false),
    );
    setRecording(true);
    void recorderRef.current.start();
  };

  const stopRecording = () => {
    recorderRef.current?.stop();
    recorderRef.current = null;
  };

  const save = async () => {
    if (!title.trim() && !description.trim()) return;
    if (occurredAt && new Date(occurredAt).getTime() > Date.now()) {
      setDateError(t('editor.futureDate'));
      return;
    }
    setDateError('');
    setBusy(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        occurredAt: occurredAt || undefined,
        occurredAtApproximate: approximate || undefined,
        location: location.trim() || undefined,
        tags: tags as Array<(typeof TAGS)[number]>,
        mediaIds: attachments.map((attachment) => attachment.id),
      };
      if (editId) await updateEntry(editId, payload);
      else await addEntry(payload);
      goTo('entries');
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!editId) return;
    setBusy(true);
    try {
      await deleteEntry(editId);
      goTo('entries');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-5 pb-8">
      <PageHeader
        title={editId ? t('editor.editTitle') : t('editor.newTitle')}
        backLabel={tCommon('actions.back')}
        onBack={() => goTo('entries')}
      />

      <Card>
        <CardContent className="flex flex-col gap-4 pt-6">
          <VoiceDraftButton
            onDraft={(draft) => {
              if (draft.summary && !title) setTitle(draft.summary.slice(0, 120));
              if (draft.transcript && !description) setDescription(draft.transcript);
              if (draft.location && !location) setLocation(draft.location);
              if (draft.date && !occurredAt) setOccurredAt(draft.date);
            }}
          />

          <div className="flex flex-col gap-2">
            <Label htmlFor="entry-title">{t('editor.fieldTitle')}</Label>
            <Input
              id="entry-title"
              value={title}
              maxLength={120}
              placeholder={t('editor.fieldTitlePlaceholder')}
              onChange={(event) => setTitle(event.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="entry-body">{t('editor.whatHappened')}</Label>
            <Textarea
              id="entry-body"
              value={description}
              rows={6}
              maxLength={10_000}
              placeholder={t('editor.whatHappenedPlaceholder')}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex flex-col gap-4 pt-6">
          <div className="flex flex-col gap-2">
            <Label htmlFor="entry-when">{t('editor.when')}</Label>
            <Input
              id="entry-when"
              type="datetime-local"
              max={toLocalDateTimeInput(new Date())}
              value={occurredAt}
              onChange={(event) => {
                setOccurredAt(event.target.value);
                setDateError('');
              }}
            />
            {dateError ? (
              <p role="alert" className="text-destructive text-sm">
                {dateError}
              </p>
            ) : null}
            <label className="text-muted-foreground flex min-h-12 cursor-pointer items-center gap-3 text-sm">
              <Checkbox
                checked={approximate}
                onChange={(event) => setApproximate(event.target.checked)}
              />
              {t('editor.approximate')}
            </label>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="entry-where">{t('editor.where')}</Label>
            <Input
              id="entry-where"
              value={location}
              maxLength={200}
              placeholder={t('editor.wherePlaceholder')}
              onChange={(event) => setLocation(event.target.value)}
            />
          </div>

          <fieldset className="flex flex-col gap-2">
            <legend className="text-foreground text-sm font-medium">{t('editor.tagsLabel')}</legend>
            <div className="flex flex-wrap gap-2">
              {TAGS.map((tag) => (
                <Button
                  key={tag}
                  type="button"
                  size="md"
                  variant={tags.includes(tag) ? 'default' : 'secondary'}
                  className={cn('min-h-12')}
                  onClick={() => toggleTag(tag)}
                >
                  {t(`tags.${tag}`)}
                </Button>
              ))}
            </div>
          </fieldset>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void onPhotoPicked(file);
                event.target.value = '';
              }}
            />
            <Button
              type="button"
              variant="outline"
              size="md"
              disabled={busy}
              onClick={() => fileInputRef.current?.click()}
            >
              <Camera aria-hidden className="size-4" />
              {t('editor.addPhoto')}
            </Button>
            {recording ? (
              <Button type="button" variant="destructive" size="md" onClick={stopRecording}>
                <Square aria-hidden className="size-4" />
                {t('editor.stopRecording')}
              </Button>
            ) : (
              <Button type="button" variant="outline" size="md" onClick={startRecording}>
                <Mic aria-hidden className="size-4" />
                {t('editor.addAudio')}
              </Button>
            )}
            {recording ? (
              <Badge variant="destructive" role="status">
                {t('editor.recording')}
              </Badge>
            ) : null}
          </div>

          {attachments.length > 0 ? (
            <ul className="flex flex-wrap gap-2">
              {attachments.map((attachment) => (
                <li
                  key={attachment.id}
                  className="border-border bg-muted/40 flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm"
                >
                  <span>
                    {attachment.kind === 'photo' ? t('editor.photoAdded') : t('editor.audioAdded')}
                  </span>
                  <button
                    type="button"
                    aria-label={t('editor.removeAttachment')}
                    className="text-muted-foreground hover:text-foreground inline-flex size-7 items-center justify-center rounded"
                    onClick={() =>
                      setAttachments((current) =>
                        current.filter((item) => item.id !== attachment.id),
                      )
                    }
                  >
                    <X aria-hidden className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </CardContent>
      </Card>

      <Button
        className="min-h-13 w-full text-base font-semibold"
        disabled={busy}
        onClick={() => void save()}
      >
        {t('editor.saveButton')}
      </Button>

      {editId && loaded ? (
        <Button
          variant="destructive"
          className="min-h-12"
          disabled={busy}
          onClick={() => setConfirmDelete(true)}
        >
          {t('editor.deleteEntry')}
        </Button>
      ) : null}

      <ConfirmDialog
        open={confirmDelete}
        title={t('editor.deleteEntry')}
        description={t('editor.deleteConfirm')}
        confirmLabel={t('editor.deleteEntry')}
        cancelLabel={tCommon('actions.cancel')}
        destructive
        onConfirm={() => void remove()}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  );
}

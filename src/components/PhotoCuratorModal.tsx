import { ChangeEvent, useEffect, useState } from 'react';
import { X, Upload, Trash2, RotateCcw } from 'lucide-react';
import { MemoryPhoto, resolveMemoryText } from '@/src/config/memoryPhotos';
import { LocalizedText, pickLocalized, t } from '@/src/content/translations';
import { useExperienceStore } from '@/src/store/useExperienceStore';

function updateLocalizedField(
  current: LocalizedText | string,
  language: 'ta' | 'en' | 'te',
  value: string,
): LocalizedText | string {
  if (typeof current === 'string') return value;
  return { ...current, [language]: value };
}

export function PhotoCuratorModal() {
  const open = useExperienceStore((s) => s.curatorOpen);
  const setOpen = useExperienceStore((s) => s.setCuratorOpen);
  const language = useExperienceStore((s) => s.language);
  const photos = useExperienceStore((s) => s.photos);
  const addOrUpdatePhoto = useExperienceStore((s) => s.addOrUpdatePhoto);
  const removePhoto = useExperienceStore((s) => s.removePhoto);
  const resetPhotos = useExperienceStore((s) => s.resetPhotos);

  const storyChapters = useExperienceStore((s) => s.storyChapters);
  const updateChapterTeluguParagraph = useExperienceStore(
    (s) => s.updateChapterTeluguParagraph,
  );
  const resetStoryChapters = useExperienceStore((s) => s.resetStoryChapters);

  const customSignature = useExperienceStore((s) => s.customSignature);
  const setCustomSignature = useExperienceStore((s) => s.setCustomSignature);

  const [tab, setTab] = useState<'story' | 'photos'>('story');
  const [signatureDraft, setSignatureDraft] = useState(
    customSignature ?? t('defaultSignature', language),
  );
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    if (open) setTab('story');
  }, [open]);

  useEffect(() => {
    setSignatureDraft(customSignature ?? t('defaultSignature', language));
  }, [customSignature, language]);

  if (!open) return null;

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>, targetPhoto?: MemoryPhoto) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);

    if (!file.type.startsWith('image/')) {
      setUploadError(t('curatorPhotoError', language));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const img = new Image();
      img.onload = () => {
        const aspect =
          img.naturalWidth > 0 && img.naturalHeight > 0
            ? img.naturalWidth / img.naturalHeight
            : 0.78;

        if (targetPhoto) {
          addOrUpdatePhoto({
            ...targetPhoto,
            src: dataUrl,
            aspectRatio: aspect,
          });
        } else {
          const nextIdx = photos.length + 1;
          addOrUpdatePhoto({
            id: `memory-custom-${Date.now()}`,
            src: dataUrl,
            caption: {
              ta: `அழகான நினைவு ${nextIdx}`,
              en: `Precious Memory ${nextIdx}`,
              te: `మధుర జ్ఞాపకం ${nextIdx}`,
            },
            quote: {
              ta: 'உன்னோடு கழித்த ஒவ்வொரு தருணமும் என்றென்றும் பொக்கிஷம்.',
              en: 'Every moment with you is a treasure I carry forever.',
              te: 'నీతో గడిపిన ప్రతి క్షణం నాకు ఎప్పటికీ ఒక బంగారు నిధి.',
            },
            aspectRatio: aspect,
            side: nextIdx % 2 === 1 ? 'left' : 'right',
          });
        }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-end bg-black/75"
      role="dialog"
      aria-modal="true"
      aria-label={t('curatorTitle', language)}
    >
      <div className="flex h-full w-full max-w-lg flex-col border-l border-white/10 bg-[#120d22] text-[#f7f2ea]">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div className="min-w-0 pr-3">
            <h2 className="font-display text-2xl font-medium text-[#f3dfb5] truncate">
              {t('curatorTitle', language)}
            </h2>
            <p className="text-xs text-[#f7f2ea]/70">{t('curatorSubtitle', language)}</p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-lg border border-white/15 p-2 text-[#f7f2ea]/80 transition-colors hover:border-[#e6c280]/50 hover:text-white cursor-pointer shrink-0"
            aria-label={t('curatorClose', language)}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Two clean tabs: Quotes & Story first, Memory Slots second */}
        <div className="flex border-b border-white/10 px-6 pt-2 gap-4">
          <button
            type="button"
            onClick={() => setTab('story')}
            className={`pb-2.5 text-xs font-medium border-b-2 transition-colors cursor-pointer ${
              tab === 'story'
                ? 'border-[#e6c280] text-[#f3dfb5]'
                : 'border-transparent text-[#f7f2ea]/60 hover:text-[#f7f2ea]'
            }`}
          >
            {t('curatorTabStory', language)}
          </button>
          <button
            type="button"
            onClick={() => setTab('photos')}
            className={`pb-2.5 text-xs font-medium border-b-2 transition-colors cursor-pointer ${
              tab === 'photos'
                ? 'border-[#e6c280] text-[#f3dfb5]'
                : 'border-transparent text-[#f7f2ea]/60 hover:text-[#f7f2ea]'
            }`}
          >
            {t('curatorTabPhotos', language)}
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {tab === 'photos' ? (
            <>
              {uploadError && (
                <div className="rounded-lg border border-[#d98c9d]/40 bg-[#d98c9d]/10 px-4 py-2.5 text-xs text-[#ffd7e0]">
                  {uploadError}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#e6c280] px-4 py-2 text-xs font-semibold text-[#150e24] transition-colors hover:bg-[#f3dfb5]">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{t('curatorAddPhoto', language)}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    onChange={(e) => handleFileUpload(e)}
                    className="sr-only"
                  />
                </label>

                <button
                  type="button"
                  onClick={resetPhotos}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-xs text-[#f7f2ea]/75 transition-colors hover:border-white/35 hover:text-white cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{t('curatorReset', language)}</span>
                </button>
              </div>

              <div className="space-y-4">
                {photos.map((photo, index) => {
                  const cap = resolveMemoryText(photo.caption, language);
                  const qt = resolveMemoryText(photo.quote, language);
                  return (
                    <div
                      key={photo.id}
                      className="space-y-3 rounded-lg border border-white/10 bg-white/[0.03] p-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs font-medium text-[#e6c280] tabular-nums">
                          {t('memoryLabel', language)} {String(index + 1).padStart(2, '0')} ·{' '}
                          {index % 2 === 0
                            ? t('sideLeft', language)
                            : t('sideRight', language)}
                        </span>

                        <div className="flex items-center gap-2">
                          <label className="cursor-pointer rounded border border-white/15 px-2.5 py-1 text-xs text-[#f7f2ea]/85 transition-colors hover:border-[#e6c280]/50">
                            {t('curatorReplacePhoto', language)}
                            <input
                              type="file"
                              accept="image/jpeg,image/jpg,image/png,image/webp"
                              onChange={(e) => handleFileUpload(e, photo)}
                              className="sr-only"
                            />
                          </label>
                          {photos.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removePhoto(photo.id)}
                              className="rounded border border-white/15 p-1.5 text-[#f7f2ea]/65 transition-colors hover:border-[#d98c9d]/60 hover:text-[#ffb4c4] cursor-pointer"
                              aria-label={cap}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      <input
                        type="text"
                        value={cap}
                        onChange={(e) =>
                          addOrUpdatePhoto({
                            ...photo,
                            caption: updateLocalizedField(photo.caption, language, e.target.value),
                          })
                        }
                        className="w-full rounded border border-white/12 bg-[#0b0816] px-3 py-1.5 text-sm text-[#f7f2ea] focus:border-[#e6c280] focus:outline-none"
                      />

                      <textarea
                        rows={2}
                        value={qt}
                        onChange={(e) =>
                          addOrUpdatePhoto({
                            ...photo,
                            quote: updateLocalizedField(photo.quote, language, e.target.value),
                          })
                        }
                        className="w-full rounded border border-white/12 bg-[#0b0816] px-3 py-1.5 text-sm text-[#f7f2ea] focus:border-[#e6c280] focus:outline-none"
                      />
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="space-y-5">
              {/* Final Celebration Signature */}
              <div className="space-y-2 border-b border-white/10 pb-5">
                <label
                  htmlFor="sender-signature"
                  className="block text-xs font-medium text-[#e6c280]"
                >
                  {t('curatorSignatureLabel', language)}
                </label>
                <div className="flex gap-2">
                  <input
                    id="sender-signature"
                    type="text"
                    value={signatureDraft}
                    onChange={(e) => setSignatureDraft(e.target.value)}
                    className="flex-1 rounded border border-white/12 bg-[#0b0816] px-3 py-2 text-sm text-[#f7f2ea] focus:border-[#e6c280] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setCustomSignature(signatureDraft)}
                    className="rounded border border-[#e6c280]/50 px-4 py-2 text-xs font-medium text-[#f3dfb5] transition-colors hover:bg-[#e6c280]/15 cursor-pointer"
                  >
                    {t('curatorSave', language)}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#e6c280]">
                  {t('curatorStoryHeading', language)}
                </h3>
                <button
                  type="button"
                  onClick={resetStoryChapters}
                  className="inline-flex items-center gap-1.5 rounded border border-white/15 px-2.5 py-1 text-xs text-[#f7f2ea]/75 transition-colors hover:border-white/35 hover:text-white cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>{t('curatorStoryReset', language)}</span>
                </button>
              </div>

              <div className="space-y-4">
                {storyChapters.map((ch) => (
                  <div
                    key={ch.id}
                    className="space-y-2.5 rounded-lg border border-white/10 bg-white/[0.03] p-4"
                  >
                    <p className="text-xs font-medium text-[#f3dfb5]">
                      {String(ch.chapterNumber).padStart(2, '0')} ·{' '}
                      {pickLocalized(ch.title, language)}
                    </p>
                    {ch.paragraphs.map((para, pIdx) => (
                      <textarea
                        key={pIdx}
                        rows={3}
                        lang="te"
                        value={para.te}
                        onChange={(e) =>
                          updateChapterTeluguParagraph(ch.id, pIdx, e.target.value)
                        }
                        className="w-full rounded border border-white/12 bg-[#0b0816] px-3 py-2 text-sm leading-relaxed text-[#f7f2ea] focus:border-[#e6c280] focus:outline-none"
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

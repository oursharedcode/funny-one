// SPDX-License-Identifier: AGPL-3.0-only

// B-39 (owner request 2026-12-10): a button that saves a file names it under
// its label — its type, and its size once the file exists: "*.png • 1.2 MB".
// The gallery makes a story's still as soon as the story shows, so the still's
// size is there before the tap; a video's is known only once it is recorded,
// so "Make a 5s video" names the type alone and "Save video" both.
//
// The line is hidden from the button's name, which stays its label, and given
// to it as its description instead (`aria-describedby` with this `id`).

import { useTranslation } from 'react-i18next';
import { textDirection } from '../i18n';

const MEGABYTES = {
  style: 'unit',
  unit: 'megabyte',
  unitDisplay: 'short',
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
} as const;

/**
 * A size in megabytes as a phone's files app counts them (10^6 bytes), to one
 * decimal and never under 0.1, written the language's own way: "1.2 MB",
 * «1,2 МБ», "1,2 Mo".
 */
export function megabytes(bytes: number, language: string): string {
  const value = Math.max(0.1, Math.round(bytes / 100_000) / 10);
  try {
    return new Intl.NumberFormat(language, MEGABYTES).format(value);
  } catch {
    return new Intl.NumberFormat('en', MEGABYTES).format(value);
  }
}

/** A file name's extension, lower-cased: "png" for "story.PNG"; null without one. */
export function extensionOf(name: string): string | null {
  return /\.([a-z0-9]+)$/i.exec(name)?.[1]?.toLowerCase() ?? null;
}

interface Props {
  /** For the button's `aria-describedby`. */
  id: string;
  extension: string;
  /** The file's size, once it is known. */
  bytes?: number | null;
}

export default function FileInfo({ id, extension, bytes = null }: Props) {
  const { i18n } = useTranslation();
  // Each half kept whole on a narrow button (Russian's «0,7 МБ» split at its
  // space). The size takes the interface's direction: Hebrew's comes as
  // "MB‏0.6", written for a right-to-left line, which `dir="auto"` would
  // read as left-to-right ("MB0.6").
  return (
    <span
      id={id}
      aria-hidden="true"
      data-file-info
      className="mt-0.5 block text-xs font-normal text-gray-500"
    >
      <bdi className="whitespace-nowrap">*.{extension}</bdi>
      {bytes !== null && (
        <>
          {' • '}
          <bdi className="whitespace-nowrap" dir={textDirection(i18n.language)}>
            {megabytes(bytes, i18n.language)}
          </bdi>
        </>
      )}
    </span>
  );
}

/**
 * The reader editions that may be built into the site, by book slug.
 *
 * Only release-approved data goes here. Today that is the proposed free
 * sample of The Plant Doctor (cover and pages 1 to 3). The full book stays
 * out of the repo and out of the browser bundle until it is cleared.
 */

import type { Edition } from '../types';
import { thePlantDoctorSample } from './the-plant-doctor.sample';

const sampleEditions: Edition[] = [thePlantDoctorSample];

export function getSampleEdition(slug: string): Edition | undefined {
  return sampleEditions.find((edition) => edition.slug === slug);
}

/** Does this book have a reader edition (so the detail page can link to it)? */
export function hasReaderEdition(slug: string): boolean {
  return Boolean(getSampleEdition(slug));
}

export function allSampleEditions(): Edition[] {
  return [...sampleEditions];
}

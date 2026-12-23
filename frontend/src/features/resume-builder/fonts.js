/**
 * Fonts embedded in the PDF. PDF's built-in fonts cannot show ₹ or Hindi, so
 * each style lists fallbacks that are used for the characters it lacks.
 */

import { Font } from '@react-pdf/renderer';
import sans400 from '@fontsource/noto-sans/files/noto-sans-latin-400-normal.woff?url';
import sans700 from '@fontsource/noto-sans/files/noto-sans-latin-700-normal.woff?url';
import sansExt400 from '@fontsource/noto-sans/files/noto-sans-latin-ext-400-normal.woff?url';
import sansExt700 from '@fontsource/noto-sans/files/noto-sans-latin-ext-700-normal.woff?url';
import deva400 from '@fontsource/noto-sans/files/noto-sans-devanagari-400-normal.woff?url';
import deva700 from '@fontsource/noto-sans/files/noto-sans-devanagari-700-normal.woff?url';
import serif400 from '@fontsource/noto-serif/files/noto-serif-latin-400-normal.woff?url';
import serif700 from '@fontsource/noto-serif/files/noto-serif-latin-700-normal.woff?url';

const register = (family, normal, bold) => Font.register({
  family,
  fonts: [{ src: normal, fontWeight: 400 }, { src: bold, fontWeight: 700 }],
});

register('Sans', sans400, sans700);
register('SansExt', sansExt400, sansExt700);
register('Devanagari', deva400, deva700);
register('Serif', serif400, serif700);

// Never split words: broken words confuse applicant tracking systems
Font.registerHyphenationCallback((word) => [word]);

export const SANS = ['Sans', 'SansExt', 'Devanagari'];
export const SERIF = ['Serif', 'SansExt', 'Devanagari'];

import { Book } from '../books/types';
import { Chapter } from '../chapters/types';
import { OriginalOnVerse } from '../originals-on-verses/types';
import { VerseOnVersion } from '../verses-on-versions/types';
import { Verse, Version } from '../verses/types';

export type ReaderViewMode = 'single' | 'parallel';
export type ReaderLayoutStyle = 'paragraph' | 'verse-by-verse';
export type ReaderFontSize = 'sm' | 'base' | 'lg' | 'xl' | '2xl';

export interface ReaderWordToken {
  /** The full raw token as in the verse, including punctuation (e.g. "princípio,") */
  rawWord: string;
  /** Clean normalized word with punctuation stripped (e.g. "princípio") */
  cleanWord: string;
  /** Leading punctuation if any (e.g. '«', '"') */
  leadingPunctuation: string;
  /** Trailing punctuation if any (e.g. ',', '.', ';', '!') */
  trailingPunctuation: string;
  /** 1-based position in verse (useful for mapping to original words apparatus) */
  wordPosition: number;
  /** Zero-based token index in the verse */
  tokenIndex: number;
  /** Parent verse reference */
  verseId: number;
  verseNumber: number;
  /** Matched Hebrew/Greek apparatus data if available */
  original?: OriginalOnVerse;
}

export interface ReaderVerse extends Verse {
  /** Parsed tokens for base translation text */
  tokens: ReaderWordToken[];
  /** Map of versionId to parsed tokens for that version */
  versionTokensMap?: Record<number, ReaderWordToken[]>;
  /** Map of versionId to raw verse text */
  versionTextMap?: Record<number, string>;
  /** Whether detailed version and apparatus data has been loaded */
  isEnriched?: boolean;
}

export interface BookGroup {
  name: string;
  testament: 'Antigo' | 'Novo';
  books: Book[];
}

export interface ExegeticalSelection {
  token: ReaderWordToken;
  verse: ReaderVerse;
  book?: Book;
  chapter?: Chapter;
}

export type ExegeticalDrawerTab = 'morphology' | 'propositions';

export interface ExegeticalMorphologyAnalysis {
  morphAnalysisId: number;
  analysisName: string;
  values: import('../values-on-morphological-analysis/types').ValueOnMorphologicalAnalysis[];
}

export interface ExegeticalPropositionItem {
  propositionId: number;
  propositionText: string;
  themes: import('../themes-on-propositions/types').ThemeOnProposition[];
  isLoadingThemes: boolean;
}


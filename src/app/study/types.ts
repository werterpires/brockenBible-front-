export interface ThemeCorrelation {
  themeId: number;
  themeText: string;
  themeDescription: string;
  occurrences: number;
}

export interface OriginalCorrelation {
  originalId: number;
  originalName: string;
  originalMeaning: string;
  occurrences: number;
}

export interface RootCorrelation {
  rootId: number;
  rootWord: string;
  rootMeaning: string;
  occurrences: number;
}

export interface EtymologicalGroupCorrelation {
  etymGroupId: number;
  etymGroupName: string;
  etymGroupDescription: string;
  groupRoot: string;
  occurrences: number;
}

export interface BookCorrelations {
  bookId: number;
  themes: ThemeCorrelation[];
  originals: OriginalCorrelation[];
  roots: RootCorrelation[];
  etymologicalGroups: EtymologicalGroupCorrelation[];
}

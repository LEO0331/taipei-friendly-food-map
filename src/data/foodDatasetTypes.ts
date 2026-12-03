export type FoodDatasetKey = 'food-supply' | 'food-hygiene-statistics' | 'hakka-restaurants' | 'night-market-toilets' | 'food-business-counts';

export type FoodDatasetColumn = {
  key: string;
  labelZh: string;
  labelEn: string;
  numeric?: boolean;
  unitZh?: string;
  unitEn?: string;
};

export type FoodDatasetRecord = {
  id: string;
  year?: number;
  period?: string;
  district?: string;
  values: Record<string, string | number | null>;
  raw: Record<string, string>;
};

export type FoodDataset = {
  key: FoodDatasetKey;
  kind: 'statistics' | 'directory';
  titleZh: string;
  titleEn: string;
  descriptionZh: string;
  descriptionEn: string;
  columns: FoodDatasetColumn[];
  records: FoodDatasetRecord[];
  provenance: {
    sourceUrl: string;
    downloadUrl: string;
    sourceUpdatedAt: string | null;
    sourceUpdateKind: 'resource' | 'catalogue';
    acquisitionMethod: 'official-download' | 'local-file';
    retrievedAt: string;
    sha256: string;
    coverageStart: string | null;
    coverageEnd: string | null;
    coverageBasis: 'file-periods' | 'catalogue' | 'not-applicable';
    advertisedCoverageEnd: string | null;
  };
  quality: {
    importedRowCount: number;
    malformedNumericCount: number;
    missingValueCount: number;
    duplicateRowCount: number;
    invalidPeriodCount: number;
    inconsistentRowCount: number;
    coverageMismatch: boolean;
    notesZh: string[];
    notesEn: string[];
  };
};

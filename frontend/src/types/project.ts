export interface Author {
  authId?: string;
  authName: string;
  fullName: string;
  affiliation?: string;
}

export interface Project {
  id: string;
  scopusId: string;
  title: string;
  abstract: string;
  publicationName: string;
  publicationDate: string;
  authors: Author[];
  keywords: string[];
  affiliations: string[];
  citationCount: number;
  doi?: string;
  url?: string;
  openAccess: boolean;
  coverDate?: string;
  volume?: string;
  issueIdentifier?: string;
  pageRange?: string;
  createdBy?: string; // GUID del usuario (UUID)
  createdAt: string;
  updatedAt: string;
}

export interface ScopusSearchEntry {
  scopusId: string;
  title: string;
  abstract?: string;
  publicationDate: string;
  sourceTitle: string;
  citationCount: number;
  doi?: string;
  openAccess: boolean;
  authors: Author[];
  affiliations: string[];
  keywords: string[];
  url?: string;
}

export interface ScopusSearchResult {
  totalResults: number;
  startIndex: number;
  itemsPerPage: number;
  entries: ScopusSearchEntry[];
}

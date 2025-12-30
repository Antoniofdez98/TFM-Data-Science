export class ProjectResponseDto {
  id: string;
  scopusId: string;
  title: string;
  abstract: string;
  publicationName: string;
  publicationDate: Date;
  authors: AuthorDto[];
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
  createdBy?: string;
  createdAt: Date;
  updatedAt: Date;

  constructor(data: Partial<ProjectResponseDto>) {
    Object.assign(this, data);
  }
}

export class AuthorDto {
  authId?: string;
  authName: string;
  fullName: string;
  affiliation?: string;
}

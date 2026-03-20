export interface FileUploadResult {
  url: string;
  thumbnailUrl?: string;
  key: string;
  bucket: string;
  size: number;
  mimeType: string;
  hash: string;
  metadata?: Record<string, any>;
}

export interface FileMetadata {
  originalName: string;
  encoding: string;
  mimeType: string;
  size: number;
  uploadedBy?: string;
  uploadedAt: Date;
  exifData?: Record<string, any>;
}

export interface S3Config {
  endpoint: string;
  region: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
}

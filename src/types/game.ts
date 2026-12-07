export interface GameEntry {
  id: string;
  name: string;
  tagline: string;
  shortDescription: string;
  fullDescription: string[];
  genre: string;
  version: string;
  fileSize: string;
  packageName: string;
  minAndroid: string;
  updatedAt: string;
  icon: string;
  banner: string;
  apkUrl: string;
  apkFileName: string;
  featured?: boolean;
  highlights: string[];
  releaseNotes: string;
  accentColor: string;
}

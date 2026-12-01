export type NewsChannel = 'TV_URGENT' | 'GAZETA' | 'SCHRECKNET';

export type NewsSeverity = 'INFO' | 'WARNING' | 'CRITICAL';

export type NewsSourceType = 'CITY_FEED' | 'CHARACTER_ECHO';

export interface WorldNewsItem {
  id: string;
  channel: NewsChannel;
  headline: string;
  body: string;
  severity: NewsSeverity;
  districtName?: string;
  districtSlug?: string;
  timestampLabel: string;
  sourceType: NewsSourceType;
  tags?: string[];
}

export interface CharacterStatusTag {
  code: string;
  label: string;
  description: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

export interface WorldDirectorFeedSnapshot {
  news: WorldNewsItem[];
  statusTags: CharacterStatusTag[];
  threatLevelLabel: string;
  threatSummary: string;
}

export interface Episode {
  id: string;
  chapterNumber: number;
  title: string;
  airDate: string; // formatted date string
  rawDate: string; // ISO or date key
  streamUrl: string;
  slug: string;
  synopsis?: string;
  isCustom?: boolean;
}

export interface WatchState {
  watched: boolean;
  lastWatchedAt?: string;
  note?: string;
}

export interface PlayerSettings {
  autoAdvance: boolean;
  theaterMode: boolean;
  lightsOff: boolean;
  sandboxMode: boolean; // toggle sandbox attribute if needed
}

export type AccentColor = 'rose' | 'amber' | 'emerald' | 'blue' | 'purple' | 'cyan';
export type BgTone = 'slate' | 'black' | 'navy';

export interface ThemeSettings {
  appTitle: string;
  subTitle: string;
  accentColor: AccentColor;
  bgTone: BgTone;
  showNotes: boolean;
  showServerDetails: boolean;
  autoPlayNext: boolean;
}


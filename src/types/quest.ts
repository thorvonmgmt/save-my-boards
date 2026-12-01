export type QuestVibe =
  | 'main-character'
  | 'unhinged'
  | 'cozy'
  | 'social'
  | 'broke'
  | 'night-owl';

export type QuestRarity = 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY' | 'UNHINGED';

export interface SideQuest {
  id: string;
  title: string;
  prompt: string;
  vibe: QuestVibe;
  rarity: QuestRarity;
  xp: number;
  timeEstimate: string;
  minutesReclaimed: number;
  chaosLevel: 1 | 2 | 3 | 4 | 5;
  proofIdea: string;
  isCustom?: boolean;
}

export interface CompletedQuest {
  quest: SideQuest;
  completedAt: string;
  handle: string;
  note: string;
}

export interface CommunityEntry {
  id: string;
  handle: string;
  city: string;
  quest: SideQuest;
  note: string;
  timeAgo: string;
  coSigns: number;
  coSignedByMe?: boolean;
  isMine?: boolean;
}

export interface SharePayload {
  quest: SideQuest;
  fromHandle?: string;
  toHandle?: string;
  note?: string;
  completed?: boolean;
}

export type CardFormat = 'receipt' | 'holo';

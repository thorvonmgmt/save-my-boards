import { CommunityEntry, QuestRarity, QuestVibe, SharePayload, SideQuest } from '../types/quest';

export const VIBE_META: Record<
  QuestVibe,
  { label: string; emoji: string; accent: string; badgeBg: string; desc: string }
> = {
  'main-character': {
    label: 'Perspective',
    emoji: '01',
    accent: '#C04220',
    badgeBg: 'bg-[#C04220]/10 text-[#9B3115] border-[#C04220]/30',
    desc: 'Slow down and notice the details of your own city.',
  },
  unhinged: {
    label: 'Spontaneous',
    emoji: '02',
    accent: '#B5740A',
    badgeBg: 'bg-[#F59E0B]/15 text-[#7C4D03] border-[#D97706]/35',
    desc: 'Break autopilot with harmless, memorable detours.',
  },
  cozy: {
    label: 'Analog',
    emoji: '03',
    accent: '#143D30',
    badgeBg: 'bg-[#143D30]/10 text-[#143D30] border-[#143D30]/25',
    desc: 'Quiet rituals, paper books, zero notifications.',
  },
  social: {
    label: 'Connection',
    emoji: '04',
    accent: '#1E46A3',
    badgeBg: 'bg-[#1E46A3]/10 text-[#1E46A3] border-[#1E46A3]/25',
    desc: 'Real conversations with friends and strangers.',
  },
  broke: {
    label: 'Zero-Cost',
    emoji: '05',
    accent: '#16655A',
    badgeBg: 'bg-[#16655A]/10 text-[#16655A] border-[#16655A]/25',
    desc: 'Nothing bought. Pure curiosity and movement.',
  },
  'night-owl': {
    label: 'After Hours',
    emoji: '06',
    accent: '#682B54',
    badgeBg: 'bg-[#682B54]/10 text-[#682B54] border-[#682B54]/25',
    desc: 'Meaningful late-evening rituals instead of 2 AM feeds.',
  },
};

export const RARITY_COLORS: Record<QuestRarity, { text: string; border: string; bg: string }> = {
  COMMON: { text: 'text-sq-muted', border: 'border-sq-border', bg: 'bg-sq-sand' },
  RARE: { text: 'text-sq-cobalt', border: 'border-sq-cobalt/30', bg: 'bg-sq-cobalt/10' },
  EPIC: { text: 'text-sq-forest', border: 'border-sq-forest/30', bg: 'bg-sq-forest/10' },
  LEGENDARY: { text: 'text-[#7C4D03]', border: 'border-[#D97706]/40', bg: 'bg-[#F59E0B]/15' },
  UNHINGED: { text: 'text-[#9B3115]', border: 'border-sq-terracotta/35', bg: 'bg-sq-terracotta/10' },
};

export const SIDE_QUESTS: SideQuest[] = [
  {
    id: 'SQ-001',
    title: 'THE MYSTERY PASTRY GAMBIT',
    prompt: 'Walk into a local bakery you have never visited, point at something you have never tried without asking what it is, and savor it offline.',
    vibe: 'main-character',
    rarity: 'RARE',
    xp: 250,
    timeEstimate: '20 MIN',
    minutesReclaimed: 20,
    chaosLevel: 2,
    proofIdea: '0.5x photo of the pastry before your first bite',
  },
  {
    id: 'SQ-002',
    title: 'ASK A STRANGER FOR LORE',
    prompt: 'Compliment someone on a specific item they are wearing (ring, jacket, tote bag) and ask for the story behind it. Put your phone away and actually listen.',
    vibe: 'social',
    rarity: 'EPIC',
    xp: 400,
    timeEstimate: '15 MIN',
    minutesReclaimed: 15,
    chaosLevel: 3,
    proofIdea: 'Write the 1-sentence lore drop on your receipt note',
  },
  {
    id: 'SQ-003',
    title: 'WRONG STOP EXPEDITION',
    prompt: 'Take public transit 3 stops in a direction you never go, get off, and walk back noticing architecture, dogs, and tiny neighborhood shops.',
    vibe: 'main-character',
    rarity: 'EPIC',
    xp: 450,
    timeEstimate: '45 MIN',
    minutesReclaimed: 45,
    chaosLevel: 3,
    proofIdea: 'Photo of a street or storefront you never knew existed',
  },
  {
    id: 'SQ-004',
    title: 'THE 15-MINUTE NO-PHONE BENCH',
    prompt: 'Leave your phone in your pocket on Do Not Disturb. Sit on a park bench or stoop for 15 full minutes and watch the real world render in 4K.',
    vibe: 'cozy',
    rarity: 'COMMON',
    xp: 220,
    timeEstimate: '15 MIN',
    minutesReclaimed: 15,
    chaosLevel: 1,
    proofIdea: 'One photo of the view after your timer ends',
  },
  {
    id: 'SQ-005',
    title: 'THRIFT STORE FIT ARCHITECTURE',
    prompt: 'Visit a local thrift shop and build the sharpest, weirdest $15 outfit you can find in a fitting room. Zero obligation to buy—just pure creative play.',
    vibe: 'broke',
    rarity: 'LEGENDARY',
    xp: 550,
    timeEstimate: '35 MIN',
    minutesReclaimed: 35,
    chaosLevel: 4,
    proofIdea: 'Fitting room mirror pic with zero context',
  },
  {
    id: 'SQ-006',
    title: 'THE BARISTA ROULETTE',
    prompt: 'Order a drink and tell the barista: "Make whatever you’re currently proudest of or hyperfixated on." Tip well and thank them by name.',
    vibe: 'social',
    rarity: 'RARE',
    xp: 280,
    timeEstimate: '15 MIN',
    minutesReclaimed: 15,
    chaosLevel: 2,
    proofIdea: 'Close-up of the cup + your honest rating',
  },
  {
    id: 'SQ-007',
    title: 'MIDNIGHT DINER DEBRIEF',
    prompt: 'Rally at least one friend after 10 PM for fries, tea, or pancakes. Phones stacked face-down in the center of the table until the bill arrives.',
    vibe: 'night-owl',
    rarity: 'LEGENDARY',
    xp: 600,
    timeEstimate: '60 MIN',
    minutesReclaimed: 60,
    chaosLevel: 3,
    proofIdea: 'Flash-on photo of the table when phones are unlocked',
  },
  {
    id: 'SQ-008',
    title: 'LEAVE A BOOKSTORE ARTIFACT',
    prompt: 'Go to an independent bookstore, write a genuinely kind or funny note on an index card, and tuck it inside a book you think someone needs.',
    vibe: 'cozy',
    rarity: 'RARE',
    xp: 260,
    timeEstimate: '25 MIN',
    minutesReclaimed: 25,
    chaosLevel: 2,
    proofIdea: 'Photo of your handwritten note before hiding it',
  },
  {
    id: 'SQ-009',
    title: 'ONE-COLOR PHOTO WALK',
    prompt: 'Go for a 25-minute walk with one rule: only photograph things that are bright cobalt blue or acid green. Train your eyes to actually see.',
    vibe: 'broke',
    rarity: 'COMMON',
    xp: 240,
    timeEstimate: '25 MIN',
    minutesReclaimed: 25,
    chaosLevel: 1,
    proofIdea: 'Your 4-pic color-hunt dump',
  },
  {
    id: 'SQ-010',
    title: 'THE FORMAL GROCERY RUN',
    prompt: 'Put on your absolute sharpest outfit just to buy fresh fruit, sparkling water, and flowers. Refuse to be casual about a Tuesday.',
    vibe: 'unhinged',
    rarity: 'UNHINGED',
    xp: 650,
    timeEstimate: '30 MIN',
    minutesReclaimed: 30,
    chaosLevel: 5,
    proofIdea: 'Selfie in the produce aisle looking like an A-list villain',
  },
  {
    id: 'SQ-011',
    title: 'SUNSET HIGH GROUND',
    prompt: 'Find the highest publicly accessible spot near you (hill, bridge, parking deck roof) and watch the entire sunset without taking a single video.',
    vibe: 'main-character',
    rarity: 'EPIC',
    xp: 420,
    timeEstimate: '40 MIN',
    minutesReclaimed: 40,
    chaosLevel: 2,
    proofIdea: 'Just log the song you listened to in your receipt note',
  },
  {
    id: 'SQ-012',
    title: 'THE COIN-FLIP WALK',
    prompt: 'Step outside. At every intersection, flip a real coin: Heads = Left, Tails = Right. Walk for 20 minutes and discover a corner you’ve never seen.',
    vibe: 'broke',
    rarity: 'EPIC',
    xp: 380,
    timeEstimate: '25 MIN',
    minutesReclaimed: 25,
    chaosLevel: 3,
    proofIdea: 'Screenshot of your final spawn point on the map',
  },
  {
    id: 'SQ-013',
    title: 'FREE GALLERY SPEEDRUN',
    prompt: 'Walk into a free local gallery, museum, or botanical garden. Pick ONE piece and stare at it for 5 uninterrupted minutes.',
    vibe: 'cozy',
    rarity: 'RARE',
    xp: 310,
    timeEstimate: '45 MIN',
    minutesReclaimed: 45,
    chaosLevel: 2,
    proofIdea: 'Candid pic of you pretending to be an art historian',
  },
  {
    id: 'SQ-014',
    title: 'ANALOG POSTCARD DROP',
    prompt: 'Buy or hand-draw a postcard, write something thoughtful (or delightfully cryptic) to a friend, and actually mail it or slip it under their door.',
    vibe: 'unhinged',
    rarity: 'LEGENDARY',
    xp: 620,
    timeEstimate: '30 MIN',
    minutesReclaimed: 30,
    chaosLevel: 4,
    proofIdea: 'Photo of the stamped postcard before it ships',
  },
  {
    id: 'SQ-015',
    title: 'COOK A 4-INGREDIENT MASTERPIECE',
    prompt: 'Close the delivery apps. Open your fridge, pick 4 random ingredients, and cook something plated like a chef. Eat it at a table, not in front of a screen.',
    vibe: 'broke',
    rarity: 'RARE',
    xp: 300,
    timeEstimate: '30 MIN',
    minutesReclaimed: 30,
    chaosLevel: 3,
    proofIdea: 'Overhead Michelin-style plating pic',
  },
  {
    id: 'SQ-016',
    title: 'THE SOLO MOVIE MATINEE',
    prompt: 'Buy one ticket to a film you know nothing about. Get popcorn, turn your phone completely off, and let a 2-hour story wash over you.',
    vibe: 'main-character',
    rarity: 'LEGENDARY',
    xp: 580,
    timeEstimate: '120 MIN',
    minutesReclaimed: 120,
    chaosLevel: 2,
    proofIdea: 'Physical ticket stub next to the popcorn',
  },
  {
    id: 'SQ-017',
    title: 'NIGHT WALK BINGO',
    prompt: 'Go for an evening walk with a friend and spot 3 things: a flickering neon sign, a cat in a window, and someone wearing sunglasses after dark.',
    vibe: 'night-owl',
    rarity: 'EPIC',
    xp: 440,
    timeEstimate: '40 MIN',
    minutesReclaimed: 40,
    chaosLevel: 3,
    proofIdea: 'Grainy night-mode photo of any of the three',
  },
  {
    id: 'SQ-018',
    title: 'LEARN ONE ANALOG TRICK',
    prompt: 'Spend 20 minutes offline practicing one tactile skill—pen spinning, coin rolling, origami crane, or shuffling a deck one-handed.',
    vibe: 'social',
    rarity: 'RARE',
    xp: 320,
    timeEstimate: '20 MIN',
    minutesReclaimed: 20,
    chaosLevel: 2,
    proofIdea: '5-second clip showing your progress to the group chat',
  },
  {
    id: 'SQ-019',
    title: 'CALL SOMEONE INSTEAD OF TEXTING',
    prompt: 'Call a friend or grandparent you usually only send memes to, while taking a walk outside. Talk for at least 10 minutes.',
    vibe: 'social',
    rarity: 'EPIC',
    xp: 390,
    timeEstimate: '20 MIN',
    minutesReclaimed: 20,
    chaosLevel: 2,
    proofIdea: 'Screenshot of the call duration',
  },
  {
    id: 'SQ-020',
    title: 'GOLDEN HOUR NO-PODCAST WALK',
    prompt: 'Walk for 30 minutes at golden hour with zero earbuds. Just city noise, wind, footsteps, and your own thoughts.',
    vibe: 'cozy',
    rarity: 'COMMON',
    xp: 250,
    timeEstimate: '30 MIN',
    minutesReclaimed: 30,
    chaosLevel: 1,
    proofIdea: 'Lens-flare photo of your shadow',
  },
];

export const COMMUNITY_SEED: CommunityEntry[] = [
  {
    id: 'com-1',
    handle: '@maya.irl',
    city: 'BROOKLYN',
    quest: SIDE_QUESTS[3], // 15-min no-phone bench
    note: 'sat by the river for 20 mins instead of doomscrolling. saw 4 dogs and a guy playing cello.',
    timeAgo: '14m ago',
    coSigns: 42,
  },
  {
    id: 'com-2',
    handle: '@devon.walks',
    city: 'TORONTO',
    quest: SIDE_QUESTS[11], // Coin-flip walk
    note: 'ended up at a tiny Portuguese bakery I never knew existed 6 blocks from my apartment.',
    timeAgo: '38m ago',
    coSigns: 67,
  },
  {
    id: 'com-3',
    handle: '@kenji_00',
    city: 'LONDON',
    quest: SIDE_QUESTS[9], // Formal grocery run
    note: 'wore a full trench coat and sunglasses to buy oat milk and clementines. 10/10 serotonin.',
    timeAgo: '1h ago',
    coSigns: 118,
  },
  {
    id: 'com-4',
    handle: '@sasha.analog',
    city: 'AUSTIN',
    quest: SIDE_QUESTS[7], // Bookstore artifact
    note: 'tucked a polaroid + note inside a Murakami novel. hope whoever finds it has a good week.',
    timeAgo: '2h ago',
    coSigns: 94,
  },
];

export function getDailyQuest(): SideQuest {
  const now = new Date();
  const daySeed = now.getFullYear() * 1000 + (now.getMonth() + 1) * 40 + now.getDate();
  return SIDE_QUESTS[daySeed % SIDE_QUESTS.length];
}

export function getRankTitle(xp: number): { title: string; nextTitle: string; nextXp: number } {
  if (xp < 300) return { title: 'SCREEN ZOMBIE', nextTitle: 'TOUCHING GRASS', nextXp: 300 };
  if (xp < 900) return { title: 'TOUCHING GRASS', nextTitle: 'ANALOG REBEL', nextXp: 900 };
  if (xp < 1800) return { title: 'ANALOG REBEL', nextTitle: 'MAIN CHARACTER', nextXp: 1800 };
  if (xp < 3200) return { title: 'MAIN CHARACTER', nextTitle: 'CERTIFIED ALIVE', nextXp: 3200 };
  return { title: 'CERTIFIED ALIVE', nextTitle: 'LIVING LORE', nextXp: 9999 };
}

export function encodeSharePayload(payload: SharePayload): string {
  try {
    const json = JSON.stringify(payload);
    const bytes = new TextEncoder().encode(json);
    let binary = '';
    bytes.forEach((b) => {
      binary += String.fromCharCode(b);
    });
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch {
    return '';
  }
}

export function decodeSharePayload(encoded: string): SharePayload | null {
  try {
    let base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) base64 += '=';
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as SharePayload;
    if (parsed && parsed.quest && parsed.quest.title && parsed.quest.prompt) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

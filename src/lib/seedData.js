export const PROFILE_IDS = {
  anthonia: '11111111-1111-4111-8111-111111111111',
  kehinde: '22222222-2222-4222-8222-222222222222',
};

export const MOOD_OPTIONS = [
  { label: 'Thinking of you', emoji: '💙' },
  { label: 'At work', emoji: '💻' },
  { label: 'Chilling', emoji: '☁️' },
  { label: 'Listening to music', emoji: '🎧' },
  { label: 'Busy', emoji: '⚡' },
  { label: 'Missing you', emoji: '🥺' },
];

export const VIBE_TAGS = ['Love', 'R&B', 'Afrobeats', 'Chill', 'Late Night', 'Throwback'];

export const TRUTH_CATEGORIES = ['Playful', 'General', 'Deep', 'Love', 'Flirty', 'Random'];

export const LOVE_QUOTES = [
  {
    text: 'In all the world, there is no heart for me like yours. In all the world, there is no love for you like mine.',
    author: 'Maya Angelou',
  },
  {
    text: 'I saw that you were perfect, and so I loved you. Then I saw that you were not perfect and I loved you even more.',
    author: 'Angelita Lim',
  },
  {
    text: 'Whatever our souls are made of, yours and mine are the same.',
    author: 'Emily Brontë',
  },
  {
    text: 'You are my today and all of my tomorrows.',
    author: 'Leo Christopher',
  },
  {
    text: 'I love you not only for what you are, but for what I am when I am with you.',
    author: 'Roy Croft',
  },
  {
    text: 'If I know what love is, it is because of you.',
    author: 'Hermann Hesse',
  },
  {
    text: 'My favorite place in all the world is right next to you.',
    author: 'For Us',
  },
  {
    text: 'To love and be loved is to feel the sun from both sides.',
    author: 'David Viscott',
  },
  {
    text: 'Every ordinary moment turns into my favorite memory when I get to share it with you.',
    author: 'For Us',
  },
  {
    text: 'You are the calm in my loudest days and the brightest part of every quiet night.',
    author: 'For Us',
  },
  {
    text: 'Loved you yesterday, love you still, always have, always will.',
    author: 'Elaine Davis',
  },
  {
    text: 'Come live in my heart, and pay no rent.',
    author: 'Samuel Lover',
  },
  {
    text: 'With you, even silence feels like a conversation I never want to end.',
    author: 'For Us',
  },
  {
    text: 'I fell in love the way you fall asleep: slowly, and then all at once.',
    author: 'John Green',
  },
  {
    text: 'You make loving you feel as effortless as breathing.',
    author: 'For Us',
  },
  {
    text: 'When I look at you, I see everything I ever hoped for without even knowing how to ask for it.',
    author: 'For Us',
  },
  {
    text: 'Love is composed of a single soul inhabiting two bodies.',
    author: 'Aristotle',
  },
  {
    text: 'I choose you. And I’ll choose you over and over and over. Without pause, without a doubt, in a heartbeat.',
    author: 'For Us',
  },
];

const todayISO = () => new Date().toISOString().slice(0, 10);

const futureISO = (daysAhead) => {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().slice(0, 10);
};

export function createInitialLocalState() {
  const today = todayISO();
  const nextHangout = new Date();
  nextHangout.setDate(nextHangout.getDate() + 5);
  nextHangout.setHours(18, 30, 0, 0);

  return {
    profiles: [
      {
        id: PROFILE_IDS.anthonia,
        email: 'anthonia@ourspace.local',
        display_name: 'Anthonia',
        avatar_url: null,
        current_mood: 'Listening to music',
        updated_at: new Date().toISOString(),
      },
      {
        id: PROFILE_IDS.kehinde,
        email: 'kehinde@ourspace.local',
        display_name: 'Kehinde',
        avatar_url: null,
        current_mood: 'Thinking of you',
        updated_at: new Date().toISOString(),
      },
    ],
    settings: {
      id: 1,
      start_date: '2026-06-14',
      hangout_title: 'Cinema Date',
      hangout_date: nextHangout.toISOString(),
      passcode: import.meta.env.VITE_SPACE_PASSCODE || '2563',
    },
    songs: [
      {
        id: 'song-1',
        title: 'Best Part (feat. H.E.R.)',
        artist: 'Daniel Caesar',
        spotify_url: 'https://open.spotify.com/track/1EpIODzUp8WRTNVVxcICnW',
        cover_url: '',
        note: 'Reminded me of you today — always my favorite part.',
        vibe_tag: 'Love',
        featured_date: today,
        added_by: PROFILE_IDS.kehinde,
        created_at: new Date(Date.now() - 86400000 * 6).toISOString(),
      },
      {
        id: 'song-2',
        title: 'For My Hand (feat. Ed Sheeran)',
        artist: 'Burna Boy',
        spotify_url: 'https://open.spotify.com/track/0HaRLPnr887lcQM2YQzkff',
        cover_url: '',
        note: 'Wait till we dance to this one on a quiet evening.',
        vibe_tag: 'Afrobeats',
        featured_date: null,
        added_by: PROFILE_IDS.kehinde,
        created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
      },
      {
        id: 'song-3',
        title: 'Love Me JeJe',
        artist: 'Tems',
        spotify_url: 'https://open.spotify.com/track/1eDI5o2w2jiioPSbFEcK6d',
        cover_url: '',
        note: 'Soft sunshine energy.',
        vibe_tag: 'Chill',
        featured_date: null,
        added_by: PROFILE_IDS.anthonia,
        created_at: new Date(Date.now() - 86400000 * 4).toISOString(),
      },
      {
        id: 'song-4',
        title: 'Snooze',
        artist: 'SZA',
        spotify_url: 'https://open.spotify.com/track/4iZ4pt7kvcaH6Yo8UoZ4s2',
        cover_url: '',
        note: 'Late night drive soundtrack.',
        vibe_tag: 'Late Night',
        featured_date: null,
        added_by: PROFILE_IDS.anthonia,
        created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
      },
      {
        id: 'song-5',
        title: 'Pink + White',
        artist: 'Frank Ocean',
        spotify_url: 'https://open.spotify.com/track/3xKsf9qdS1CyvXSMEid6g8',
        cover_url: '',
        note: 'Blue skies and calm vibes.',
        vibe_tag: 'R&B',
        featured_date: null,
        added_by: PROFILE_IDS.kehinde,
        created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
      },
      {
        id: 'song-6',
        title: "If I Ain't Got You",
        artist: 'Alicia Keys',
        spotify_url: 'https://open.spotify.com/track/3XVBcWKZsLZZQ6hVfS6yI3',
        cover_url: '',
        note: 'Timeless classic for us.',
        vibe_tag: 'Throwback',
        featured_date: null,
        added_by: PROFILE_IDS.kehinde,
        created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
      },
    ],
    gallery_photos: [],
    letters: [
      {
        id: 'letter-1',
        sender_id: PROFILE_IDS.kehinde,
        title: 'Welcome to Our Little Blue Corner',
        body: "I built this quiet space just for the two of us — somewhere with no noise, no feeds, just our songs, photos, late-night questions, and little notes. Every bit of blue in here is for you.\n\nCan't wait to fill this vault with memories together.",
        unlock_date: null,
        created_at: new Date(Date.now() - 3600000 * 12).toISOString(),
      },
      {
        id: 'letter-2',
        sender_id: PROFILE_IDS.kehinde,
        title: 'Open After Our Next Hangout',
        body: "Just a reminder of how much I appreciate your laugh, your calm presence, and the way you brighten even ordinary days. Here's to many more cinema dates and long drives.",
        unlock_date: futureISO(7),
        created_at: new Date().toISOString(),
      },
    ],
    wishlist_items: [
      {
        id: 'wish-1',
        user_id: PROFILE_IDS.anthonia,
        title: 'Cobalt blue silk headscarf or scrunchie set',
        note_or_link: 'Something soft in her favorite shade of blue',
        category: 'Style',
        is_claimed: false,
        created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
      },
      {
        id: 'wish-2',
        user_id: PROFILE_IDS.anthonia,
        title: 'Cozy cinema night + caramel popcorn',
        note_or_link: 'Window seats or back row for the next movie out',
        category: 'Date Idea',
        is_claimed: true,
        created_at: new Date(Date.now() - 86400000).toISOString(),
      },
      {
        id: 'wish-3',
        user_id: PROFILE_IDS.kehinde,
        title: 'Handwritten note for my desk',
        note_or_link: 'Anything short I can keep in my wallet or notebook',
        category: 'Sweet',
        is_claimed: false,
        created_at: new Date().toISOString(),
      },
    ],
    truth_prompts: [
      // Playful
      {
        id: 'tp-1',
        category: 'Playful',
        question_text: 'What was the very first tiny detail you noticed about me?',
        is_used: false,
      },
      {
        id: 'tp-2',
        category: 'Playful',
        question_text: 'If we had to plan a spontaneous Sunday with zero phones, what are we doing first?',
        is_used: false,
      },
      {
        id: 'tp-3',
        category: 'Playful',
        question_text: 'Which song would you make our official entrance music when we walk into a room?',
        is_used: false,
      },
      {
        id: 'tp-4',
        category: 'Playful',
        question_text: 'What snack or drink instantly wins me points with you every time?',
        is_used: false,
      },
      // General
      {
        id: 'tp-5',
        category: 'General',
        question_text: 'What has been the calmest, happiest moment of your week so far?',
        is_used: false,
      },
      {
        id: 'tp-6',
        category: 'General',
        question_text: 'Is there a city or place you really want us to visit together one day?',
        is_used: false,
      },
      {
        id: 'tp-7',
        category: 'General',
        question_text: 'What hobby or random skill do you secretly wish we could learn together?',
        is_used: false,
      },
      {
        id: 'tp-8',
        category: 'General',
        question_text: 'Morning coffee/tea walk or midnight food run — which one feels more like us?',
        is_used: false,
      },
      // Deep
      {
        id: 'tp-9',
        category: 'Deep',
        question_text: 'When do you feel most understood and at peace around me?',
        is_used: false,
      },
      {
        id: 'tp-10',
        category: 'Deep',
        question_text: 'What is something you used to overthink that feels lighter now?',
        is_used: false,
      },
      {
        id: 'tp-11',
        category: 'Deep',
        question_text: 'What is one memory of us reconnecting that you hope you never forget?',
        is_used: false,
      },
      {
        id: 'tp-12',
        category: 'Deep',
        question_text: 'How do you like to be comforted when a day feels overwhelming?',
        is_used: false,
      },
      // Love
      {
        id: 'tp-13',
        category: 'Love',
        question_text: 'What is one small habit of mine that quietly makes you smile?',
        is_used: false,
      },
      {
        id: 'tp-14',
        category: 'Love',
        question_text: 'What kind of thoughtful gesture means way more to you than an expensive gift?',
        is_used: false,
      },
      {
        id: 'tp-15',
        category: 'Love',
        question_text: 'If you had to describe our connection in three words, what would they be?',
        is_used: false,
      },
      {
        id: 'tp-16',
        category: 'Love',
        question_text: 'What song lyrics remind you of the way you feel about us?',
        is_used: false,
      },
      // Flirty
      {
        id: 'tp-17',
        category: 'Flirty',
        question_text: 'What outfit of mine has been your absolute favorite so far?',
        is_used: false,
      },
      {
        id: 'tp-18',
        category: 'Flirty',
        question_text: 'Do you remember the exact moment you realized you liked me more than just a little?',
        is_used: false,
      },
      {
        id: 'tp-19',
        category: 'Flirty',
        question_text: 'What is something you want me to whisper or tell you in person next time we meet?',
        is_used: false,
      },
      {
        id: 'tp-20',
        category: 'Flirty',
        question_text: 'Rate my flirting game honestly from 1 to 10 — and tell me why.',
        is_used: false,
      },
      // Random
      {
        id: 'tp-21',
        category: 'Random',
        question_text: 'If we opened a cozy cafe or lounge together, what would we name it?',
        is_used: false,
      },
      {
        id: 'tp-22',
        category: 'Random',
        question_text: 'Which movie character duo gives off the closest energy to us?',
        is_used: false,
      },
      {
        id: 'tp-23',
        category: 'Random',
        question_text: 'What photo of us (or of you) deserves to be framed first?',
        is_used: false,
      },
      {
        id: 'tp-24',
        category: 'Random',
        question_text: 'If I gave you the aux for a 1-hour drive tonight, what are your first 3 tracks?',
        is_used: false,
      },
    ],
    whiteboard_state: {
      id: 1,
      canvas_data_url: null,
      updated_by: null,
      updated_at: null,
    },
  };
}

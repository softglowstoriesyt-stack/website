export type Guide = {
  slug: string;
  title: string;
  /** Optional shorter document title for search results. */
  metaTitle?: string;
  description: string;
  /** ISO dates for Article schema. Older guides default to 2026-12-08. */
  published?: string;
  updated?: string;
  /** Direct YouTube links (nights and playlists), shown after the guide. */
  youtube?: { href: string; label: string; detail?: string }[];
  paragraphs: string[];
  /** Episode slugs to offer at the end, in order. */
  nights: string[];
  close: string;
};

export const guides: Guide[] = [
  {
    slug: "rain-sounds-for-sleep",
    title: "Rain sounds for sleep: how to fall asleep to a two-hour sleep story",
    metaTitle: "Rain Sounds for Sleep: Falling Asleep to a Two-Hour Sleep Story",
    description: "How to set up rain sounds and a two-hour sleep story for the night: volume, the screen, a timer, and what happens when the voice fades and the rain goes on.",
    published: "2026-12-15",
    updated: "2026-12-15",
    nights: ["hawes-dairy", "chester-rows-tavern", "leeds-mill-watch"],
    close: "If you would like to try one tonight, each of these runs for two hours, with rain against the windows after the voice fades:",
    youtube: [
      { href: "https://www.youtube.com/watch?v=RpTBZM5Rlyk", label: "Hawes by Lamplight: A Wensleydale Dairy on a Rainy Night", detail: "2 hours on YouTube" },
      { href: "https://www.youtube.com/watch?v=AgWMSoLG-cc", label: "Christmas at the Tavern under the Rows, Chester", detail: "2 hours on YouTube" },
      { href: "https://www.youtube.com/watch?v=rzF9g-Resrw", label: "Leeds at Midnight: The Watchman Among the Quiet Looms", detail: "2 hours on YouTube" },
      { href: "https://www.youtube.com/playlist?list=PLFS6fbANPWiA", label: "All nights, in one playlist", detail: "Every rainy night so far" },
    ],
    paragraphs: [
      "Rain sounds for sleep work best when they come with a little shape. A bare loop of weather can feel endless at two in the morning. A sleep story gives the rain a room to fall around: a lamp, a window, a person finishing small tasks slowly. Many nights on Soft Glow Stories run for about two hours. One soft British voice tells the story for the first part of the night, then fades, and the rain carries on against the window until the end. Here is a plain way to use one.",
      "## Before you press play",
      "Do the small things first. Water by the bed, the alarm set, the lights down. Choose the night while you are still sitting up, so that you are not scrolling once you are lying down. Pick by place rather than by plot, because there is no plot to choose: a dairy in the Dales, a tavern in Chester, a mill in Leeds. Whichever room sounds warm to you tonight is the right one.",
      "## Volume and the screen",
      "Set the volume lower than feels natural. You want the voice just clear enough to follow if you choose to, and the rain a soft wash underneath it, the way rain sounds against a window from inside a warm room. If you find yourself straining to catch words, it is a touch too quiet. If any sentence makes you open your eyes, it is too loud. Headphones are fine if you sleep on your back; a small speaker across the room is kinder if you turn over a lot. Then put the phone face down, or let the screen go dark. The story does not need watching.",
      "## Using a timer",
      "A two-hour night is long on purpose. You may well be asleep before the end, and the rest of the recording simply keeps the room steady around you. If you would rather the sound stopped, set a timer before you begin and then stop thinking about it. The sleep timer on this site can stop after thirty, sixty or ninety minutes, or when the story ends. Most phones also have a timer in the clock app that will stop playback. Choose a time you will not need to check.",
      "## When the voice fades",
      "Part way through each night the voice says its last words and goes quiet. The chapters on YouTube usually mark the moment, so you can see it in advance if you like knowing. After that it is rain only, heard through the window, until the video ends. Nothing else happens. You do not need to be awake for the change, and if you are, you can take it as permission: the story is finished, and the room is yours to sleep in.",
      "## If you wake in the night",
      "Waking is ordinary. If the rain is still going, lie still and let it carry on. There is no need to find your place. If the night has ended and the room is silent, you can start the same story again from the beginning. A place you already know asks less of you than a new one, and it can help to keep two or three favourite rooms for exactly this.",
      "## Keeping it simple",
      "Rain sounds for sleep are not a technique to get right. They are company. Choose one room, set it low, put the screen away, and let the voice and the weather do the rest. If it does not work tonight, nothing is spoiled. The same room will be there tomorrow, with the same lamp lit and the same rain against the glass.",
    ],
  },
  {
    slug: "calm-bedtime-stories",
    title: "Calm bedtime stories to help you fall asleep: how to choose one tonight",
    metaTitle: "Calm Bedtime Stories to Help You Fall Asleep",
    description: "What makes a bedtime story calm enough to sleep to: one steady voice, one quiet room, nothing to follow, and rain heard through the window. How to choose one tonight.",
    published: "2026-12-15",
    updated: "2026-12-15",
    nights: ["wimborne-chained-library", "ripon-coaching-inn", "rye-tea-room"],
    close: "Three calm nights to start with, each set in one quiet room with rain at the windows:",
    youtube: [
      { href: "https://www.youtube.com/watch?v=KAojNtVHlUg", label: "The Chained Library at Wimborne, Rain on the Leads", detail: "1 h 45 min on YouTube" },
      { href: "https://www.youtube.com/watch?v=C0YDsSjaVRI", label: "The Coaching Inn at Ripon, Rain on the Market Place", detail: "1 h 30 min on YouTube" },
      { href: "https://www.youtube.com/watch?v=yLX3ItEvvVo", label: "The Rye Tea Room on a December Night", detail: "2 hours on YouTube" },
      { href: "https://www.youtube.com/playlist?list=PLS1_M2nQ5qbo", label: "Bookshop and lending library nights", detail: "A playlist of library rooms" },
      { href: "https://www.youtube.com/playlist?list=PLFS6fbANPWiA", label: "All nights, in one playlist", detail: "Every rainy night so far" },
    ],
    paragraphs: [
      "A calm bedtime story is not quite the same as a gentle one. Plenty of gentle stories still ask something of you: a mystery to solve, a character in trouble, a turn near the end. When you want to fall asleep, the best story is one that asks almost nothing. It gives your attention somewhere soft to rest, and then it lets you go. Here is what to look for when you choose one for tonight.",
      "## One voice, low and even",
      "A single narrator is easier to settle into than a cast. You learn the voice in the first few minutes, and after that it stops being news. Look for a reading that keeps the same pace from start to finish, without sudden emphasis or dramatic pauses. On Soft Glow Stories it is always the same soft British voice, so the voice itself becomes familiar from one night to the next.",
      "## One room, not a journey",
      "Stories that travel keep you checking where you are. A story that stays in one place lets you stop checking. An inn after the last coach has gone, a library after the last reader has left, a tea room with the chairs turned up: the room is set in the first minutes, and then you are simply in it. The work that happens there is small and finished slowly. A fire banked, a ledger closed, a book set back on its chain.",
      "## Nothing to follow",
      "The calmest stories have no plot that needs you awake. Nothing is lost, nobody is in danger, and there is no ending to wait for. That matters more than it sounds. A question left open in a story is a small hook in the mind. Without one, drifting off in the middle costs you nothing, because the middle and the end are much the same: quiet, warm and ordinary.",
      "## Weather heard from inside",
      "Rain against a window is an old comfort. In a calm story it works best as something heard from inside, through the glass or around a door, while the room stays dry and lamplit. It gives the ear a steady background and a good reason to stay under the covers. Snow can do the same, with an even softer hush.",
      "## Long enough to fall asleep inside",
      "A short story can end just as you begin to settle, and the silence afterwards can bring you back up. A longer recording lets you fall asleep before anything stops. Each night on Soft Glow Stories runs for well over an hour: the voice for the first part, then the rain alone, so the sound carries on while you sleep.",
      "## Let it be ordinary",
      "It is easy to ask a story to do too much: to mend a hard day, or to have you asleep by a certain time. A calm bedtime story only keeps you company while sleep finds its own way in. Some nights that happens quickly, some nights it takes longer, and both are fine. If you notice yourself waiting for it, go back to the room: the lamp, the fire, the sound of the rain on the glass.",
      "## How to choose one tonight",
      "Choose by the room you would most like to sit in. If you like books, a library or a bookshop. If you like company winding down, an inn or a tavern near closing time. If you like work done by hand, a dairy, a mill or a bakehouse. Read the one-line description, press play, and put the screen away. If a story keeps you listening a little too closely, try another room tomorrow, or let the same one become familiar. A known room is often the calmest of all.",
    ],
  },
  {
    slug: "rain-sounds",
    title: "Why rain sounds help many people fall asleep",
    description: "A steady rain can mask sudden noises and give the evening nothing new to follow. How to set it quietly, and when to let it stop.",
    nights: ["rye-tea-room", "lending-library", "chester-rows-tavern"],
    close: "If you would like the rain attached to one room, rather than a bare stretch of weather, these nights stay in a single place and let the rain carry on.",
    paragraphs: [
      "Rain has a way of settling a room. Many people find the same thing happens when they put rain on to fall asleep. It is not a promise, and it is not the same for everyone. It is a steady sound, and a steady sound is easier to stop listening to.",
      "If you listen for a moment, what the rain is doing is filling the air with a great many tiny sounds at once. Drops on glass, drops on a sill, water finding a gutter. None of them asks to be followed. Together they make a wash of sound spread across a wide band, rather than one note sitting in the middle of the quiet. A single drip is an event. Rain is a texture. Your attention, which likes events, has less to catch hold of.",
      "That texture is also why rain can cover other noises. A door along the landing, a pipe ticking as it cools, a car on a wet road: these are sudden, and a sudden sound in a silent room is the thing that brings you back up. When the rain is already there, the sudden sound has somewhere to land. It does not vanish. It simply does not stand out as far. Many people find this is the useful part. The rain does not have to be loud to do it. It only has to be present, and more or less even, so the little interruptions sit inside it instead of arriving out of nothing.",
      "There is a second kindness in rain, and it is the lack of news. A conversation, or a tune that is going somewhere, keeps a small part of you waiting for what comes next. Rain does not come next. It continues. Once you have heard it for a minute, you already know the next minute. That predictability lets the checking part of you stand down. The weather has already told you what it is going to do, and then it does only that.",
      "Set the volume lower than you think. The rain should sit beside you, not fill the room and not press on your ears. A fair test is whether you could still hear someone speak your name from the doorway. If you would have to raise your own voice to be heard over it, it is too high. Start low. If one particular creak still cuts through, bring the rain up a little, and then leave it there rather than chasing it.",
      "You can let the rain run, or you can give it an end. A timer is enough. Choose a length that covers the time you usually take to drift, and a little more, so you are not lying there listening for the moment it stops. If you wake when it ends, that is all right. The point of the timer is only that the sound does not have to play until morning unless you want it to. Some nights you will want the rain still there if you surface. Some nights you will want the quiet back. Either is a reasonable choice. Make it before you lie down, so you are not deciding it in the dark with the day still open.",
      "Keep the picture out of it if you can. Rain is for listening. A bright screen in the last minutes undoes a good part of the quiet, because your eyes start taking in words again and your mind starts answering them. Set the sound going, put the phone face down, and leave the screen where you cannot see it change. If you need a lamp to feel settled, use a lamp. The rain does not require you to watch anything.",
      "If the first night does nothing much, try a second night before you decide it is not for you. The first time, you may spend the opening minutes noticing the sound, which is the opposite of forgetting it. By the second or third evening the rain is familiar, and familiar is what lets you leave it alone. You are not trying to concentrate on it. You are letting a steady thing be in the room while you stop arranging the day. If your mind offers you tomorrow's first job, come back to the sound of water on glass. The rain will still be there, doing the same thing, asking nothing.",
    ],
  },
  {
    slug: "wind-down",
    title: "A screen-free wind-down routine for the last hour of the evening",
    description: "The same short order, most nights: dimmer lights, the screen face down, and one piece of audio when the hour is already quiet.",
    nights: ["winchester-library", "grasmere-cottage", "harrogate-tea-room"],
    close: "If you want the last part of that hour to be one quiet room, these nights are a simple place to begin.",
    paragraphs: [
      "The last hour of the evening is easy to spend by accident. You sit down for a moment, a screen is already in your hand, and the hour is gone in other people's rooms. A wind-down is only a way of spending that hour on purpose, in the same order, so you recognise the sequence before you have asked yourself to sleep. It is a small habit.",
      "Begin earlier than the moment you want to be asleep. An hour is a generous length. You are not filling it. You are taking things away. If the hour starts while you are still in the middle of a job, you will carry the job to bed. Choose a point in the evening, the same point on most nights, and let that be the start. The kettle. Leaving the table. The exact minute matters less than the repetition.",
      "Dim the lights first. Bright light at eye level tells you the evening is still open for work and for talk. Lamps low, or one lamp, and the overheads off. You do not need the room to be dark. You need it no longer arranged for doing things. If you move through the house, leave the bright rooms behind you rather than switching everything off at once and startling yourself. A softer room is a simpler signal than any speech about it being time for bed. Your eyes can tell the difference without a lecture.",
      "Then put the screens away. This is the part many people find awkward for a night or two, and then ordinary. Audio is enough. A voice, or rain, or both. A picture keeps your eyes busy, which keeps your mind in the posture of reading and answering. Turn the screen face down, or leave the phone out of easy reach. You are not punishing yourself. You are removing the thing that starts a new subject just as the old one was willing to end.",
      "Keep the order the same. That is the whole method. Dim the lights. Wash, or make a drink, or both, always in that sequence. Sit in the same chair, or get into bed, and only then start the sound. When the order is familiar, you do not have to decide what the evening is for. The evening already knows. A changing routine asks you to think, and thinking is what you are trying to set down. Sameness is not dull here. Sameness is the point. You can like the steps or merely tolerate them. Either will do, so long as you do not redesign them every night.",
      "Leave new work outside the hour. Do not start a message you will want to finish, and do not open a list and then begin the first thing on it. If something must be remembered, write one line on paper and stop, so you can trust the morning will still have it. Then come back to the sequence. A wind-down fails most often when it becomes another project. It only needs to be the same few steps, done without improvement.",
      "Let the last part be listening, and let it be simple. One voice. One room. Rain if you like it under the voice. Nothing you have to follow to an ending. Set a timer if you want the sound to close, and decide the length before you start. Then stay with it. If your mind offers you tomorrow's first task, come back to the room in the story, or to the rain. You only have to come back, as many times as it takes.",
      "The same order, on most nights, will do more than one long, carefully arranged evening once in a while. You are teaching the last hour to be small. Small is what lets sleep arrive without being summoned. If you miss a night, begin again the next evening at the same doorway. There is nothing to catch up. If the day ran late, keep one piece rather than none: dim a lamp, put the screen down, start the same sound. A fragment of the sequence is still a sequence. Tomorrow you can take the whole hour again.",
    ],
  },
  {
    slug: "a-sleep-story",
    title: "How to use a sleep story when your mind won't switch off",
    description: "Lie still, follow one ordinary room, and let the voice fade. It is fine to drift off in the middle, and fine to begin again tomorrow.",
    nights: ["york-coaching-inn", "exeter-bookshop", "plymouth-cabin"],
    close: "When you want a room to follow, these three are quiet ones, with nothing you have to finish.",
    paragraphs: [
      "Some nights your mind does not switch off because you asked it to. It is still turning over the day, or inventing tomorrow, and the instruction to sleep only makes it busier. You lie there giving yourself advice, and the advice is another thing to think about. A sleep story is a place to put that attention for a while, gently, until it gets bored of holding on. You do not have to feel ready. You only have to begin.",
      "You do not have to be calm before you start. Starting is allowed while you are still thinking. Lie down. Let the lights be low. Set the sound where you can hear the voice without leaning toward it, and put the screen where you cannot see it. Then let the story tell you where you are. A street. A room. A bit of ordinary work, finished slowly. You are not required to remember any of it in the morning. You are only accompanying it for as long as you are awake, and then you are not.",
      "Follow the place rather than your thoughts. When the mind offers a replay of something that was said today, or a list of what tomorrow needs, you can leave the list and come back to the kettle, the lamp, the rain on that particular window. You will be pulled away again. Come back again. This is not a test of concentration. A quiet story is patient in a way a problem is not. The room is still there whenever you return to it, doing the same small things, in no hurry for you to catch up.",
      "It is fine to drift off in the middle. That is the use of the thing, not a failure of attention. You will miss the rest. The rest was never a plot you had to complete. If you wake an hour later and the voice has gone and only the rain is left, you have not done it wrong. If you wake and the recording has ended and the room is silent, that is all right too. You can turn over and stay where you are. You do not owe the story its last page. Falling asleep halfway is the story succeeding at the only job it had.",
      "It is also fine not to drift off straight away. Some nights the mind walks around for a while before it sits. Stay lying down. Getting up to check one small thing is how the evening reopens. If you are restless, let that be there and keep the story going underneath it. You are not waiting to feel sleepy before you are allowed to listen. Listening is what you are doing instead of sorting the day.",
      "The voice is meant to fade. On a night like these it does, and the rain or the snow carries on without it. You do not have to notice the moment the speaking stops. If you do notice, you can let that be a small, ordinary change, like a lamp turned down in another room of the house. There is nothing you should do about it. The sound that remains is enough. You are not being abandoned in the quiet. The weather of the story is still in the room with you, and it does not need you to follow a sentence.",
      "If you come back tomorrow, the room will still be the same room. You can start again from the beginning. You do not have to find the minute where you left off. Sleep stories are not serials you fall behind on. Many people find the second listening easier than the first, because the place is already a little known, and a known place asks less of you.",
      "Keep the conditions kindly and plain. A position you can stay in without rearranging yourself every few minutes. Volume low enough that the voice sits beside the rain, not above it. No need to track the chapters or to check how much is left. If you want a timer, set it before you begin and then forget the number you chose. The aim is not to finish. The aim is to be in one steady place long enough that your mind can stop introducing new ones. When it introduces them anyway, the place is still there. You return. On a night when even that feels like too many instructions, do less: lie down, start the story, put the screen face down, and let the hour be what it is.",
    ],
  },
];

export type PlaceInfo = {
  county: string;
  region: string;
  intro: string[];
  guides: string[];
  /** Optional readable passage from the town's story opening. */
  passage?: { heading: string; paragraphs: string[] };
  /** Optional visible questions, also emitted as FAQPage schema. */
  faq?: [string, string][];
};

export const placeDetails: Record<string, PlaceInfo> = {
  whitby: {
    county: "North Yorkshire",
    region: "Yorkshire Coast",
    intro: [
      "Whitby sits where the River Esk meets the North Sea, split between the harbour quays, the red-tiled roofs of the old town, and the high cliff beneath the abbey ruins. In Victorian evenings, when squalls moved down the coast, the stone piers and harbour lights held steady above the water.",
      "A sleep story set in Whitby keeps the weather outside the glass: North Sea rain against a thick lighthouse pane, a warm lamp over the logbook, and the slow rhythm of a quiet harbour watch. There is no music and no plot to follow, only one soft British voice and the rain carrying on after the voice fades.",
    ],
    guides: ["lighthouse-and-harbour-sleep-stories", "yorkshire-sleep-stories", "rain-sounds-for-sleep"],
  },
  rye: {
    county: "East Sussex",
    region: "South Coast",
    intro: [
      "Rye rises on a sandstone hill above Romney Marsh, a tight web of cobbled lanes, timber-framed houses, and old red-brick chimneys that once looked straight out to the Channel. When December rain comes off the marsh, the lanes empty early and the lamps behind small-paned windows throw a quiet yellow light across the cobbles.",
      "Our Rye bedtime nights settle inside a dry, warm room while the rain gathers on the windowpane outside. One soft British voice describes ordinary evening work finished without hurry, with no music and no sudden sounds, before leaving the rain to run on into the night.",
    ],
    guides: ["tea-room-sleep-stories", "southern-england-sleep-stories", "christmas-sleep-stories", "victorian-food-and-drink-sleep-stories"],
  },
  chester: {
    county: "Cheshire",
    region: "North West England",
    intro: [
      "Chester is shaped by its red sandstone walls and the covered wooden galleries of the Rows, where shops and taverns sit one storey above the street. On a wet winter evening, footsteps pass under the sheltered walkways while rain drips steadily from the overhanging timber eaves.",
      "A Victorian sleep story set in Chester stays indoors beneath the Rows, beside a banked hearth and a quiet lamp, with the rain heard only through the glass. One soft British voice, steady rain sounds, and no music let the evening slow down until the voice fades.",
    ],
    guides: ["coaching-inn-and-tavern-sleep-stories", "christmas-sleep-stories", "rain-sounds-for-sleep"],
  },
  leeds: {
    county: "West Yorkshire",
    region: "Yorkshire",
    intro: [
      "Victorian Leeds was a city of woollen mills, dark stone warehouses, and canal wharves along the Aire. Once the looms stopped at dusk and the boilers cooled, the great mill yards fell remarkably still, lit only by a watchman's lantern and the rain streaking the tall workshop windows.",
      "In our Leeds sleep story, the noise of the working day is already over. You are inside a dry, lamplit room on the night watch, listening to one soft British voice over steady rain on the glass, with no music and nothing left to solve before morning.",
    ],
    guides: ["night-watch-sleep-stories", "yorkshire-sleep-stories", "sleep-stories-for-shift-workers"],
  },
  york: {
    county: "North Yorkshire",
    region: "Yorkshire",
    intro: [
      "Inside York's pale limestone walls, narrow medieval streets wind past Micklegate Bar, timbered inns, and the tall towers of the Minster. In the nineteenth century, coaching inns along the Great North Road kept a warm parlour and a lit lantern long after the last mail coach had rattled through the gate.",
      "A rainy sleep story set in York lingers in that quiet hour after the road has emptied: one dry room, a low lamp, and rain tapping steadily against the inn windows. Told in one soft British voice with no music, the story fades gently and leaves the rain behind.",
    ],
    guides: ["coaching-inn-and-tavern-sleep-stories", "yorkshire-sleep-stories", "three-hour-sleep-stories"],
  },
  bath: {
    county: "Somerset",
    region: "South West England",
    intro: [
      "Bath is built in pale honey-coloured limestone that turns deep gold under gaslight after rain. Its crescents, quiet squares, and tall sash windows hold the hush of a winter evening once the carriages have gone home and the damp settles over the Avon valley.",
      "Our Bath sleep story keeps to a single warm Victorian room with the curtains half-drawn and rain running down the tall glass outside. Read slowly in one soft British voice with no music, it offers a steady place for a busy mind to rest.",
    ],
    guides: ["southern-england-sleep-stories", "three-hour-sleep-stories", "calm-bedtime-stories"],
  },
  edinburgh: {
    county: "Midlothian",
    region: "Scotland",
    intro: [
      "Edinburgh's Old Town ridges and New Town stonework were made for wet evenings: tall granite fronts along Waterloo Place, glistening setts, and the hush of the General Post Office once the night mail bags are sealed. When Firth of Forth rain drifts across the city, every lit window looks doubly warm.",
      "Our Edinburgh Victorian sleep story stays behind the late letter window after the last post has left, with the rain kept outside the glass and one soft British voice moving at an unhurried pace. There is no music, no thunder, and no plot to follow.",
    ],
    guides: ["scottish-and-northern-sleep-stories", "night-train-sleep-stories", "sleep-stories-without-music"],
    passage: {
      heading: "Read the opening of the Edinburgh sleep story",
      paragraphs: [
        "The General Post Office has stood on Waterloo Place, at the east end of Princes Street, since the eighteen-sixties. A long pale front of stone looks down toward Waverley, where the night mails leave for the south. Tonight those mails have already gone, and one late letter window is still open in the rain.",
        "The rest of the opening is on [the late letter window in Edinburgh](/nights/edinburgh-late-letter-window/#story-opening), and the same opening can be read as one of the [stories to read to fall asleep](/guides/calm-bedtime-stories/#the-late-letter-window-in-edinburgh-on-a-rainy-november-night).",
      ],
    },
    faq: [
      ["Is there an Edinburgh sleep story?", "Yes. A Rainy Night at the Late Letter Window in Edinburgh is set in the General Post Office on Waterloo Place in 1884, after the night mail has gone. It runs for 1 hour 55 minutes, in one soft British voice, with rain outside and no music."],
      ["When does the voice fade in the Edinburgh night?", "The voice fades after about 1 hour 3 minutes, and the rain on Waterloo Place carries on alone until the end of the recording."],
    ],
  },
  scarborough: {
    county: "North Yorkshire",
    region: "Yorkshire Coast",
    intro: [
      "Scarborough curves around two sweeping bays beneath its headland castle, where steep lanes drop from the old town toward the harbour. On a rainy Victorian evening, sea mist and steady rain roll in off the North Sea while warm ovens and small shop lamps glow behind shut doors.",
      "A sleep story set in Scarborough stays indoors in a dry, quiet room as the coastal rain settles against the windowpanes. One soft British voice, steady rain sounds, and no music guide the evening down until only the rain remains.",
    ],
    guides: ["bakehouse-sleep-stories", "yorkshire-sleep-stories", "lighthouse-and-harbour-sleep-stories"],
  },
  durham: {
    county: "County Durham",
    region: "North East England",
    intro: [
      "Durham sits on a wooded peninsula looped by the River Wear, with narrow cobbled lanes climbing toward the Norman cathedral and castle. In Victorian Decembers, small bakehouses tucked below the cathedral walls stayed warm late into the night, turning out spiced loaves and mince pies while winter rain fell outside.",
      "Our Durham sleep story brings you into that lamplit bakehouse after the street has gone quiet: dry stone floor, warm ovens, and rain against the window glass. One soft British voice narrates without hurry or music, then fades so the rain carries on.",
    ],
    guides: ["bakehouse-sleep-stories", "christmas-sleep-stories", "cathedral-and-minster-town-sleep-stories", "victorian-food-and-drink-sleep-stories"],
  },
  haworth: {
    county: "West Yorkshire",
    region: "Yorkshire",
    intro: [
      "Haworth climbs a steep stone main street straight onto the open Pennine moors. In winter, snow and moorland wind seal the village early, turning every parlour hearth and oil lamp into a small island of warmth behind thick stone walls.",
      "Our Haworth sleep story is a snowy Victorian night by the fire: dry room, steady winter weather beyond the window, and one soft British voice with no music. There is nothing to follow and no sudden sound to wake you.",
    ],
    guides: ["snowy-sleep-stories", "yorkshire-sleep-stories", "fireside-and-hearth-sleep-stories"],
  },
  plymouth: {
    county: "Devon",
    region: "South West England",
    intro: [
      "Plymouth looks out over the Sound, a sheltered harbour of stone quays, naval anchorages, and timber vessels riding quietly at their moorings after dark. When Atlantic rain sweeps over the breakwater, a ship's cabin below deck feels snug, dry, and far from the day's noise.",
      "In our Plymouth sleep story, you are at anchor in a lamplit cabin with rain steady on the deck and porthole glass above. One soft British voice speaks slowly with no music, then fades away while the rain and harbour calm continue.",
    ],
    guides: ["lighthouse-and-harbour-sleep-stories", "southern-england-sleep-stories", "rain-sounds-for-sleep"],
  },
  winchester: {
    county: "Hampshire",
    region: "Southern England",
    intro: [
      "Winchester is a quiet cathedral city of chalk streams, flint walls, and narrow closes that hush early once dusk settles. In Victorian times, small reading rooms and lending libraries near the cathedral kept a single shaded lamp burning while the last books were shelved for the night.",
      "Our Winchester sleep story stays inside that dry, wooden-shelved library as rain ticks steadily against the leaded panes. Read in one soft British voice with no music, it is built for an easy, unhurried drift into sleep.",
    ],
    guides: ["library-and-bookshop-sleep-stories", "cathedral-and-minster-town-sleep-stories", "southern-england-sleep-stories"],
  },
  harrogate: {
    county: "North Yorkshire",
    region: "Yorkshire",
    intro: [
      "Victorian Harrogate was known for its wide leafy Stray, stone spa buildings, and unhurried tea rooms where porcelain and silver were put away neatly at closing time. When Yorkshire rain drifted across the Stray at dusk, the warm windows of a quiet tea room invited you to pause.",
      "Our Harrogate sleep story lingers in that gentle closing hour: dry room, warm lamp, and steady rain outside the glass. One soft British voice and no music keep the evening calm from the first minute to the last.",
    ],
    guides: ["tea-room-sleep-stories", "yorkshire-sleep-stories", "wind-down"],
  },
  lincoln: {
    county: "Lincolnshire",
    region: "East Midlands",
    intro: [
      "Lincoln rises steeply up Steep Hill to the triple towers of its cathedral, overlooking the wide flats of the Witham valley. In nineteenth-century workshops along the hill, clockmakers and craftsmen worked beneath a single brass lamp long after rain had emptied the cobbles.",
      "Our Lincoln sleep story settles inside a dry clockmaker's workshop as rain falls against the windowpane and the quiet work of the evening finishes. One soft British voice, steady rain, and no music leave your mind free to let go.",
    ],
    guides: ["midlands-and-lincolnshire-sleep-stories", "victorian-workshop-and-craft-sleep-stories", "cathedral-and-minster-town-sleep-stories", "victorian-lighting-sleep-stories"],
  },
  grasmere: {
    county: "Cumbria",
    region: "Lake District",
    intro: [
      "Grasmere lies in a ring of slate fells in the heart of the Lake District, where cloud and soft rain arrive quietly over the water. A stone cottage with a banked peat fire and a single oil lamp feels doubly sheltered once dusk closes in across the valley.",
      "Our Grasmere sleep story stays beside the hearth in a dry Lake District cottage while steady rain runs down the small windowpanes. Told in one soft British voice with no music, it fades gently so the rain can carry you through the night.",
    ],
    guides: ["lake-district-sleep-stories", "fireside-and-hearth-sleep-stories", "village-sleep-stories", "victorian-lighting-sleep-stories"],
  },
  bristol: {
    county: "Bristol",
    region: "South West England",
    intro: [
      "Victorian Bristol was a great harbour city of floating docks, brick warehouses, and cobbled quaysides winding inland from the Avon Gorge. At night, when rain fell over the harbour basin, the wharves grew silent save for water dripping from the eaves and a watchman's quiet rounds.",
      "Our Bristol sleep story keeps you indoors in a dry, lamplit watch room overlooking the rainy harbour, narrated in one soft British voice with no music. There is no plot to track and no sudden noise, only steady rain after the voice fades.",
    ],
    guides: ["night-watch-sleep-stories", "lighthouse-and-harbour-sleep-stories", "southern-england-sleep-stories"],
  },
  norwich: {
    county: "Norfolk",
    region: "East Anglia",
    intro: [
      "Norwich is a city of flint churches, winding cobbled lanes like Elm Hill, and quiet workshops tucked behind timber doorways. In the nineteenth century, bookbinders and printers finished their stitching by lamplight while soft East Anglian rain washed the narrow streets outside.",
      "Our Norwich sleep story rests inside a dry Victorian bindery: folded paper, linen thread, a warm lamp, and rain tapping steadily on the window glass. One soft British voice, no music, and a gentle fade into pure rain.",
    ],
    guides: ["east-anglia-sleep-stories", "victorian-workshop-and-craft-sleep-stories", "library-and-bookshop-sleep-stories"],
  },
  oxford: {
    county: "Oxfordshire",
    region: "Southern England",
    intro: [
      "Oxford's narrow lanes around the Covered Market and college quadrangles grow wonderfully hushed after rain. Warm limestone walls, low oak bookshop counters, and shaded lamps make the city a natural home for a slow Victorian bedtime story.",
      "Our Oxford sleep story stays behind the counter of a dry, lamplit bookshop while rain gathers on the glass outside. Read in one soft British voice with no music, it gives a busy mind one small, steady room to rest in.",
    ],
    guides: ["library-and-bookshop-sleep-stories", "southern-england-sleep-stories", "three-hour-sleep-stories"],
  },
  cambridge: {
    county: "Cambridgeshire",
    region: "East Anglia",
    intro: [
      "Cambridge sits where the flat fenland sky meets quiet college courts, stone bridges, and sheltered lanes along the Cam. On a rainy Victorian evening, mist rises from the river while study lamps and small libraries glow warmly behind shuttered windows.",
      "Our Cambridge sleep story settles in a dry, quiet room as steady fenland rain falls outside the windowpane. One soft British voice narrates slowly with no music, then fades away so the rain can run on.",
    ],
    guides: ["east-anglia-sleep-stories", "library-and-bookshop-sleep-stories", "calm-bedtime-stories"],
  },
  dundee: {
    county: "Dundee",
    region: "Scotland",
    intro: [
      "Dundee looks south across the wide Firth of Tay, where Victorian harbour lights and stone lighthouses guided vessels through dark northern waters. When Scottish rain sweeps across the firth, the thick glass of a lighthouse room holds the weather safely outside.",
      "Our Dundee sleep story stays inside that dry, lamplit watch room above the water, narrated in one soft British voice with no music. The voice eases away after an hour, leaving steady rain on the glass.",
    ],
    guides: ["lighthouse-and-harbour-sleep-stories", "scottish-and-northern-sleep-stories", "rain-sounds-for-sleep"],
  },
  "berwick-upon-tweed": {
    county: "Northumberland",
    region: "North East England",
    intro: [
      "Berwick-upon-Tweed stands at the mouth of the Tweed on the border with Scotland, ringed by Elizabethan ramparts and crossed by the tall stone arches of the Royal Border Bridge. In winter, coastal rain and dusk arrive early over the harbour walls.",
      "Our Berwick-upon-Tweed sleep story keeps the winter weather outside the window while a warm lamp lights a quiet Victorian room indoors. One soft British voice, steady rain, and no music let the evening unwind without effort.",
    ],
    guides: ["scottish-and-northern-sleep-stories", "christmas-sleep-stories", "lighthouse-and-harbour-sleep-stories"],
  },
  exeter: {
    county: "Devon",
    region: "South West England",
    intro: [
      "Exeter centres on its red-sandstone cathedral close, where quiet bookshops and print rooms once sat just steps from the green. When soft Devon rain moves up from the Exe estuary, the close empties and a single warm window lamp lights the wet cobbles outside.",
      "Our Exeter sleep stories—and our nine-hour rain-only Exeter window night—stay indoors behind the glass while steady rain washes the panes. Spoken nights use one soft British voice and no music; the rain-only night offers pure rain until morning.",
    ],
    guides: ["library-and-bookshop-sleep-stories", "southern-england-sleep-stories", "cathedral-and-minster-town-sleep-stories"],
  },
  devizes: {
    county: "Wiltshire",
    region: "South West England",
    intro: [
      "Devizes sits on the Wiltshire downs above the remarkable Caen Hill flight of locks on the Kennet and Avon Canal. In Victorian evenings, once the last narrowboat had tied up for the night, the lock-keeper's stone cottage at the top of the flight grew calm and sheltered beneath steady canal rain.",
      "Our Devizes sleep story settles inside that dry, lamplit lock cottage while rain dimples the canal water outside the windowpane. One soft British voice, steady rain sounds, and no music carry the evening gently toward sleep.",
    ],
    guides: ["southern-england-sleep-stories", "village-sleep-stories", "rain-sounds-for-sleep"],
  },
  carlisle: {
    county: "Cumbria",
    region: "North West England",
    intro: [
      "Carlisle stands where the River Eden runs toward the Solway Firth, an old border city whose red sandstone Citadel Station has welcomed trains from the south since the Victorian years. The Settle and Carlisle line comes down the Eden Valley to reach it, crossing high moorland and long stone viaducts on the way.",
      "Our Carlisle sleep story rides the last north-bound train of a November night in 1891. A retired railway surveyor sits in a dry, lamplit sleeping compartment while steady rain falls on the carriage glass outside, from Settle and Ribblehead down to the long quiet halt under the glass roof of Citadel Station. One soft British voice, steady rain, and no music.",
    ],
    guides: ["night-train-sleep-stories", "scottish-and-northern-sleep-stories", "rain-sounds-for-sleep"],
  },
  keswick: {
    county: "Cumbria",
    region: "Lake District",
    intro: [
      "Keswick lies beside Derwentwater beneath the dark slope of Skiddaw, famous in Victorian times for its quiet pencil works powered by the River Greta. When Lake District rain settles in for the evening, the workshops close early and a single lamp warms the foreman's desk.",
      "Our Keswick sleep story stays inside a dry, wooden-benched room at the pencil works while steady rain runs down the workshop glass outside. Told in one soft British voice with no music, it asks nothing of you except to lie still.",
    ],
    guides: ["lake-district-sleep-stories", "victorian-workshop-and-craft-sleep-stories", "rain-sounds-for-sleep"],
  },
  stamford: {
    county: "Lincolnshire",
    region: "East Midlands",
    intro: [
      "Stamford is a quiet limestone town of tall church spires, narrow stone passages, and Georgian and Victorian schoolrooms along the River Welland. After dusk, rain darkens the golden stone outside while a banked grate and a shaded lamp keep the indoors dry and still.",
      "Our Stamford sleep story lingers in a quiet Victorian schoolhouse after the pupils have gone home: neat slates, a warm stove, and steady rain against the tall windows. One soft British voice and no music carry you gently into sleep.",
    ],
    guides: ["midlands-and-lincolnshire-sleep-stories", "village-sleep-stories", "calm-bedtime-stories"],
    passage: {
      heading: "Read the opening of the Stamford sleep story",
      paragraphs: [
        "In a limestone schoolhouse north of the Welland in Stamford, the stove is still warm, and the rain is falling on the Collyweston slates, and the long room is empty, the last lesson having ended that afternoon.",
        "The rest of the opening is on [the Stamford schoolhouse night](/nights/stamford-schoolhouse/#story-opening).",
      ],
    },
    faq: [
      ["Is there a Stamford sleep story?", "Yes. A Rainy Night in the Stamford Schoolhouse is set in an empty limestone schoolhouse on the first evening of the Christmas holiday, with the stove still warm. It runs for 1 hour 30 minutes, in one soft British voice, with rain on the slates and no music."],
      ["When does the voice fade in the Stamford night?", "The voice fades after about 44 minutes, and the rain carries on alone until the end of the recording."],
    ],
  },
  wimborne: {
    county: "Dorset",
    region: "Southern England",
    intro: [
      "Wimborne Minster is a calm Dorset market town gathered around its twin-towered minster church, home to one of England's oldest chained libraries. When rain settles onto the lead roofs overhead, the small upper reading room feels hushed, dry, and far removed from the busy world.",
      "Our Wimborne sleep story stays inside that lamplit chained library as rain taps steadily on the leads and window glass. Read in one soft British voice with no music, it is one of the calmest rooms in the series.",
    ],
    guides: ["library-and-bookshop-sleep-stories", "cathedral-and-minster-town-sleep-stories", "calm-bedtime-stories", "victorian-lighting-sleep-stories"],
  },
  ripon: {
    county: "North Yorkshire",
    region: "Yorkshire",
    intro: [
      "Ripon is a small Yorkshire cathedral city built around a wide cobbled Market Place where coaching inns once welcomed travellers off the northern roads. At nine o'clock, after the last coach has gone and rain shines across the square, the inn parlour turns wonderfully quiet.",
      "Our Ripon sleep story rests inside a dry coaching inn looking out on the rainy Market Place, with one warm lamp, one soft British voice, and no music. When the voice fades, the rain continues softly on the glass.",
    ],
    guides: ["coaching-inn-and-tavern-sleep-stories", "yorkshire-sleep-stories", "cathedral-and-minster-town-sleep-stories"],
  },
  hawes: {
    county: "North Yorkshire",
    region: "Yorkshire Dales",
    intro: [
      "Hawes sits high in Wensleydale in the Yorkshire Dales, a stone market town surrounded by dry-stone walls, pastures, and wide northern skies. On a wet Victorian evening, a lamplit dairy with clean flagstones and wooden shelves feels warm, dry, and deeply peaceful.",
      "Our Hawes sleep story stays inside that quiet Wensleydale dairy as steady Dales rain falls against the windowpanes outside. One soft British voice narrates without hurry or music, then fades to leave the rain alone.",
    ],
    guides: ["yorkshire-sleep-stories", "village-sleep-stories", "rain-sounds-for-sleep", "victorian-food-and-drink-sleep-stories"],
  },
};

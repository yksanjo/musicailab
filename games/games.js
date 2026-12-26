// The shop. Change prices and games here; index.html reads this.
const SHOP = {
  onSale: false,             // true once the paid itch.io page is up; until then the buttons say "coming soon"
  price: "$10",
  user: "yksanjo1",          // itch.io name
  page: "just-one-more",     // the one paid itch.io page, holding all five games
};
const PAID = [
  ["lucky-9-deli", "Lucky 9 Deli", "Overnight at a Brooklyn deli. Something comes in wearing a regular.", "Windows and Mac"],
  ["hold-hallow-street", "Hold Hallow Street", "Hold one block against the dead, and get the neighbours out.", "Windows and Mac"],
  ["nettlewick", "Nettlewick", "Inherit a zoo and learn to read the animals.", "Mac"],
  ["long-final", "Long Final", "Fly a small plane around a chain of islands.", "Mac"],
];
// Free browser games on itch.io, the ones closest to Just One More first.
const FREE = {
  "Scary": ["please-stay", "the-yellow-hours", "last-shift-at-saint-vesper", "until-empty"],
  "Fast": ["frostline", "one-breath", "eye-to-eye", "skyhook", "tailchase", "crumb-circuit", "allen-street-range", "four-little-worlds", "blender-bevy-playground"],
  "Calm": ["night-train-to-tokushima", "east-village-roof", "side-b", "lantern-river"],
  "Run a shop": ["the-pastrami-cutter", "rolling-boil", "clinton-street-records", "homegame-hat-shop", "deadstock-hunter"],
  "Music business": ["label-tycoon", "deal-closer", "sync-sprint", "royalty-router", "tokyo-license-scout", "rift-radio"],
};
const ABOUT = {
  "until-empty": [
    "Until Empty",
    "A first-person horror RPG across a night in New York or Tokyo."
  ],
  "eye-to-eye": [
    "Eye to Eye",
    "A boxing match through your own eyes."
  ],
  "one-breath": [
    "One Breath",
    "Two duels, sword and boxing. Land the combination and time slows down."
  ],
  "please-stay": [
    "Please Stay",
    "A horror card game. Game night, and they do not want you to leave."
  ],
  "the-yellow-hours": [
    "The Yellow Hours",
    "A first-person chase through endless yellow rooms."
  ],
  "last-shift-at-saint-vesper": [
    "Last Shift at Saint Vesper",
    "A horror shooter: seven floors of a hospital that closed in 1986."
  ],
  "allen-street-range": [
    "Allen Street Range",
    "Pick a compound or a wood bow and shoot three quick ends."
  ],
  "rolling-boil": [
    "Rolling Boil",
    "All you can eat hot pot, and they will. Run the floor through the rush."
  ],
  "crumb-circuit": [
    "Crumb Circuit",
    "A very small drone racing round a very big apartment."
  ],
  "four-little-worlds": [
    "Four Little Worlds",
    "Four tiny 3D games that change with what you type."
  ],
  "side-b": [
    "Side B",
    "A record shop on a rainy New York night. Pull a record, the weather follows."
  ],
  "lantern-river": [
    "Lantern River",
    "A slow night boat ride. Gather floating lanterns and send your own up."
  ],
  "skyhook": [
    "Skyhook",
    "Swing across a sunset city on one grapple cable and catch the delivery rings."
  ],
  "royalty-router": [
    "Royalty Router",
    "Split every payout the way the contract says."
  ],
  "sync-sprint": [
    "Sync Sprint",
    "Match the track to the brief before the clock runs out."
  ],
  "tokyo-license-scout": [
    "Tokyo License Scout",
    "Sign small Tokyo IP owners before your rival does."
  ],
  "label-tycoon": [
    "Label Tycoon",
    "Keep a small record label alive for 16 weeks."
  ],
  "deal-closer": [
    "Deal Closer",
    "Read the room, then pick the hook, the ask and the person."
  ],
  "rift-radio": [
    "Rift Radio",
    "Five small music games. Tap to tune in."
  ],
  "deadstock-hunter": [
    "Deadstock Hunter",
    "Grab the grails, dodge the fakes. 60 seconds."
  ],
  "tailchase": [
    "Tailchase",
    "A 90-second dogfight over the sea."
  ],
  "blender-bevy-playground": [
    "Blender + Bevy Playground",
    "Four small games with levels made in Blender."
  ],
  "the-pastrami-cutter": [
    "The Pastrami Cutter",
    "You have the knife. Everyone else has an opinion."
  ],
  "homegame-hat-shop": [
    "Homegame Hat Shop",
    "You make the caps. People tell you what for."
  ],
  "clinton-street-records": [
    "Clinton Street Records",
    "Run a tiny record shop on the Lower East Side."
  ],
  "east-village-roof": [
    "East Village Roof",
    "One New York sunset, three records and a camera."
  ],
  "night-train-to-tokushima": [
    "Night Train to Tokushima",
    "A window seat from Tokyo to Tokushima, in eight minutes."
  ],
  "frostline": [
    "Frostline",
    "A first-person fight through a snowbound ice station."
  ]
};

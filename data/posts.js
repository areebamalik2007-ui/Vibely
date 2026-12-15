// Backup content used when Pixabay is unavailable (no key, rate-limited or down).
// Images only (no video), matched to each title by keyword. If an image fails, the UI shows a topic emoji card.
const now = Date.now();
const RAW = [
 {
  "id": "fb001",
  "topic": "tech",
  "tags": [
   "tech"
  ],
  "title": "Desk setup tour at night",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/desk,computer/all?lock=1",
  "duration": 11,
  "likes": 100,
  "views": 2400,
  "author": "citylens",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 781
 },
 {
  "id": "fb002",
  "topic": "tech",
  "tags": [
   "tech"
  ],
  "title": "Coding with lo-fi rain",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/laptop,code/all?lock=2",
  "duration": 40,
  "likes": 113,
  "views": 3729,
  "author": "zara.creates",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 714
 },
 {
  "id": "fb003",
  "topic": "tech",
  "tags": [
   "tech"
  ],
  "title": "Robot arm in action",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/robot/all?lock=3",
  "duration": 13,
  "likes": 129,
  "views": 7095,
  "author": "beatlab",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 494
 },
 {
  "id": "fb004",
  "topic": "tech",
  "tags": [
   "tech"
  ],
  "title": "Circuit board macro shots",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/circuit,board/all?lock=4",
  "duration": 22,
  "likes": 300,
  "views": 18000,
  "author": "artbyayesha",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 516
 },
 {
  "id": "fb005",
  "topic": "tech",
  "tags": [
   "tech"
  ],
  "title": "Smart home in 60 seconds",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/smarthome,technology/all?lock=5",
  "duration": 22,
  "likes": 188,
  "views": 4136,
  "author": "citylens",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 1100
 },
 {
  "id": "fb006",
  "topic": "sports",
  "tags": [
   "sports"
  ],
  "title": "Last-minute winning goal",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/football,goal/all?lock=6",
  "duration": 15,
  "likes": 93,
  "views": 5208,
  "author": "foodie.pk",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 1490
 },
 {
  "id": "fb007",
  "topic": "sports",
  "tags": [
   "sports"
  ],
  "title": "Morning cricket nets",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/cricket/all?lock=7",
  "duration": 20,
  "likes": 25,
  "views": 1075,
  "author": "ahmed.films",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 524
 },
 {
  "id": "fb008",
  "topic": "sports",
  "tags": [
   "sports"
  ],
  "title": "Skatepark tricks",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/skateboard/all?lock=8",
  "duration": 39,
  "likes": 204,
  "views": 12852,
  "author": "citylens",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 3512
 },
 {
  "id": "fb009",
  "topic": "sports",
  "tags": [
   "sports"
  ],
  "title": "Basketball street game",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/basketball/all?lock=9",
  "duration": 37,
  "likes": 395,
  "views": 16985,
  "author": "foodie.pk",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 2045
 },
 {
  "id": "fb010",
  "topic": "sports",
  "tags": [
   "sports"
  ],
  "title": "Surfing the big waves",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/surfing,wave/all?lock=10",
  "duration": 23,
  "likes": 939,
  "views": 23475,
  "author": "artbyayesha",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 2469
 },
 {
  "id": "fb011",
  "topic": "food",
  "tags": [
   "food"
  ],
  "title": "Sizzling street noodles",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/noodles/all?lock=11",
  "duration": 36,
  "likes": 217,
  "views": 8246,
  "author": "artbyayesha",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 609
 },
 {
  "id": "fb012",
  "topic": "food",
  "tags": [
   "food"
  ],
  "title": "Fresh bread out of the oven",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/bread,bakery/all?lock=12",
  "duration": 29,
  "likes": 43,
  "views": 1247,
  "author": "fitwithfaraz",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 3464
 },
 {
  "id": "fb013",
  "topic": "food",
  "tags": [
   "food"
  ],
  "title": "Chai pour in slow motion",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/tea,cup/all?lock=13",
  "duration": 28,
  "likes": 477,
  "views": 19557,
  "author": "north_trails",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 4078
 },
 {
  "id": "fb014",
  "topic": "food",
  "tags": [
   "food"
  ],
  "title": "Spicy biryani layers",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/biryani/all?lock=14",
  "duration": 13,
  "likes": 195,
  "views": 15600,
  "author": "foodie.pk",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 3893
 },
 {
  "id": "fb015",
  "topic": "food",
  "tags": [
   "food"
  ],
  "title": "Fruit platter in 30 seconds",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/fruit,platter/all?lock=15",
  "duration": 27,
  "likes": 220,
  "views": 13420,
  "author": "artbyayesha",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 3660
 },
 {
  "id": "fb016",
  "topic": "travel",
  "tags": [
   "travel"
  ],
  "title": "Sunrise over the mountains",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/mountain,sunrise/all?lock=16",
  "duration": 30,
  "likes": 76,
  "views": 1596,
  "author": "fitwithfaraz",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 2921
 },
 {
  "id": "fb017",
  "topic": "travel",
  "tags": [
   "travel"
  ],
  "title": "Old city streets walk",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/oldtown,street/all?lock=17",
  "duration": 11,
  "likes": 73,
  "views": 2409,
  "author": "foodie.pk",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 1069
 },
 {
  "id": "fb018",
  "topic": "travel",
  "tags": [
   "travel"
  ],
  "title": "Train window views",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/train,window/all?lock=18",
  "duration": 39,
  "likes": 313,
  "views": 7825,
  "author": "hira.m",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 3689
 },
 {
  "id": "fb019",
  "topic": "travel",
  "tags": [
   "travel"
  ],
  "title": "Desert road trip",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/desert,road/all?lock=19",
  "duration": 16,
  "likes": 114,
  "views": 8208,
  "author": "beatlab",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 2290
 },
 {
  "id": "fb020",
  "topic": "travel",
  "tags": [
   "travel"
  ],
  "title": "Island boat ride",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/island,boat/all?lock=20",
  "duration": 22,
  "likes": 258,
  "views": 7482,
  "author": "ahmed.films",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 1453
 },
 {
  "id": "fb021",
  "topic": "music",
  "tags": [
   "music"
  ],
  "title": "Live guitar on the rooftop",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/guitar/all?lock=21",
  "duration": 8,
  "likes": 21,
  "views": 1071,
  "author": "artbyayesha",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 1503
 },
 {
  "id": "fb022",
  "topic": "music",
  "tags": [
   "music"
  ],
  "title": "Concert crowd lights",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/concert,crowd/all?lock=22",
  "duration": 28,
  "likes": 116,
  "views": 9280,
  "author": "hira.m",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 4232
 },
 {
  "id": "fb023",
  "topic": "music",
  "tags": [
   "music"
  ],
  "title": "Piano at midnight",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/piano/all?lock=23",
  "duration": 33,
  "likes": 341,
  "views": 15345,
  "author": "beatlab",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 3238
 },
 {
  "id": "fb024",
  "topic": "music",
  "tags": [
   "music"
  ],
  "title": "DJ set warm-up",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/dj,turntable/all?lock=24",
  "duration": 11,
  "likes": 19,
  "views": 608,
  "author": "ahmed.films",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 1720
 },
 {
  "id": "fb025",
  "topic": "music",
  "tags": [
   "music"
  ],
  "title": "Drum solo close-up",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/drums/all?lock=25",
  "duration": 11,
  "likes": 130,
  "views": 3380,
  "author": "zara.creates",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 1249
 },
 {
  "id": "fb026",
  "topic": "nature",
  "tags": [
   "nature"
  ],
  "title": "Waterfall in the forest",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/waterfall/all?lock=26",
  "duration": 9,
  "likes": 574,
  "views": 13776,
  "author": "usman.shoots",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 3092
 },
 {
  "id": "fb027",
  "topic": "nature",
  "tags": [
   "nature"
  ],
  "title": "Clouds over the valley",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/valley,clouds/all?lock=27",
  "duration": 30,
  "likes": 61,
  "views": 3538,
  "author": "north_trails",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 3894
 },
 {
  "id": "fb028",
  "topic": "nature",
  "tags": [
   "nature"
  ],
  "title": "Rain on leaves",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/rain,leaves/all?lock=28",
  "duration": 14,
  "likes": 143,
  "views": 9581,
  "author": "north_trails",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 2178
 },
 {
  "id": "fb029",
  "topic": "nature",
  "tags": [
   "nature"
  ],
  "title": "Golden hour fields",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/field,sunset/all?lock=29",
  "duration": 9,
  "likes": 130,
  "views": 4290,
  "author": "citylens",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 2973
 },
 {
  "id": "fb030",
  "topic": "nature",
  "tags": [
   "nature"
  ],
  "title": "Waves on black sand",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/beach,waves/all?lock=30",
  "duration": 9,
  "likes": 34,
  "views": 2312,
  "author": "citylens",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 2451
 },
 {
  "id": "fb031",
  "topic": "animals",
  "tags": [
   "animals"
  ],
  "title": "Puppy's first snow",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/puppy,snow/all?lock=31",
  "duration": 31,
  "likes": 244,
  "views": 19032,
  "author": "hira.m",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 2923
 },
 {
  "id": "fb032",
  "topic": "animals",
  "tags": [
   "animals"
  ],
  "title": "Cat vs laser pointer",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/cat/all?lock=32",
  "duration": 40,
  "likes": 444,
  "views": 18204,
  "author": "usman.shoots",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 1608
 },
 {
  "id": "fb033",
  "topic": "animals",
  "tags": [
   "animals"
  ],
  "title": "Birds at the lake",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/birds,lake/all?lock=33",
  "duration": 39,
  "likes": 266,
  "views": 11172,
  "author": "zara.creates",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 238
 },
 {
  "id": "fb034",
  "topic": "animals",
  "tags": [
   "animals"
  ],
  "title": "Horses running free",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/horses/all?lock=34",
  "duration": 20,
  "likes": 418,
  "views": 26752,
  "author": "artbyayesha",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 2830
 },
 {
  "id": "fb035",
  "topic": "animals",
  "tags": [
   "animals"
  ],
  "title": "Sleepy panda",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/panda/all?lock=35",
  "duration": 30,
  "likes": 30,
  "views": 1290,
  "author": "ahmed.films",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 1816
 },
 {
  "id": "fb036",
  "topic": "fitness",
  "tags": [
   "fitness"
  ],
  "title": "10-minute home workout",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/workout,home/all?lock=36",
  "duration": 29,
  "likes": 35,
  "views": 1155,
  "author": "fitwithfaraz",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 25
 },
 {
  "id": "fb037",
  "topic": "fitness",
  "tags": [
   "fitness"
  ],
  "title": "Morning run in the park",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/running,park/all?lock=37",
  "duration": 13,
  "likes": 132,
  "views": 9636,
  "author": "ahmed.films",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 3192
 },
 {
  "id": "fb038",
  "topic": "fitness",
  "tags": [
   "fitness"
  ],
  "title": "Yoga flow at sunset",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/yoga/all?lock=38",
  "duration": 38,
  "likes": 1251,
  "views": 95076,
  "author": "hira.m",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 3564
 },
 {
  "id": "fb039",
  "topic": "fitness",
  "tags": [
   "fitness"
  ],
  "title": "Push-up challenge",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/pushup,fitness/all?lock=39",
  "duration": 33,
  "likes": 336,
  "views": 16464,
  "author": "beatlab",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 705
 },
 {
  "id": "fb040",
  "topic": "fitness",
  "tags": [
   "fitness"
  ],
  "title": "Stretching for desk workers",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/stretching/all?lock=40",
  "duration": 16,
  "likes": 247,
  "views": 5187,
  "author": "hira.m",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 3822
 },
 {
  "id": "fb041",
  "topic": "city",
  "tags": [
   "city"
  ],
  "title": "Neon streets at night",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/neon,street/all?lock=41",
  "duration": 38,
  "likes": 292,
  "views": 18104,
  "author": "north_trails",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 1287
 },
 {
  "id": "fb042",
  "topic": "city",
  "tags": [
   "city"
  ],
  "title": "Rush hour timelapse",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/traffic,city/all?lock=42",
  "duration": 8,
  "likes": 164,
  "views": 11644,
  "author": "ahmed.films",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 1150
 },
 {
  "id": "fb043",
  "topic": "city",
  "tags": [
   "city"
  ],
  "title": "Rooftop city lights",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/skyline,night/all?lock=43",
  "duration": 21,
  "likes": 56,
  "views": 1176,
  "author": "foodie.pk",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 1753
 },
 {
  "id": "fb044",
  "topic": "city",
  "tags": [
   "city"
  ],
  "title": "Rainy city reflections",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/rain,city/all?lock=44",
  "duration": 28,
  "likes": 88,
  "views": 3168,
  "author": "citylens",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 3442
 },
 {
  "id": "fb045",
  "topic": "city",
  "tags": [
   "city"
  ],
  "title": "Night market walk",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/nightmarket/all?lock=45",
  "duration": 34,
  "likes": 778,
  "views": 56016,
  "author": "citylens",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 1081
 },
 {
  "id": "fb046",
  "topic": "art",
  "tags": [
   "art"
  ],
  "title": "Watercolour sunset",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/watercolor,painting/all?lock=46",
  "duration": 9,
  "likes": 168,
  "views": 12600,
  "author": "fitwithfaraz",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 1510
 },
 {
  "id": "fb047",
  "topic": "art",
  "tags": [
   "art"
  ],
  "title": "Street mural in progress",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/mural,graffiti/all?lock=47",
  "duration": 17,
  "likes": 370,
  "views": 11470,
  "author": "hira.m",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 3888
 },
 {
  "id": "fb048",
  "topic": "art",
  "tags": [
   "art"
  ],
  "title": "Clay pottery wheel",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/pottery/all?lock=48",
  "duration": 11,
  "likes": 191,
  "views": 7640,
  "author": "citylens",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 3962
 },
 {
  "id": "fb049",
  "topic": "art",
  "tags": [
   "art"
  ],
  "title": "Calligraphy close-up",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/calligraphy/all?lock=49",
  "duration": 11,
  "likes": 270,
  "views": 9450,
  "author": "usman.shoots",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 2278
 },
 {
  "id": "fb050",
  "topic": "art",
  "tags": [
   "art"
  ],
  "title": "Speed painting a portrait",
  "videoUrl": null,
  "thumb": "https://loremflickr.com/720/1280/portrait,painting/all?lock=50",
  "duration": 12,
  "likes": 135,
  "views": 6480,
  "author": "north_trails",
  "authorImage": "",
  "pageUrl": "",
  "ageMinutes": 4151
 }
];
export default RAW.map(({ ageMinutes, ...p }) => ({ ...p, createdAt: now - ageMinutes * 60000 }));

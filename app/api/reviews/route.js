import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/* =====================================================================
   SETTINGS (Cost Optimized, Fast & Hard-Locked Model)
   Permanent Length Rule: 3 to 6 Lines Maximum (Strictly 20 to 50 Words)
   Thinking-Safe Config: thinkingLevel:'minimal' + MAX_OUTPUT_TOKENS:600
   ===================================================================== */
const MODEL = 'gemini-3.5-flash-lite'; // Hard-locked: sabse fast aur sasta model
const MAX_ROUNDS = 3;                   // Rounds 1-2 strict, Round 3 relaxed fallback
const CALL_TIMEOUT_MS = 12000;          // 12 second timeout
const MAX_OUTPUT_TOKENS = 600;          // Safe headroom for Gemini 3.5 thinking + 20-50 word review
const HISTORY_SIZE = 120;               // Server memory: pichhle 120 reviews track honge
const RECENT_WINDOW = 25;               // Lagatar 25 reviews me pattern repeat nahi hoga

/* =====================================================================
   BUSINESS PACK  (Client: Shalimar Palace — Civil Lines, Raebareli, UP)
   Verified Address: In front of Raebareli Club, Civil Lines,
                     Raebareli, Uttar Pradesh 229001
   Place ID: ChIJb3eFAM2mmzkRVah7DL201sY | Rating: 4.0★ (1.1K+ Reviews)
   Phones: +91 93073 66655, +91 63874 69221, +91 88400 15595
   Website: http://shalimarpalace.in/ | Operating Since: ~2005
   Timings: Front Desk & Reception Open 24 Hours (24/7)
   Nearby: Right across Raebareli Club, ~3.2 km from Raebareli Railway Station
   Simple, Real-Guest Offerings Covered:
   1. Clean AC Rooms (Deluxe & Premium AC rooms, double bed, TV, housekeeping)
   2. Family Stay (Comfortable, safe stay for families visiting Raebareli)
   3. Business Stay (Easy stay for work travellers in Civil Lines with Wi-Fi)
   4. Tasty Food (Fresh North Indian Veg & Non-Veg kitchen)
   5. Room Service (Quick in-room food, tea & laundry convenience)
   6. Banquet Hall (Spacious hall for big gatherings & functions)
   7. Wedding & Events (Marriage, reception, engagement & birthday parties)
   8. Meeting & Conference (Dedicated meeting / conference room setup)
   9. Free Parking (Safe on-site parking with CCTV)
   10. 24x7 Reception (24-hour front desk & smooth check-in)
   11. Helpful Staff (Polite, friendly & supportive hotel staff)
   12. Budget Friendly (Good value-for-money stay & events in Civil Lines)
   13. Civil Lines Location (Central spot right in front of Raebareli Club)
   ===================================================================== */
const SHOP_WORD = 'hotel, restaurant and banquet venue';

const VENUE_ONLY_ABOUT =
  'Well-known hotel and banquet venue operating since around 2005 right in front of Raebareli Club in Civil Lines, Raebareli, Uttar Pradesh 229001 (about 3.2 km from Rae Bareli Junction Railway Station, 24-hour reception, free parking and helpful staff).';

const FULL_ABOUT =
  'Well-known budget-to-mid-range hotel and event venue operating since around 2005 right in front of Raebareli Club in Civil Lines, Raebareli, Uttar Pradesh 229001 (~3.2 km from Rae Bareli Junction Railway Station), offering clean Deluxe & Premium AC rooms, Wi-Fi, 24-hour front desk, room service, laundry, free on-site CCTV parking, tasty North Indian veg & non-veg food, a large banquet hall for weddings & events, and a conference room for meetings.';

const PRODUCT_WORD =
  'clean AC rooms, a comfortable family or business stay, tasty North Indian food, quick room service, wedding & banquet hall functions, conference meetings, free parking or 24-hour reception support';

// Dedicated Simple Local SEO Keywords covering Civil Lines, Raebareli Club & Raebareli
const SEO_KEYWORDS = [
  'best hotel in Civil Lines Raebareli',
  'Shalimar Palace Raebareli',
  'hotel near Raebareli Club Civil Lines',
  'budget friendly hotel in Raebareli',
  'best banquet hall in Civil Lines Raebareli',
  'family hotel near Raebareli Railway Station',
  'AC rooms in Civil Lines Raebareli',
  'wedding and banquet venue in Raebareli',
  'conference and meeting hall in Raebareli',
  'hotel with free parking in Civil Lines Raebareli',
  'comfortable business stay in Raebareli',
  'good food and hotel in Raebareli UP',
  '24 hour hotel in Civil Lines Raebareli',
  'trusted hotel in Raebareli since 2005',
];

const KEYWORD_PLACEMENTS = [
  'in the first half of the review (never as the very first words)',
  'somewhere naturally in the middle of the review',
  'near the end of the review',
  'wherever it blends most naturally into a sentence',
];

/* =====================================================================
   TOPICS (Used when "All" is selected — rotates across all 13 simple topics)
   ===================================================================== */
const TOPICS = {
  clean_ac_rooms: {
    id: 'clean_ac_rooms',
    text: 'clean Deluxe and Premium AC rooms with comfortable beds, neat bedding, working AC and tidy washrooms',
    must: /room|rooms|ac|bed|clean|neat|deluxe|premium|comfortable|stay/i,
  },
  family_stay: {
    id: 'family_stay',
    text: 'comfortable and peaceful family stay with safe surroundings and caring hotel service in Raebareli',
    must: /family|safe|comfortable|peaceful|kids|parents|stay|home/i,
  },
  business_stay: {
    id: 'business_stay',
    text: 'convenient business and work stay in central Civil Lines with Wi-Fi, smooth check-in and easy city access',
    must: /business|work|office|trip|wi-fi|wifi|travel|traveller|stay/i,
  },
  tasty_food: {
    id: 'tasty_food',
    text: 'fresh, tasty North Indian vegetarian and non-vegetarian food served hot with clean home-like flavour',
    must: /food|taste|tasty|meal|dinner|lunch|breakfast|veg|non-veg|kitchen|dish|dishes/i,
  },
  room_service: {
    id: 'room_service',
    text: 'quick, polite room service for hot tea, meals and everyday room needs without long waiting',
    must: /room service|service|tea|chai|order|housekeeping|laundry|quick|prompt/i,
  },
  banquet_hall: {
    id: 'banquet_hall',
    text: 'spacious banquet hall well-suited for large family gatherings, receptions and parties with neat seating and lighting',
    must: /banquet|hall|gathering|spacious|seating|lighting|decor|function|party/i,
  },
  wedding_events: {
    id: 'wedding_events',
    text: 'smooth wedding, engagement, birthday and family event arrangements with tasty catering and cooperative staff',
    must: /wedding|marriage|shaadi|engagement|birthday|event|function|celebration|party/i,
  },
  meeting_conference: {
    id: 'meeting_conference',
    text: 'neat conference and meeting room setup ideal for office meetings, small seminars and corporate get-togethers',
    must: /meeting|conference|corporate|office|seminar|event|hall|setup/i,
  },
  free_parking: {
    id: 'free_parking',
    text: 'easy and safe free on-site parking with CCTV right inside the hotel premises in Civil Lines',
    must: /parking|car|vehicle|bike|safe|cctv|space|free parking/i,
  },
  reception_24x7: {
    id: 'reception_24x7',
    text: '24-hour front desk and smooth check-in even for late-night or early-morning train arrivals in Raebareli',
    must: /24|24x7|reception|front desk|check-in|checkin|night|morning|train|arrival/i,
  },
  helpful_staff: {
    id: 'helpful_staff',
    text: 'polite, friendly and helpful staff who listen nicely and take good care of every guest',
    must: /staff|team|polite|friendly|helpful|behaviour|behavior|cooperative|service|care/i,
  },
  budget_friendly: {
    id: 'budget_friendly',
    text: 'good budget-friendly pricing and genuine value for money for stays and functions in Civil Lines (never mention exact rupee prices)',
    must: /budget|affordable|reasonable|value|pocket|price|pricing|worth|fair/i,
  },
  civil_lines_location: {
    id: 'civil_lines_location',
    text: 'prime central location right in front of Raebareli Club in Civil Lines, easy to reach from Raebareli Railway Station',
    must: /civil lines|raebareli club|raebareli|railway station|station|central|location|easy to reach|area/i,
  },
};

const ALL_TOPICS = Object.keys(TOPICS);

/* =====================================================================
   13 SIMPLE, NATURAL SPECIFIC CHIPS (100% SYNCED FOR page.js)
   NOTE: "All" is omitted here so "All" rotates across all 13 TOPICS!
   ===================================================================== */
const CHIPS = {
  'Clean AC Rooms': {
    id: 'chip_ac_rooms',
    text: 'clean, comfortable Deluxe and Premium AC rooms with fresh linen, working AC and neat washrooms',
    must: /room|rooms|ac|bed|clean|neat|deluxe|premium|comfortable/i,
    forbid: /banquet|wedding|shaadi|conference|seminar|meeting room/i,
    strictRule:
      'Write strictly about the Clean AC Rooms (neat beds, cooling AC, tidy washrooms, restful sleep). Do NOT mention weddings, banquet hall, or conference meetings.',
    personas: [
      'a regular traveller staying overnight in Raebareli who felt happy with the clean AC room, fresh bedsheet and peaceful sleep',
      'a guest from Uttar Pradesh staying in a Deluxe AC room at Shalimar Palace who appreciated the neat room upkeep and cooling',
    ],
    buyerLines: [
      'You stayed in a clean AC room here in Civil Lines.',
      'You booked a Deluxe / Premium AC room for an overnight stay.',
    ],
    openers: [
      'start with how fresh, clean and comfortable the AC room felt right after checking in',
      'start with getting a really restful night’s sleep in a neat Deluxe AC room',
      'start casually with how good the AC cooling and tidy washroom were during your stay',
      'start directly with your simple honest take on the room cleanliness and comfort',
      'start with appreciating clean linen and a quiet room right in the middle of Civil Lines',
    ],
    middleFlows: [
      'mention the neat bedding, proper AC cooling, tidy bathroom and clean housekeeping',
      'highlight comfortable beds and peaceful rest right across from Raebareli Club',
    ],
    seoKeywords: [
      'AC rooms in Civil Lines Raebareli',
      'Shalimar Palace Raebareli',
      'best hotel in Civil Lines Raebareli',
    ],
  },

  'Family Stay': {
    id: 'chip_family_stay',
    text: 'safe, comfortable and welcoming family stay in central Civil Lines, Raebareli',
    must: /family|safe|comfortable|peaceful|parents|kids|stay/i,
    forbid: /conference|corporate meeting|seminar/i,
    strictRule:
      'Write strictly about a Family Stay (safe atmosphere, comfortable rooms, caring staff for parents and kids). Do NOT mention corporate conferences or seminars.',
    personas: [
      'a family visiting Raebareli for a relative’s visit who stayed at Shalimar Palace and felt completely safe and comfortable',
      'parents travelling with kids who liked the peaceful rooms, good food and helpful staff here',
    ],
    buyerLines: [
      'You stayed here with your family during a trip to Raebareli.',
      'You booked rooms for a family stay near Raebareli Club.',
    ],
    openers: [
      'start with how safe, relaxed and comfortable your whole family felt staying here',
      'start with travelling to Raebareli with parents and kids and finding a genuinely peaceful hotel',
      'start casually with how smoothly the staff took care of small family requests during the stay',
      'start with how convenient the central Civil Lines area felt for a family visit',
      'start with your plain verdict on why this is a dependable family hotel in Raebareli',
    ],
    middleFlows: [
      'mention the safe family-friendly vibe, clean rooms and polite staff who looked after elders and kids warmly',
      'highlight easy access from the railway station and homely comfort throughout the stay',
    ],
    seoKeywords: [
      'family hotel near Raebareli Railway Station',
      'Shalimar Palace Raebareli',
      'best hotel in Civil Lines Raebareli',
    ],
  },

  'Business Stay': {
    id: 'chip_business_stay',
    text: 'practical, smooth business stay in central Civil Lines with Wi-Fi, quick check-in and easy city commute',
    must: /business|work|office|trip|wi-fi|wifi|stay|travel/i,
    forbid: /wedding|shaadi|baraat|birthday party|kids/i,
    strictRule:
      'Write strictly about a Business / Work Stay (central location, smooth check-in, Wi-Fi, peaceful AC room for work). Do NOT mention weddings or birthday parties.',
    personas: [
      'a working professional visiting Raebareli for office work who liked the central Civil Lines location, Wi-Fi and smooth check-in',
      'a sales or field manager who stays at Shalimar Palace on work trips because it is easy to reach and value for money',
    ],
    buyerLines: [
      'You stayed here during a work / business trip to Raebareli.',
      'You booked a short business stay in Civil Lines near Raebareli Club.',
    ],
    openers: [
      'start with how easy your Raebareli office trip became thanks to staying right in Civil Lines',
      'start with smooth check-in, steady Wi-Fi and a quiet AC room to finish work after meetings',
      'start casually with coming to Raebareli for work and finding a neat, no-fuss hotel',
      'start with how close the hotel sits to main offices and the railway station',
      'start directly with why this is a solid, budget-friendly stay for work travellers',
    ],
    middleFlows: [
      'highlight quick check-in, working Wi-Fi, prompt tea/food service and easy commute around Raebareli',
      'mention peaceful rest after long workdays and polite front-desk support',
    ],
    seoKeywords: [
      'comfortable business stay in Raebareli',
      'hotel near Raebareli Club Civil Lines',
      'Shalimar Palace Raebareli',
    ],
  },

  'Tasty Food': {
    id: 'chip_tasty_food',
    text: 'fresh, tasty North Indian vegetarian and non-vegetarian food cooked with clean, satisfying taste',
    must: /food|taste|tasty|meal|dinner|lunch|breakfast|veg|non-veg|kitchen|fresh/i,
    forbid: /conference|seminar|laundry|cctv|parking/i,
    strictRule:
      'Write strictly about Tasty Food (fresh North Indian veg and non-veg meals served hot with good flavour). Do NOT mention conferences, laundry, or parking.',
    personas: [
      'a hotel guest in Raebareli who really enjoyed the hot, freshly cooked North Indian dinner and breakfast here',
      'a food lover from Civil Lines who loved the balanced spices and clean taste of both veg and non-veg dishes',
    ],
    buyerLines: [
      'You had fresh North Indian meals at Shalimar Palace during your visit.',
      'You ordered dinner and breakfast from their kitchen.',
    ],
    openers: [
      'start with how fresh, hot and flavourful the North Indian food tasted here',
      'start with being pleasantly surprised by how homely and clean the dinner tasted',
      'start casually with enjoying hot meals right at the hotel without needing to step out',
      'start with good options in both vegetarian and non-vegetarian North Indian dishes',
      'start directly with your simple praise for the kitchen taste and clean serving',
    ],
    middleFlows: [
      'highlight the balanced spices, fresh hot rotis/curries and clean, satisfying taste',
      'mention how nice it felt to get reliable veg and non-veg meals under one roof in Civil Lines',
    ],
    seoKeywords: [
      'good food and hotel in Raebareli UP',
      'Shalimar Palace Raebareli',
      'best hotel in Civil Lines Raebareli',
    ],
  },

  'Room Service': {
    id: 'chip_room_service',
    text: 'quick, polite room service for hot tea, food and daily housekeeping needs',
    must: /room service|service|tea|chai|order|housekeeping|laundry|quick|prompt/i,
    forbid: /wedding|shaadi|banquet|conference|seminar/i,
    strictRule:
      'Write strictly about Room Service, housekeeping and laundry convenience during a hotel stay. Do NOT mention weddings, banquet halls, or conferences.',
    personas: [
      'a tired traveller in Raebareli happy with how quickly hot tea and dinner arrived right at the room door',
      'a hotel guest appreciating the polite room service, timely housekeeping and handy laundry support',
    ],
    buyerLines: [
      'You used room service and housekeeping during your stay here.',
    ],
    openers: [
      'start with how quickly hot tea and dinner reached the room after just one call',
      'start with how polite and prompt the room service boy was throughout the stay',
      'start casually with loving how effortless in-room dining and housekeeping felt',
      'start with coming back tired from work and getting hot food right in the room on time',
      'start directly with praising their attentive room service and neat housekeeping',
    ],
    middleFlows: [
      'highlight fast response times, warm food delivery to the room and helpful laundry/housekeeping support',
      'mention courteous behaviour without needing repeated follow-up calls',
    ],
    seoKeywords: [
      'best hotel in Civil Lines Raebareli',
      'Shalimar Palace Raebareli',
      'trusted hotel in Raebareli since 2005',
    ],
  },

  'Banquet Hall': {
    id: 'chip_banquet_hall',
    text: 'spacious banquet hall with neat lighting, comfortable seating and smooth arrangements for big functions',
    must: /banquet|hall|spacious|gathering|seating|lighting|decor|function/i,
    forbid: /laundry|wi-fi|wifi|railway station/i,
    strictRule:
      'Write strictly about the Banquet Hall (spacious hall, neat decor, seating, lighting and event hosting). Do NOT mention laundry or Wi-Fi.',
    personas: [
      'a local host in Raebareli who booked the banquet hall at Shalimar Palace for a big family function and loved the spacious setup',
      'a guest attending a reception in Civil Lines impressed by how open, clean and well-lit the banquet hall felt',
    ],
    buyerLines: [
      'You hosted or attended a large family gathering in the banquet hall here.',
    ],
    openers: [
      'start with how spacious and well-lit the banquet hall looked for a large family gathering',
      'start with how comfortably all guests moved around and sat inside the banquet hall',
      'start casually with attending a grand function right opposite Raebareli Club and liking the hall setup',
      'start with clean decor, nice lighting and well-managed dining counters in the banquet space',
      'start directly with why this Civil Lines banquet hall works so well for big Raebareli gatherings',
    ],
    middleFlows: [
      'highlight the roomy hall layout, neat stage lighting, tasty food counters and helpful staff',
      'mention easy central access for guests coming from across Raebareli',
    ],
    seoKeywords: [
      'best banquet hall in Civil Lines Raebareli',
      'Shalimar Palace Raebareli',
      'wedding and banquet venue in Raebareli',
    ],
  },

  'Wedding & Events': {
    id: 'chip_wedding_events',
    text: 'well-managed wedding, reception, engagement, birthday and family celebration arrangements',
    must: /wedding|marriage|shaadi|reception|engagement|birthday|event|function|celebration|party/i,
    forbid: /laundry|business trip|office work|wi-fi|wifi/i,
    strictRule:
      'Write strictly about Wedding & Events (marriage, reception, engagement, birthday or family functions). Do NOT mention business trips, Wi-Fi, or laundry.',
    personas: [
      'a family host from Raebareli who organized a wedding / engagement celebration at Shalimar Palace and felt happy with the smooth arrangements',
      'a wedding guest in Civil Lines who enjoyed the warm hospitality, tasty catering and convenient rooms for outstation relatives',
    ],
    buyerLines: [
      'You hosted or attended a wedding / family celebration at Shalimar Palace.',
    ],
    openers: [
      'start with how smoothly our family wedding or reception function went from start to finish',
      'start with outstation relatives loving both the event hall and staying comfortably in the same hotel',
      'start casually with celebrating a birthday or engagement here and getting great compliments from guests',
      'start with tasty event food, neat stage arrangements and zero stress for the host family',
      'start directly with why Shalimar Palace is a reliable wedding and event spot in Civil Lines',
    ],
    middleFlows: [
      'highlight smooth coordination by the staff, good veg/non-veg catering and handy rooms for visiting guests',
      'mention the central Raebareli Club location making it easy for every invitee to reach',
    ],
    seoKeywords: [
      'wedding and banquet venue in Raebareli',
      'best banquet hall in Civil Lines Raebareli',
      'Shalimar Palace Raebareli',
    ],
  },

  'Meeting & Conference': {
    id: 'chip_meeting_conference',
    text: 'clean, well-organized conference and meeting room ideal for office meetings and corporate gatherings',
    must: /meeting|conference|corporate|office|seminar|event|hall|setup/i,
    forbid: /wedding|shaadi|baraat|birthday|kids|laundry/i,
    strictRule:
      'Write strictly about the Meeting & Conference room setup (corporate meetings, office gatherings, tea/snacks, calm setup). Do NOT mention weddings, birthdays, or laundry.',
    personas: [
      'an office organizer in Raebareli who hosted a team meeting in Shalimar Palace’s conference room and liked the tidy setup and tea service',
      'a corporate attendee from Civil Lines happy with the comfortable seating, AC cooling and timely snacks during a seminar',
    ],
    buyerLines: [
      'You organized or attended an office meeting / conference in their conference room.',
    ],
    openers: [
      'start with how tidy and well-arranged the conference room was for our office meeting',
      'start with hosting a corporate meeting in Civil Lines where seating, AC and tea service ran right on time',
      'start casually with how convenient the central location was for colleagues coming from different parts of Raebareli',
      'start with smooth arrangements for our small team conference and tasty lunch afterward',
      'start directly with why this hotel works nicely for office meetings and corporate events',
    ],
    middleFlows: [
      'highlight comfortable seating for the group, good AC, prompt tea/snacks and polite staff coordination',
      'mention free parking and easy central access right in front of Raebareli Club',
    ],
    seoKeywords: [
      'conference and meeting hall in Raebareli',
      'Shalimar Palace Raebareli',
      'hotel near Raebareli Club Civil Lines',
    ],
  },

  'Free Parking': {
    id: 'chip_free_parking',
    text: 'safe, hassle-free free on-site parking with CCTV right inside the hotel premises',
    must: /parking|car|vehicle|bike|safe|cctv|space/i,
    forbid: /laundry|conference|seminar/i,
    strictRule:
      'Write strictly about Free On-Site Parking and safe vehicle parking convenience in Civil Lines. Do NOT mention laundry or conferences.',
    personas: [
      'a guest driving into Raebareli who felt relieved to get safe free on-site parking with CCTV right in Civil Lines',
      'a local visitor attending a function at Shalimar Palace who appreciated not having to struggle for roadside car parking',
    ],
    buyerLines: [
      'You drove your car to Shalimar Palace and used their free on-site parking.',
    ],
    openers: [
      'start with what a big relief having free on-site parking right in Civil Lines felt like',
      'start with parking your car safely inside the hotel compound with CCTV peace of mind',
      'start casually with driving to Raebareli and appreciating easy, stress-free parking',
      'start with never having to hunt for roadside space when visiting for a stay or function',
      'start directly with praising the safe, spacious free parking alongside warm hotel service',
    ],
    middleFlows: [
      'mention how helpful the security and staff were with parking during busy hours',
      'highlight the comfort of staying in central Raebareli without worrying about your vehicle',
    ],
    seoKeywords: [
      'hotel with free parking in Civil Lines Raebareli',
      'Shalimar Palace Raebareli',
      'best hotel in Civil Lines Raebareli',
    ],
  },

  '24x7 Reception': {
    id: 'chip_reception_24x7',
    text: '24-hour front desk and smooth check-in anytime, even for late-night or early-morning arrivals',
    must: /24|24x7|reception|front desk|check-in|checkin|night|morning|train|anytime/i,
    forbid: /conference|seminar|wedding|shaadi/i,
    strictRule:
      'Write strictly about the 24x7 Reception / Front Desk and smooth check-in at any hour. Do NOT mention weddings or conferences.',
    personas: [
      'a train traveller arriving late at night at Raebareli Junction who got a smooth, welcoming check-in at the 24-hour front desk',
      'a guest leaving early in the morning who appreciated the responsive 24/7 reception staff',
    ],
    buyerLines: [
      'You checked in late at night or early morning with the help of their 24-hour front desk.',
    ],
    openers: [
      'start with reaching Raebareli late at night and getting a quick, polite check-in at the 24-hour reception',
      'start with how smooth and helpful the front desk staff stayed even at odd travel hours',
      'start casually with catching an early train from Raebareli Junction and having zero trouble checking out',
      'start with the comfort of knowing reception is active 24/7 whenever you need help',
      'start directly with praising the responsive round-the-clock front desk and easy check-in',
    ],
    middleFlows: [
      'mention polite reception staff, quick room handover and smooth travel desk guidance',
      'highlight how reassuring a 24-hour hotel front desk feels for outstation guests',
    ],
    seoKeywords: [
      '24 hour hotel in Civil Lines Raebareli',
      'family hotel near Raebareli Railway Station',
      'Shalimar Palace Raebareli',
    ],
  },

  'Helpful Staff': {
    id: 'chip_helpful_staff',
    text: 'polite, friendly and helpful hotel staff who make every guest feel warmly welcomed',
    must: /staff|team|polite|friendly|helpful|behaviour|behavior|cooperative|service|welcome/i,
    forbid: /laundry/i,
    strictRule:
      'Write strictly about the Helpful, Polite Staff and warm hospitality at Shalimar Palace. Keep it natural and heartfelt.',
    personas: [
      'a guest in Raebareli who noticed how genuinely polite, smiling and cooperative the entire hotel staff was',
      'a visitor who needed local directions and quick room assistance and was impressed by the helpful attitude of the team',
    ],
    buyerLines: [
      'You were impressed by the polite, helpful behaviour of the staff during your visit.',
    ],
    openers: [
      'start with how genuinely polite and helpful the staff remained from check-in till check-out',
      'start with the warm hospitality that made your short trip to Raebareli feel super comfortable',
      'start casually with how rare it is to find such cooperative, smiling hotel staff',
      'start with every small request being handled patiently without any attitude or delay',
      'start directly with praising the friendly team that makes this hotel worth revisiting',
    ],
    middleFlows: [
      'highlight polite reception behaviour, attentive service and helpful local guidance',
      'mention how respectful and welcoming the team is with both families and solo travellers',
    ],
    seoKeywords: [
      'best hotel in Civil Lines Raebareli',
      'trusted hotel in Raebareli since 2005',
      'Shalimar Palace Raebareli',
    ],
  },

  'Budget Friendly': {
    id: 'chip_budget_friendly',
    text: 'honest, pocket-friendly stay and good value for money in prime Civil Lines (never mention exact rupee prices)',
    must: /budget|affordable|reasonable|value|pocket|price|pricing|worth|fair/i,
    forbid: /conference|seminar/i,
    strictRule:
      'Write strictly about Budget-Friendly value for money (good AC rooms, central location and decent amenities at reasonable rates — NEVER write exact rupee amounts or percentages).',
    personas: [
      'a budget-conscious traveller in Raebareli happy to get a clean AC room in Civil Lines at a very fair rate',
      'a family visitor pleased with getting solid comfort, good food and free parking without overspending',
    ],
    buyerLines: [
      'You stayed here and found the rates very reasonable for Civil Lines.',
    ],
    openers: [
      'start with how hard it is to find a clean AC hotel in Civil Lines that stays light on the pocket',
      'start with getting genuine value for money right in front of Raebareli Club',
      'start casually with booking a budget-friendly stay and being nicely surprised by the comfort and service',
      'start with how fair the pricing felt considering the central location, AC rooms and free parking',
      'start directly with why this is one of the best value-for-money hotels in Raebareli',
    ],
    middleFlows: [
      'highlight clean AC rooms, polite staff and tasty food at pocket-friendly rates without hidden charges',
      'mention why it makes total sense for regular trips to Raebareli',
    ],
    seoKeywords: [
      'budget friendly hotel in Raebareli',
      'Shalimar Palace Raebareli',
      'best hotel in Civil Lines Raebareli',
    ],
  },

  'Civil Lines Location': {
    id: 'chip_location',
    text: 'prime central Civil Lines location right in front of Raebareli Club, about 3 km from Raebareli Railway Station',
    must: /civil lines|raebareli club|raebareli|railway station|station|central|location|easy to reach/i,
    forbid: /laundry/i,
    strictRule:
      'Write strictly about the Prime Central Location right in front of Raebareli Club in Civil Lines, easy access from Rae Bareli Junction Railway Station and nearby landmarks.',
    personas: [
      'an outstation visitor who loved how easy it was to reach Shalimar Palace right opposite Raebareli Club from the railway station',
      'a local Raebareli resident recommending this well-known Civil Lines landmark hotel operating since 2005',
    ],
    buyerLines: [
      'You appreciated the central Civil Lines location right in front of Raebareli Club.',
    ],
    openers: [
      'start with how easy it was to find the hotel right in front of Raebareli Club in Civil Lines',
      'start with reaching the hotel in just a short drive from Raebareli Junction Railway Station',
      'start casually with how convenient staying in central Civil Lines made getting around the city',
      'start with Shalimar Palace being a familiar, trusted landmark in Raebareli for years',
      'start directly with praising the prime central location alongside clean rooms and helpful staff',
    ],
    middleFlows: [
      'mention quick access to markets, Raebareli Club, Botanical Garden and the railway station',
      'highlight how convenient the location is for both visiting guests and local functions',
    ],
    seoKeywords: [
      'hotel near Raebareli Club Civil Lines',
      'best hotel in Civil Lines Raebareli',
      'family hotel near Raebareli Railway Station',
    ],
  },
};

const PERSONAS = [
  { id: 'raebareli_family', cls: 'upper', text: 'a family visiting Raebareli for a wedding or relative’s visit who stayed at Shalimar Palace and liked the clean AC rooms and warm staff' },
  { id: 'civil_lines_local', cls: 'mass', text: 'a local resident from Raebareli who attended a wedding or family function here, speaks plain and natural, short everyday sentences' },
  { id: 'work_traveller', cls: 'middle', text: 'an office traveller visiting Raebareli for 1–2 days who liked the Civil Lines location, Wi-Fi, tasty food and fair rate' },
  { id: 'train_guest', cls: 'middle', text: 'a traveller arriving at Raebareli Railway Station who appreciated the 24-hour reception, quick check-in and free parking' },
  { id: 'blunt', cls: 'mass', text: 'a straightforward everyday guest, few words, says only what felt genuinely good about the rooms, food and polite staff' },
];

const WRITING_STYLES = [
  'simple neat spelling and everyday natural tone',
  'casual WhatsApp-style typing, relaxed and genuine',
  'all small letters, casual everyday typing, no capital letters',
  'simple and direct everyday typing like a real Indian hotel guest',
];

const HINGLISH_LEVELS = [
  'mostly Hindi words, only common everyday English words like hotel, AC room, staff, food, parking, banquet hall, Civil Lines',
  'half Hindi, half English words naturally mixed',
  'Hindi grammar with simple everyday English words mixed in',
];

const OPENERS = [
  'start with how easy it was to reach the hotel right in front of Raebareli Club in Civil Lines',
  'start with how clean and comfortable the AC room felt after a tiring journey',
  'start with how polite and helpful the hotel staff remained throughout your visit',
  'start with how fresh and tasty the North Indian food tasted here',
  'start with attending a wedding or family function in their spacious banquet hall',
  'start with getting a smooth late-night check-in at the 24-hour reception',
  'start with the comfort of free safe parking right inside the hotel compound',
  'start with how pocket-friendly and value-for-money the stay felt in Civil Lines',
  'start casually in the middle of a thought about finding a dependable hotel in Raebareli',
  'start directly with your plain honest verdict on Shalimar Palace without sounding like an ad',
];

const ENDINGS = [
  'end with a short warm thanks to the Shalimar Palace staff',
  'end by saying you would recommend this hotel to families and travellers visiting Raebareli',
  'end by saying you will gladly stay or book here again next time',
  'just stop naturally after your last point, no extra wrap-up line',
];

/* =====================================================================
   CRISP LENGTH SYSTEM (Strictly 3 to 6 Lines · 20 to 50 Words)
   ===================================================================== */
const LENGTHS = [
  { w: 26, lines: 3, bucket: 'compact',  min: 20, max: 27, rule: 'STRICTLY THREE crisp lines (2 natural sentences, 20 to 27 words total). Keep it concise and simple.' },
  { w: 30, lines: 4, bucket: 'balanced', min: 28, max: 35, rule: 'FOUR neat lines (2 to 3 sentences, 28 to 35 words total). Balanced, simple and natural.' },
  { w: 26, lines: 5, bucket: 'balanced', min: 36, max: 43, rule: 'FIVE natural lines (3 sentences, 36 to 43 words total). Share simple, real stay or event details.' },
  { w: 18, lines: 6, bucket: 'detailed', min: 44, max: 50, rule: 'SIX crisp lines (3 to 4 sentences, 44 to 50 words total — NEVER exceed 50 words).' },
];

/* =====================================================================
   ENGINE HELPERS & SERVER MEMORY
   ===================================================================== */
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const chance = (p) => Math.random() < p;
const countWords = (t) => t.trim().split(/\s+/).filter(Boolean).length;

function pickWeighted(items) {
  const total = items.reduce((s, i) => s + i.w, 0);
  let r = Math.random() * total;
  for (const i of items) {
    if ((r -= i.w) <= 0) return i;
  }
  return items[0];
}

const SERVER_LENGTHS = [];
const SERVER_OPENERS = [];
const SERVER_KWS = [];
const HISTORY = [];
const HITS = new Map();

function chooseLength(recent) {
  const history = recent.length ? recent : SERVER_LENGTHS;
  const lastEntries = history.filter((r) => r && r.lines).slice(-3);
  const lastLines = lastEntries.map((r) => r.lines);
  const lastBucket = lastEntries.length ? lastEntries[lastEntries.length - 1].bucket : null;

  let pool = LENGTHS.filter((x) => !lastLines.includes(x.lines));
  if (lastBucket) {
    const diffBucket = pool.filter((x) => x.bucket !== lastBucket);
    if (diffBucket.length) pool = diffBucket;
  }
  return pickWeighted(pool.length ? pool : LENGTHS);
}

function choosePersona(recent) {
  const lastVoices = recent.map((r) => r.voice).filter(Boolean).slice(-8);
  const pool = PERSONAS.filter((v) => !lastVoices.includes(v.id));
  return pick(pool.length ? pool : PERSONAS);
}

function chooseTopic(recent) {
  const last = recent.map((r) => r.topic).filter(Boolean).slice(-10);
  const pool = ALL_TOPICS.filter((t) => !last.includes(t));
  return TOPICS[pick(pool.length ? pool : ALL_TOPICS)];
}

// "All" returns [] so chooseTopic() rotates across all 13 simple topics cleanly
function chosenChips(body) {
  const labels = Array.isArray(body.selectedChips) ? body.selectedChips : [];
  const valid = labels
    .filter((l) => typeof l === 'string' && l !== 'All' && Boolean(CHIPS[l]))
    .slice(0, 1);
  return valid.map((l) => ({ label: l, ...CHIPS[l] }));
}

function chooseFrom(list, key, recent, n = 8, serverBackup = []) {
  const last = recent.map((r) => r[key]).filter(Boolean).slice(-n);
  const combined = [...last, ...serverBackup.slice(-n)];
  let pool = list.filter((x) => !combined.includes(x));
  if (!pool.length && list.length > 2) {
    const lastTwo = combined.slice(-2);
    pool = list.filter((x) => !lastTwo.includes(x));
  }
  return pick(pool.length ? pool : list);
}

function chooseKeyword(recent, allowedList = SEO_KEYWORDS) {
  let used = recent.map((r) => r.seo).filter(Boolean).slice(-15);
  if (!used.length) used = SERVER_KWS.slice(-15);
  const pool = allowedList.filter((k) => !used.includes(k));
  return pick(pool.length ? pool : allowedList);
}

const BANNED_OPENINGS = [
  'Great', 'Best', 'Amazing', 'Excellent', 'Highly recommend', 'Bhai', 'Superb', 'Awesome',
  'The staff here', 'Outstanding', 'Fantastic', 'Wonderful', 'Perfect', 'Must visit', 'Trust me',
];

const AI_PHRASES =
  /seamless|hassle[- ]free|top[- ]notch|look no further|go-to|game[- ]changer|one[- ]stop|unparalleled|exceptional|impeccable|commendable|must[- ]visit|highly recommended|hands down|truly|delighted|kudos|oasis|epitome|elevate|—|–/i;

const DANGLING = new Set([
  'to', 'aur', 'ki', 'ke', 'ka', 'se', 'me', 'mein', 'par', 'pe', 'ko', 'toh',
  'and', 'but', 'the', 'a', 'an', 'of', 'in', 'on', 'for', 'with', 'at', 'that',
  'so', 'if', 'or', 'because', 'jo', 'jab', 'agar', 'lekin', 'ya', 'jaise', 'kyunki',
]);

const HINDI_WORDS = new Set([
  'hai', 'hain', 'nahi', 'nahin', 'bahut', 'bohot', 'bhot', 'mera', 'meri', 'mere', 'mujhe', 'hume',
  'aur', 'ki', 'ke', 'ka', 'ko', 'se', 'par', 'pe', 'tha', 'thi', 'kiya', 'mila', 'mil', 'gaya', 'gayi',
  'liya', 'wala', 'wale', 'jo', 'kaafi', 'accha', 'acha', 'achha', 'sach', 'yahan', 'yaha', 'kar', 'karke',
  'raha', 'rahe', 'rahi', 'laga', 'lagi', 'bilkul', 'ekdum', 'sab', 'kuch', 'koi', 'phir', 'fir', 'bhi',
  'toh', 'lekin', 'isliye', 'abhi', 'dekh', 'dekha', 'diya', 'dikhaya', 'samjhaya', 'sahi', 'khana', 'safai',
  'aap', 'aapne', 'paise', 'kam', 'jyada', 'zyada', 'badhiya', 'mast', 'yaar', 'mein', 'yeh', 'ye', 'woh',
  'wo', 'ne', 'hu', 'hun', 'tak', 'wahan', 'sabse', 'ruke', 'the', 'kafi', 'badiya', 'ekdam', 'shaadi',
]);

const KW_STOP_WORDS = new Set([
  'shalimar', 'palace', 'hotel', 'hotels', 'raebareli', 'civil', 'lines', 'club',
  'uttar', 'pradesh', 'best', 'near', 'in', 'and', 'for', 'with',
]);

const cleanTokens = (text) =>
  text.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean);
const firstWordOf = (text) => cleanTokens(text)[0] || '';
const opening2Of = (text) => cleanTokens(text).slice(0, 2).join(' ');
const opening3Of = (text) => cleanTokens(text).slice(0, 3).join(' ');

const wordSet = (t) =>
  new Set(
    t
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !KW_STOP_WORDS.has(w))
  );

function tooSimilar(text, recent, strictOpening = true) {
  const w1 = firstWordOf(text);
  const o2 = opening2Of(text);
  const o3 = opening3Of(text);

  const recentO3 = recent.map((r) => r.open).filter(Boolean);
  const recentO2 = recent.map((r) => r.open2).filter(Boolean);
  const recentW1 = recent.map((r) => r.first || r.open1).filter(Boolean).slice(-4);

  if (recentO3.includes(o3) || recentO2.includes(o2)) return true;
  if (strictOpening && recentW1.includes(w1)) return true;

  const ws = wordSet(text);
  for (const h of HISTORY.slice(-40)) {
    if (h.o3 === o3 || h.o2 === o2) return true;
    if (ws.size < 6 || h.ws.size < 6) continue;
    let inter = 0;
    for (const w of ws) if (h.ws.has(w)) inter++;
    const union = ws.size + h.ws.size - inter || 1;
    if (inter / union > 0.4) return true;
  }
  return false;
}

function remember(text) {
  HISTORY.push({
    w1: firstWordOf(text),
    o2: opening2Of(text),
    o3: opening3Of(text),
    ws: wordSet(text),
  });
  while (HISTORY.length > HISTORY_SIZE) HISTORY.shift();
}

function rateLimited(request) {
  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const arr = (HITS.get(ip) || []).filter((t) => now - t < 5 * 60 * 1000);
  arr.push(now);
  HITS.set(ip, arr);
  if (HITS.size > 2000) {
    for (const [k, v] of HITS) if (!v.some((t) => now - t < 5 * 60 * 1000)) HITS.delete(k);
  }
  return arr.length > 45;
}

/* ------------------ Cleaning & Auto-Repair Pipeline ------------------ */
function scrubRobotic(text) {
  const startedUpper = /^[A-Z]/.test(text);
  let t = text
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/\btruly\s+/gi, '')
    .replace(/\bseamless(ly)?\b/gi, (m, ly) => (ly ? 'smoothly' : 'smooth'))
    .replace(/\bhassle[- ]free\b/gi, 'easy')
    .replace(/\btop[- ]notch\b/gi, 'very good')
    .replace(/\bexceptional(ly)?\b/gi, (m, ly) => (ly ? 'very' : 'very good'))
    .replace(/\bimpeccabl(e|y)\b/gi, (m, e) => (e === 'y' ? 'very well' : 'very good'))
    .replace(/\bcommendable\b/gi, 'good')
    .replace(/\bunparalleled\b/gi, 'very good')
    .replace(/\bgo-to\b/gi, 'favourite')
    .replace(/\bgame[- ]changer\b/gi, 'big plus')
    .replace(/\bone[- ]stop\b/gi, 'complete')
    .replace(/\bmust[- ]visit\b/gi, 'worth visiting')
    .replace(/\bhighly recommended\b/gi, 'recommended')
    .replace(/\bhands down,?\s*/gi, '')
    .replace(/\bdelighted\b/gi, 'happy')
    .replace(/\bkudos( to)?\b/gi, (m, to) => (to ? 'thanks to' : 'thanks'));
  t = t.replace(/\s{2,}/g, ' ').replace(/\s+([.,])/g, '$1').trim();
  if (startedUpper && /^[a-z]/.test(t)) t = t[0].toUpperCase() + t.slice(1);
  return t;
}

function cleanReview(text, useFullStop) {
  let t = text
    .replace(/[*#]/g, '')
    .replace(/^["'`\s]+|["'`\s]+$/g, '')
    .replace(/\s*\n+\s*/g, ' ')
    .replace(/[—–]/g, ', ');

  if (useFullStop) {
    t = t
      .replace(/!+/g, '.')
      .replace(/\.{2,}|…/g, '.')
      .replace(/\s+([.,])/g, '$1')
      .replace(/\.(?=[A-Za-z])/g, '. ')
      .replace(/\.\s*\./g, '.')
      .replace(/,\s*\./g, '.');
  } else {
    t = t
      .replace(/!+/g, ',')
      .replace(/\.{2,}|…/g, ' ')
      .replace(/\.\s+/g, ', ')
      .replace(/\.+$/g, '');
  }

  return t
    .replace(/,\s*,/g, ',')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function fixCutOff(text) {
  let parts = text.trim().replace(/[,\-\s]+$/g, '').split(/\s+/);
  while (parts.length > 5) {
    const last = parts[parts.length - 1].toLowerCase().replace(/[^a-z]/g, '');
    if (!DANGLING.has(last)) break;
    parts.pop();
    parts = parts.join(' ').replace(/[,\-\s]+$/g, '').split(/\s+/);
  }
  return parts.join(' ');
}

function trimToLimit(text, maxWords, stillOk) {
  const m = text.match(/^([\s\S]*?)([\s\uFE0F\u200D\p{Extended_Pictographic}]*)$/u);
  const core = m ? m[1].trim() : text;
  const tail = m ? m[2].trim() : '';
  const sentences = core.split(/(?<=[.,])\s+/).filter(Boolean);

  while (countWords(sentences.join(' ')) > maxWords && sentences.length > 1) {
    let removed = false;
    for (let i = sentences.length - 1; i >= 1; i--) {
      const test = sentences.filter((_, j) => j !== i).join(' ');
      if (!stillOk(test)) continue;
      sentences.splice(i, 1);
      removed = true;
      break;
    }
    if (!removed) break;
  }
  const out = sentences.join(' ');
  return tail ? `${out} ${tail}` : out;
}

function finalizeReview(text, useFullStop) {
  const m = text.match(/^([\s\S]*?)([\s\p{Extended_Pictographic}\uFE0F\u200D]*)$/u);
  let core = (m ? m[1] : text).replace(/[,;:\-\s]+$/g, '').trim();
  const tail = (m ? m[2] : '').replace(/\s+/g, '');

  if (useFullStop) {
    if (!/\.$/.test(core)) core += '.';
  } else {
    core = core.replace(/\.+$/g, '').trim();
  }
  return tail ? `${core} ${tail}` : core;
}

function looksCutOff(text) {
  const last = text.split(/\s+/).pop().toLowerCase().replace(/[^a-z]/g, '');
  return DANGLING.has(last) || /[,\-]$/.test(text.trim());
}

function hindiCount(text) {
  return text.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter((w) => HINDI_WORDS.has(w)).length;
}

function languageOk(text, language, words) {
  const h = hindiCount(text);
  if (language === 'HINGLISH') return h >= Math.max(2, Math.floor(words * 0.16));
  return h <= 2;
}

function startsBanned(text) {
  const t = text.trim().toLowerCase();
  return BANNED_OPENINGS.some((b) => t.startsWith(b.toLowerCase()));
}

/* ------------------ Simple, Natural Prompt Builder (Zero Prompt Pollution) ------------------ */
function buildPrompt(body, recent, retryHint = '') {
  const language = body.language === 'HINGLISH' ? 'HINGLISH' : 'ENGLISH';
  const businessName = String(body.businessName || 'Shalimar Palace').slice(0, 120);
  const city = String(body.city || 'Civil Lines, Raebareli, Uttar Pradesh').slice(0, 120);

  const chips = chosenChips(body);
  const activeChip = chips[0] || null;
  const isStrictChip = Boolean(activeChip);

  const length = chooseLength(recent);
  const persona = isStrictChip
    ? { id: `chip_${activeChip.id}`, cls: 'middle', text: pick(activeChip.personas) }
    : choosePersona(recent);

  const primaryTopic = activeChip
    ? { id: activeChip.id, label: activeChip.label, text: activeChip.text, must: activeChip.must, forbid: activeChip.forbid || null }
    : chooseTopic(recent);

  const opener = isStrictChip
    ? chooseFrom(activeChip.openers, 'opener', recent, 4, SERVER_OPENERS)
    : chooseFrom(OPENERS, 'opener', recent, 7, SERVER_OPENERS);

  const middleFlow = isStrictChip
    ? pick(activeChip.middleFlows)
    : `share a simple, real note about ${primaryTopic.text} along with the central location and polite staff`;

  const ending = chooseFrom(ENDINGS, 'ending', recent, 3);
  const style = chance(0.10)
    ? 'casual WhatsApp typing with 1 natural human spelling slip'
    : pick(WRITING_STYLES);
  const useFullStop = chance(0.82);
  const hinglishLevel = pick(HINGLISH_LEVELS);
  const buyerLine = isStrictChip ? pick(activeChip.buyerLines) + ' ' : '';

  const mentionName = chance(0.55);
  const useEmoji = chance(0.06);
  const seo = chooseKeyword(recent, isStrictChip ? activeChip.seoKeywords : SEO_KEYWORDS);
  const kwPlacement = pick(KEYWORD_PLACEMENTS);

  const recentFirstWords = [...new Set(recent.map((r) => r.first || r.open1).filter(Boolean).slice(-5))];
  const recentOpenStarts = [...new Set(recent.map((r) => r.open2).filter(Boolean).slice(-6))];

  const languageBlock =
    language === 'HINGLISH'
      ? `LANGUAGE: HINGLISH = Simple everyday Hindi sentences typed in Roman/English letters like a real Raebareli / UP hotel guest on WhatsApp. Level: ${hinglishLevel}. Use natural Hindi words (hai, tha, kiya, mila, bahut, aur, ruke, safai, khana). Never write a full English sentence. Never use Devanagari.`
      : `LANGUAGE: Simple, everyday, natural Indian English — friendly and easy to read (NOT overly formal or corporate). Do not use Hindi words.`;

  const punctuationRule = useFullStop
    ? `- FULL STOPS: End every sentence with a full stop (.) and finish with a full stop (.). No exclamation marks or dashes.`
    : `- NO FULL STOPS: Do not use full stops (.). Use commas and natural flow.`;

  const aboutBlock = isStrictChip ? VENUE_ONLY_ABOUT : FULL_ABOUT;
  const serviceContext = isStrictChip
    ? `specifically for "${activeChip.label}" (${activeChip.text})`
    : `for ${primaryTopic.text} (part of ${PRODUCT_WORD})`;

  const prompt = `${languageBlock}

You are ${persona.text}. ${buyerLine}You stayed at or visited this ${SHOP_WORD} (${businessName}, ${city}) ${serviceContext} and are writing a real, simple Google Maps review.
Hotel Info: ${aboutBlock}

THIS REVIEW (FOLLOW EVERY RULE SIMPLY & NATURALLY):
- TARGET LENGTH (CRITICAL): ${length.rule} Stay strictly between ${length.min} and ${length.max} words (overall hard cap: 20 to 50 words).
- MAIN SELECTED TOPIC: ${primaryTopic.text}.
${isStrictChip ? `- STRICT TOPIC BOUNDARY: ${activeChip.strictRule}` : ''}
- Style: ${style}.
- Opening angle: ${opener}.
- Core detail: ${middleFlow}.
- Ending: ${ending}.
- SEO KEYWORD (MANDATORY): Naturally blend "${seo}" ${kwPlacement}.
${mentionName ? `- Mention "Shalimar Palace" once naturally.` : '- Do not repeat the hotel name.'}
${useEmoji ? '- One subtle emoji at the very end is okay.' : '- No emojis.'}
${recentOpenStarts.length ? `- FRESH OPENING MANDATORY: Do NOT start with any of these recent starts: ${recentOpenStarts.join(', ')}. Avoid starting with these first words: ${recentFirstWords.join(', ')}.` : ''}
${retryHint ? `- RETRY CORRECTION (CRITICAL): ${retryHint}` : ''}

STRICT RULES:
- ONE single paragraph. No line breaks, bullets, quotes, or headings.
${punctuationRule}
- Never start with: ${BANNED_OPENINGS.join(', ')}.
- Sound like a normal, real Indian hotel guest writing in simple words from the heart — NEVER overly fancy, corporate, or robotic.
- HONEST & CLEAN FACTS ONLY:
  - Located right in front of Raebareli Club in Civil Lines, Raebareli (~3.2 km from Raebareli Railway Station), operating since around 2005.
  - Offers Deluxe/Premium AC rooms, Wi-Fi, 24-hour front desk, room service, laundry, free CCTV parking, North Indian veg & non-veg food, banquet hall for weddings/events, and conference room for meetings.
- HARD BLOCKS: NEVER mention exact rupee room prices (like ₹1,300 or ₹1,595), booking sites (MakeMyTrip, Goibibo, Tripadvisor, Expedia, Cleartrip, Zomato), swimming pool, gym, spa, bar, NFC payment, wheelchair tags, ID rules, pet/couples policy, or any other hotel name.
- Complete thought only. Output ONLY the final review text.`;

  return { prompt, length, persona, topic: primaryTopic, opener, ending, seo, language, useFullStop };
}

async function callGemini(apiKey, payload, signal) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    }
  );
  const data = await res.json();
  return { res, data };
}

/* ------------------ Single Attempt + Strict Validation ------------------ */
async function attempt(apiKey, body, recent, signal, round, retryHint) {
  const strict = round === 0;
  const built = buildPrompt(body, recent, retryHint);
  const { prompt, length, persona, topic, opener, ending, seo, language, useFullStop } = built;

  const payload = {
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: `Write a simple, natural Google Maps review focused on "${topic.label || topic.id}" for ${body.businessName || 'Shalimar Palace, Raebareli'} now.`,
          },
        ],
      },
    ],
    systemInstruction: { parts: [{ text: prompt }] },
    generationConfig: {
      temperature: round === 0 ? 0.95 : 1.05,
      topP: 0.95,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
      thinkingConfig: { thinkingLevel: 'minimal' },
    },
  };

  try {
    const { res, data } = await callGemini(apiKey, payload, signal);
    if (!res.ok) return { ok: false, error: data?.error?.message || 'Gemini API request failed.' };

    const candidate = data.candidates?.[0];
    const parts = candidate?.content?.parts || [];
    const raw = parts.filter((p) => !p.thought).map((p) => p.text || '').join('');
    const usage = data.usageMetadata;

    if (!raw.trim()) return { ok: false, error: 'Empty response from Gemini.' };
    if (candidate?.finishReason === 'MAX_TOKENS') return { ok: false, error: 'Response was cut off.' };

    let review = scrubRobotic(raw);
    review = fixCutOff(cleanReview(review, useFullStop));
    if (looksCutOff(review)) return { ok: false, error: 'Review ended mid-sentence.' };

    const stillOk = (t) => topic.must.test(t) && (!topic.forbid || !topic.forbid.test(t));

    let words = countWords(review);
    if (words > 52) {
      review = trimToLimit(review, 50, stillOk);
      words = countWords(review);
    }

    review = finalizeReview(review, useFullStop);
    words = countWords(review);

    const maxAllowed = strict ? Math.min(52, length.max + 5) : 56;
    const minAllowed = strict ? Math.max(16, length.min - 4) : 14;

    if (words > maxAllowed) return { ok: false, error: 'Keep the review concise (strictly 20 to 50 words).' };
    if (words < minAllowed) return { ok: false, error: 'Review was too short; write 20 to 45 words.' };
    if (/[\u0900-\u097F]/.test(review)) return { ok: false, error: 'Use only Latin/English letters, no Devanagari script.' };
    if (AI_PHRASES.test(review)) return { ok: false, error: 'Avoid fancy or robotic buzzwords; keep the tone simple and real.' };
    if (startsBanned(review)) return { ok: false, error: 'Do not use a banned generic opening.' };
    if (!languageOk(review, language, words)) {
      return {
        ok: false,
        error:
          language === 'HINGLISH'
            ? 'Write natural Roman Hindi (Hinglish) using everyday Hindi words like hai, tha, mila, bahut, aur, ruke.'
            : 'Write simple natural Indian English with no Hindi words.',
      };
    }

    // Strict topic & accuracy compliance
    if (!topic.must.test(review)) {
      return {
        ok: false,
        error: `Clearly mention "${topic.label || topic.text}" naturally in the review.`,
      };
    }
    if (topic.forbid && topic.forbid.test(review)) {
      return {
        ok: false,
        error: `Stay focused only on "${topic.label || topic.id}" without bringing in unrelated services.`,
      };
    }
    if (/\b(swimming pool|pool|gym|fitness center|spa|bar|nightclub|makemytrip|goibibo|tripadvisor|expedia|cleartrip|zomato|swiggy|oyo|nfc|wheelchair|aadhaar|pet policy|couples policy)\b/i.test(review)) {
      return {
        ok: false,
        error: 'Do not mention unverified amenities (pool/gym/spa/bar), booking apps, or technical/policy tags.',
      };
    }
    if (/₹|\brs\.?\s*\d+|\b\d{3,4}\s*(rupees|per night|\/night)\b/i.test(review)) {
      return {
        ok: false,
        error: 'Never include exact rupee room prices or numbers.',
      };
    }

    if (tooSimilar(review, recent, round < 2)) {
      return {
        ok: false,
        error: 'Opening or wording was too similar to a recent review; start from a completely fresh angle and different first words.',
      };
    }

    return {
      ok: true,
      review,
      usage,
      meta: {
        lines: length.lines,
        bucket: length.bucket,
        voice: persona.id,
        cls: persona.cls,
        topic: topic.id,
        opener,
        ending,
        seo,
        first: firstWordOf(review),
        open1: firstWordOf(review),
        open2: opening2Of(review),
        open: opening3Of(review),
      },
    };
  } catch (e) {
    return {
      ok: false,
      error: e?.name === 'AbortError' ? 'Request timed out.' : e?.message || 'Request failed.',
    };
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'API Key not configured.' }, { status: 500 });
    }
    if (rateLimited(request)) {
      return NextResponse.json({ error: 'Too many requests. Please wait a minute.' }, { status: 429 });
    }

    const recent = (Array.isArray(body.recentLengths) ? body.recentLengths : [])
      .filter((r) => r && typeof r === 'object')
      .slice(-RECENT_WINDOW);

    let lastError = 'Failed to generate review draft.';
    let retryHint = '';

    for (let round = 0; round < MAX_ROUNDS; round++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), CALL_TIMEOUT_MS);

      const result = await attempt(apiKey, body, recent, controller.signal, round, retryHint);
      clearTimeout(timer);

      if (result.ok) {
        remember(result.review);
        SERVER_KWS.push(result.meta.seo);
        while (SERVER_KWS.length > SEO_KEYWORDS.length) SERVER_KWS.shift();
        SERVER_OPENERS.push(result.meta.opener);
        while (SERVER_OPENERS.length > RECENT_WINDOW) SERVER_OPENERS.shift();
        SERVER_LENGTHS.push({ lines: result.meta.lines, bucket: result.meta.bucket });
        while (SERVER_LENGTHS.length > RECENT_WINDOW) SERVER_LENGTHS.shift();

        if (result.usage) {
          console.log(
            `[API Cost] ${MODEL} | In: ${result.usage.promptTokenCount} | Out: ${result.usage.candidatesTokenCount} | Total: ${result.usage.totalTokenCount}`
          );
        }
        return NextResponse.json({ review: result.review, meta: result.meta });
      }

      lastError = result.error;
      retryHint = result.error;
    }

    throw new Error(lastError);
  } catch (error) {
    console.error('API Review Generation Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate review draft.' },
      { status: 500 }
    );
  }
}

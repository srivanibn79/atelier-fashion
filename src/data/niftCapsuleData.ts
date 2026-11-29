import type {
  DailyColorPromptCard,
  DesignerSpotlightCard,
  FashionTermCard,
  IndianCraftCard,
} from "@/types";

export const INDIAN_CRAFTS: IndianCraftCard[] = [
  {
    id: "craft-01-ikat",
    name: "Pochampally Ikat",
    originState: "Telangana",
    region: "Bhoodan Pochampally, Yadadri",
    technique:
      "Resist-dyeing bundles of warp and/or weft yarns before weaving so geometric patterns emerge with characteristic feathered edges on the loom.",
    keyMotifs: ["Feathered diamonds", "Stepped chevrons", "Navratna grid", "Geometric stars"],
    niftTip:
      "Single Ikat dyes either warp or weft yarns, while Double Ikat aligns both. Pochampally became India’s first GI-tagged handloom cluster in 2005.",
    giTagged: true,
    era: "19th Century Telia Rumal lineage",
    palette: ["#8B2635", "#C88A3B", "#263B52", "#EAE3D2"],
  },
  {
    id: "craft-02-kalamkari",
    name: "Kalamkari",
    originState: "Andhra Pradesh",
    region: "Srikalahasti · Machilipatnam",
    technique:
      "Hand-painted (‘kalam’ bamboo pen) or block-printed natural-dye cotton involving 23 stages of myrobalan treatment, fermented jaggery-iron ink, and alum mordants.",
    keyMotifs: ["Tree of Life", "Peacocks & lotuses", "Epics & mythology", "Floral vines"],
    niftTip:
      "Two distinct regional schools define this craft: Srikalahasti uses freehand bamboo pen drawing, whereas Machilipatnam uses hand-carved Persian-inspired wooden blocks.",
    giTagged: true,
    era: "Ancient Deccan & Golconda patronage",
    palette: ["#243B4A", "#9E3B2E", "#C9963B", "#ECE2CC"],
  },
  {
    id: "craft-03-chanderi",
    name: "Chanderi Handloom",
    originState: "Madhya Pradesh",
    region: "Chanderi, Ashoknagar District",
    technique:
      "Gossamer sheer weave pairing fine un-degummed silk warp with cotton weft (or pure silk) accented by supplementary weft gold/silver zari ‘butis’.",
    keyMotifs: ["Asharfi (gold coin)", "Chatai (mat weave)", "Peacock & lotus", "Nalki border"],
    niftTip:
      "Prized in luxury studios for its luminous translucency and crisp architectural drape—ideal for layered summer tailoring and lightweight outerwear.",
    giTagged: true,
    era: "Vedic period & Mughal royal ateliers",
    palette: ["#E9DFC8", "#C89B54", "#B84A39", "#556146"],
  },
  {
    id: "craft-04-bandhani",
    name: "Bandhani (Bandhej)",
    originState: "Gujarat & Rajasthan",
    region: "Bhuj · Jamnagar · Sikar · Jaipur",
    technique:
      "Pluck-and-tie resist dyeing where tiny pinches of cloth are bound tightly with cotton thread before sequential dye baths from lightest to darkest hue.",
    keyMotifs: ["Ekdal (single dot)", "Shikari (hunting scenes)", "Dungar Shahi (mountain)", "Tribandi"],
    niftTip:
      "Authentic Bandhani leaves tiny raised circular puckers that create sculptural micro-texture even before pressing—often paired with sheer silk georgette.",
    giTagged: true,
    era: "Indus Valley & 6th Century Ajanta",
    palette: ["#A62626", "#D9922B", "#1E3F3B", "#F5E9D3"],
  },
  {
    id: "craft-05-kantha",
    name: "Kantha Embroidery",
    originState: "West Bengal & Odisha",
    region: "Bolpur · Santiniketan · Murshidabad",
    technique:
      "Running-stitch hand quilting made by layering reclaimed soft cotton saris and binding them with rippling stitch lines and narrative folk motifs.",
    keyMotifs: ["Shatadal Padma (lotus)", "Folk animals", "Sunbursts", "Rippling waves"],
    niftTip:
      "Kantha is India’s timeless precedent for circular upcycling—turning worn textiles into tactile, structurally quilted coats and jackets.",
    giTagged: true,
    era: "Pre-Vedic rural Bengal tradition",
    palette: ["#B84A39", "#28364A", "#D4A14A", "#F2ECE1"],
  },
  {
    id: "craft-06-banarasi",
    name: "Banarasi Brocade (Kimkhab)",
    originState: "Uttar Pradesh",
    region: "Varanasi (Banaras)",
    technique:
      "Jacquard-loom silk interwoven with metallic gold and silver zari threads using interlocked extra-weft Kadwa or Cutwork brocade methods.",
    keyMotifs: ["Jangla foliage", "Shikargah", "Kalka (paisley)", "Jhallar fringe"],
    niftTip:
      "Woven across four primary bases—Katan (pure silk), Organza (kora), Georgette, and Shattir. True Kadwa brocade leaves zero loose floats on the reverse.",
    giTagged: true,
    era: "Mughal fusion of Persian & Indian craft",
    palette: ["#7A1F2B", "#C59B43", "#1A1918", "#EAE1D0"],
  },
  {
    id: "craft-07-patan-patola",
    name: "Patan Patola",
    originState: "Gujarat",
    region: "Patan (Salvi family weavers)",
    technique:
      "True Double Ikat silk where both warp and weft threads are tie-dyed with mathematical precision before weaving, creating identical patterns on both faces.",
    keyMotifs: ["Navratna (nine gems)", "Paan (betel leaf)", "Fulwali", "Elephant & parrot"],
    niftTip:
      "Taking 4–6 months per piece, Patan Patola is completely reversible with zero wrong side—one of the rarest double-ikat silks in the world.",
    giTagged: true,
    era: "11th Century Solanki dynasty",
    palette: ["#9B1B30", "#2F6B4F", "#D49B27", "#F2E9DA"],
  },
  {
    id: "craft-08-phulkari",
    name: "Phulkari & Bagh",
    originState: "Punjab & Haryana",
    region: "Patiala · Amritsar · Nabha",
    technique:
      "Darning stitch embroidery executed from the reverse side of coarse hand-spun khaddar cotton using untwisted floss silk threads (‘pat’).",
    keyMotifs: ["Geometric grids", "Sunbursts", "Wheat stalks", "Marigold gardens"],
    niftTip:
      "Phulkari (‘flower work’) leaves the base khaddar cloth visible, while Bagh (‘garden’) saturates the entire surface in luminous directional silk sheen.",
    giTagged: true,
    era: "15th Century (mentioned in Heer Ranjha)",
    palette: ["#C83E2B", "#E09F24", "#3E5C3A", "#EDE1CC"],
  },
  {
    id: "craft-09-chikankari",
    name: "Lucknowi Chikankari",
    originState: "Uttar Pradesh",
    region: "Lucknow",
    technique:
      "Delicate white-on-white shadow-work and knotted embroidery featuring 32+ traditional stitches on fine muslin, voile, or organza.",
    keyMotifs: ["Mughal floral jaal", "Kairi (mango paisley)", "Jaali (net work)", "Butis"],
    niftTip:
      "Master stitches include Bakhiya (shadow work), Phanda (millet knot), Murri (rice-grain knot), and Jaali—openwork formed by parting threads without cutting.",
    giTagged: true,
    era: "17th Century Mughal court (Nur Jahan)",
    palette: ["#F6F4EE", "#D9D2C5", "#8B847A", "#C4A484"],
  },
  {
    id: "craft-10-ajrakh",
    name: "Ajrakh Block Print",
    originState: "Gujarat & Rajasthan",
    region: "Ajrakhpur (Kutch) · Barmer",
    technique:
      "14-to-16-step resist and mordant hand-block printing using carved teakwood blocks, natural indigo, madder root, pomegranate rind, and alum.",
    keyMotifs: ["Star constellations", "Trefoil clouds", "Islamic geometric jali", "Double-sided borders"],
    niftTip:
      "Master-grade Ajrakh (‘Meenakari’) aligns hand-carved blocks symmetrically on both sides of the fabric using pure mineral and botanical pigments.",
    giTagged: true,
    era: "Indus Valley Civilization (Mohenjo-daro)",
    palette: ["#1E324A", "#8E2A23", "#D8CFC0", "#212121"],
  },
  {
    id: "craft-11-kani-pashmina",
    name: "Kashmiri Kani Pashmina",
    originState: "Jammu & Kashmir",
    region: "Kanihama · Srinagar",
    technique:
      "Hand-spun Changthangi mountain goat wool woven using tiny wooden bobbins (‘kanis’) instead of a shuttle, reading a coded weave script called ‘Talim’.",
    keyMotifs: ["Chinar leaf", "Badam (paisley)", "Shikargah", "Hashiya floral border"],
    niftTip:
      "‘Talim’ is a historic coded notation read aloud like musical sheet notes so weavers synchronize colour changes across hundreds of wooden bobbins.",
    giTagged: true,
    era: "15th Century (Zain-ul-Abidin)",
    palette: ["#C6B59C", "#7C2D28", "#2B4643", "#1A1918"],
  },
  {
    id: "craft-12-kanjeevaram",
    name: "Kanjeevaram (Kanchipuram) Silk",
    originState: "Tamil Nadu",
    region: "Kanchipuram",
    technique:
      "Heavyweight three-ply mulberry silk woven with silver-dipped gold zari; contrast borders and pallu are interlocked using the ‘Korvai’ three-shuttle technique.",
    keyMotifs: ["Temple spires (gopuram)", "Yali mythical beast", "Mayil (peacock)", "Rudraksha beads"],
    niftTip:
      "The hand-interlocked ‘Korvai’ border and ‘Petni’ pallu joints are engineered so strongly that the seam outlasts the silk body itself.",
    giTagged: true,
    era: "Chola & Pallava temple traditions",
    palette: ["#8E1B3A", "#D4A02E", "#1C4B40", "#F3E5CA"],
  },
  {
    id: "craft-13-kasavu",
    name: "Kerala Kasavu (Balaramapuram)",
    originState: "Kerala",
    region: "Balaramapuram · Kuthampully · Chendamangalam",
    technique:
      "Unbleached fine hand-spun cotton woven on throw-shuttle pit looms with luminous gold-zari selvedge borders (‘Kasavu’) and crisp architectural minimalism.",
    keyMotifs: ["Linear gold bands", "Temple border (kara)", "Mural pallu", "Peacock feathers"],
    niftTip:
      "A masterclass in quiet luxury: unbleached raw ivory cotton elevated solely by crisp proportions and a single band of metallic gold zari.",
    giTagged: true,
    era: "Buddhist & Travancore royal era",
    palette: ["#F5EFE2", "#C99E3D", "#4A5A40", "#22211F"],
  },
  {
    id: "craft-14-paithani",
    name: "Paithani Silk",
    originState: "Maharashtra",
    region: "Paithan · Yeola",
    technique:
      "Tapestry-weave silk without mechanical jacquards—coloured silk and zari weft threads are interlocked manually to create reversible jewel-like motifs.",
    keyMotifs: ["Bangadi Mor (peacock in bangle)", "Asavali (vine)", "Narali (coconut border)", "Tota-Maina"],
    niftTip:
      "Distinguished by oblique square gold borders and tapestry-interlocked peacock motifs that show cleanly on both faces of the silk.",
    giTagged: true,
    era: "2nd Century BCE Satavahana dynasty",
    palette: ["#6D214F", "#D9A129", "#1E6B52", "#B84A39"],
  },
  {
    id: "craft-15-maheshwari",
    name: "Maheshwari Handloom",
    originState: "Madhya Pradesh",
    region: "Maheshwar (Narmada Riverbank)",
    technique:
      "Lightweight silk-cotton weave revived by Queen Ahilyabai Holkar, famed for its reversible ‘Bugdi’ border inspired by Maheshwar fort architecture and river waves.",
    keyMotifs: ["Leher (Narmada waves)", "Chatai (mat)", "Chameli (jasmine)", "Five-stripe pallu"],
    niftTip:
      "Signature identifiers include the reversible fort-inspired border and classic five-stripe pallu (three coloured bands alternating with two white).",
    giTagged: true,
    era: "18th Century (Rani Ahilyabai Holkar)",
    palette: ["#8F3D4B", "#C79E52", "#475B5A", "#F0E8DA"],
  },
  {
    id: "craft-16-jamdani",
    name: "Bengal Jamdani",
    originState: "West Bengal (and Bangladesh)",
    region: "Fulia · Kalna · Shantipur",
    technique:
      "Discontinuous supplementary-weft tapestry weaving on superfine muslin where artisans insert extra motif threads by hand, making motifs appear suspended in air.",
    keyMotifs: ["Panna Hajar (emerald)", "Tercha (diagonal)", "Jalar (net)", "Kalka paisley"],
    niftTip:
      "Recognized by UNESCO as Intangible Cultural Heritage, ‘figured muslin’ offers airy transparency with weightless geometric floating motifs.",
    giTagged: true,
    era: "Ancient Bengal & Mughal Dhaka muslin",
    palette: ["#F3EEE6", "#9E3B33", "#C9A14A", "#30475E"],
  },
  {
    id: "craft-17-muga",
    name: "Assam Muga Silk",
    originState: "Assam",
    region: "Sualkuchi (‘Manchester of Assam’)",
    technique:
      "Naturally golden wild silk produced exclusively in Assam by the semi-domesticated Antheraea assamensis silkworm; its golden luster deepens after every wash.",
    keyMotifs: ["Kaziranga motifs", "Kinkhwap lion", "Mirijim geometric", "Japi hat"],
    niftTip:
      "Unlike dyed silks, Muga’s golden sheen is 100% natural—and forms Assam’s celebrated trio alongside Eri (peace silk) and Pat mulberry silk.",
    giTagged: true,
    era: "Ahom dynasty royal monopoly (13th–19th C)",
    palette: ["#C89B3C", "#8C2626", "#1D1D1B", "#F3E7C9"],
  },
  {
    id: "craft-18-tussar",
    name: "Bhagalpuri Tussar (Kosa) Silk",
    originState: "Bihar, Jharkhand & Chhattisgarh",
    region: "Bhagalpur · Champa",
    technique:
      "Wild forest silk spun from silkworms feeding on Arjun and Asan trees, yielding a rich textured slub yarn in natural honey, beige, and fawn tones.",
    keyMotifs: ["Ghiccha textured stripes", "Tribal temple borders", "Madhubani painted panels", "Raw slub weave"],
    niftTip:
      "Cherished in contemporary minimalist collections for its organic slub grain, matte luster, and airy breathability in warm climates.",
    giTagged: true,
    era: "Vedic ‘Kauseya’ wild silk heritage",
    palette: ["#D6C3A5", "#A47E53", "#6B4423", "#262320"],
  },
  {
    id: "craft-19-bagru",
    name: "Bagru Dabu Mud-Resist Print",
    originState: "Rajasthan",
    region: "Bagru (near Jaipur), Chhipa community",
    technique:
      "Hand-block printing using ‘Dabu’—a clay, lime, and gum resist paste stamped onto cotton, dusted with sawdust, and immersed in natural indigo or kasish dye vats.",
    keyMotifs: ["Syahi-Begar black & red", "Bel creepers", "Bichhu & chaupad", "Indigo dabu dot"],
    niftTip:
      "Bagru favours earthy cream, iron-black, and deep indigo grounds via mud resist—creating rich tonal contrast against crisp white-ground Sanganeri prints.",
    giTagged: true,
    era: "400+ year Chhipa artisan lineage",
    palette: ["#243A5E", "#8E2F26", "#23211E", "#E6D9C2"],
  },
  {
    id: "craft-20-sanganeri",
    name: "Sanganeri Hand Block Print",
    originState: "Rajasthan",
    region: "Sanganer, Jaipur",
    technique:
      "Fine-line wooden block printing on bleached white cotton featuring delicate multi-colour botanical motifs printed with separate outline (‘rekh’) and fill (‘datta’) blocks.",
    keyMotifs: ["Sunflower & poppy", "Lotus & rose buta", "Delicate trellis jaal", "Pomegranate"],
    niftTip:
      "Instantly recognizable by botanical precision and crisp pastel-to-crimson motifs floating cleanly on bright white cotton grounds.",
    giTagged: true,
    era: "16th Century Kachwaha patronage",
    palette: ["#FAF8F3", "#C44545", "#567D56", "#D9A441"],
  },
  {
    id: "craft-21-rogan",
    name: "Kutch Rogan Art",
    originState: "Gujarat",
    region: "Nirona Village, Kutch",
    technique:
      "Castor oil is heated for days into a glossy paste mixed with natural pigments, then stretched with a metal stylus (‘kalam’) onto half the fabric and folded for mirror symmetry.",
    keyMotifs: ["Tree of Life", "Peacock medallions", "Geometric mandalas", "Symmetrical florals"],
    niftTip:
      "‘Rogan’ means oil-based in Persian. Preserved by master artisans in Nirona village, its tactile 3D relief lines never crack or fade.",
    giTagged: true,
    era: "300+ year Persian-Kutchi lineage",
    palette: ["#1F4E5F", "#C84B31", "#E2B04A", "#151515"],
  },
  {
    id: "craft-22-shisha",
    name: "Kutchi Mirror Work (Abhla / Shisha)",
    originState: "Gujarat & Rajasthan",
    region: "Banni Grasslands · Bhuj · Barmer",
    technique:
      "Hand-blown tiny mica/glass mirrors anchored to brightly dyed cotton using buttonhole ring stitches alongside Rabari, Ahir, and Mutwa embroidery.",
    keyMotifs: ["Diamond mirror grids", "Scorpion & camel", "Chain-stitch mandalas", "Tasselled borders"],
    niftTip:
      "Designed to catch desert light and add reflective rhythm across heavy indigo and crimson textiles—an enduring runway ornamentation cue.",
    giTagged: true,
    era: "17th Century Mughal & pastoralist art",
    palette: ["#B52B3B", "#E09F1F", "#1A2E4C", "#F4EFE6"],
  },
  {
    id: "craft-23-toda",
    name: "Toda Embroidery (Pukhoor)",
    originState: "Tamil Nadu",
    region: "Nilgiri Hills",
    technique:
      "Counted-thread geometric darning embroidery executed by Toda women in red and black wool on coarse unbleached white cotton shawls (‘Poothkuli’).",
    keyMotifs: ["Buffalo horns", "Sun & moon", "Wildflowers", "Stepped geometric bands"],
    niftTip:
      "Disciplined 3-colour visual code—unbleached ivory base, crimson red, and charcoal black—worked so precisely it appears woven rather than stitched.",
    giTagged: true,
    era: "Ancient Nilgiri pastoralist heritage",
    palette: ["#F1EAE0", "#9E2A2B", "#161616", "#A79E92"],
  },
  {
    id: "craft-24-zardozi",
    name: "Zardozi Metal Embroidery",
    originState: "Uttar Pradesh & West Bengal",
    region: "Lucknow · Bareilly · Agra · Kolkata",
    technique:
      "Heavy sculptural embroidery stretched on an ‘Adda’ wooden frame using coiled metallic dabka wire, nakshi, bullion threads, sequins, and pearls via an ‘Aari’ hook.",
    keyMotifs: ["Mughal floral scrolls", "Crests & medallions", "Architectural arches", "Paisleys"],
    niftTip:
      "‘Zar’ (gold) + ‘dozi’ (embroidery). Indian zardozi ateliers remain vital embroidery partners to both Mumbai couture and Paris luxury houses.",
    giTagged: true,
    era: "Vedic to Mughal royal workshops",
    palette: ["#C59B43", "#6B1D2A", "#1C2E2B", "#F2E9D8"],
  },
  {
    id: "craft-25-leheriya",
    name: "Jaipur Leheriya",
    originState: "Rajasthan",
    region: "Jaipur · Jodhpur",
    technique:
      "Cloth is rolled diagonally from corner to opposite selvedge and bound at intervals before dyeing, producing fluid diagonal wave stripes; cross-rolling yields ‘Mothra’ checks.",
    keyMotifs: ["Diagonal monsoon waves", "Panchranga (5 colours)", "Mothra chequered resist", "Samudra Leher"],
    niftTip:
      "Diagonal Leheriya waves create kinetic visual energy on fluid chiffon and mulmul; double-rolling creates Mothra’s crisp micro-diamond grid.",
    giTagged: false,
    era: "19th Century Rajput court monsoon wear",
    palette: ["#D94F3D", "#E8A838", "#3B7A57", "#F7F1E3"],
  },
  {
    id: "craft-26-kota-doria",
    name: "Kota Doria (Masuria)",
    originState: "Rajasthan",
    region: "Kaithoon (near Kota)",
    technique:
      "Airy translucent fabric woven from cotton (for strength) and silk (for sheen) arranged into delicate translucent square grids called ‘Khats’.",
    keyMotifs: ["Micro-check Khat grids", "Zari woven borders", "Delicate florals", "Pastel stripes"],
    niftTip:
      "Each micro-square ‘Khat’ balances 8 cotton yarns with 6 silk yarns—delivering featherlight architectural stiffness without heavy interlining.",
    giTagged: true,
    era: "17th Century (weavers brought from Mysore to Kota)",
    palette: ["#F4EFE6", "#D9B382", "#C46D5E", "#7B8C74"],
  },
  {
    id: "craft-27-ilkal",
    name: "Ilkal Handloom Saree",
    originState: "Karnataka",
    region: "Ilkal, Bagalkot District",
    technique:
      "Cotton warp body joined seamlessly to a pure silk pallu using hand-tied loops called the ‘Tope Teni’ technique, often accented with Kasuti embroidery.",
    keyMotifs: ["Chikki Paras (temple border)", "Gomi (jowar grain)", "Tope Teni red-white pallu", "Kasuti chariot"],
    niftTip:
      "The ‘Tope Teni’ loop-join fuses breathable cotton utility with ceremonial silk drama inside a single continuous loom length.",
    giTagged: true,
    era: "8th Century Chalukya heritage",
    palette: ["#9B2226", "#E9D8A6", "#1D3557", "#264653"],
  },
  {
    id: "craft-28-sambalpuri",
    name: "Sambalpuri Bandha (Odisha Ikat)",
    originState: "Odisha",
    region: "Sambalpur · Bargarh · Sonepur",
    technique:
      "Curvilinear resist-dyed Ikat (‘Bandhakala’) prized for fluid organic motifs rather than rigid geometry, often framed by extra-warp temple borders.",
    keyMotifs: ["Shankha (conch)", "Chakra (wheel)", "Phula (flower)", "Pasapalli (chessboard)"],
    niftTip:
      "Look for fluid curvilinear conch motifs and ‘Pasapalli’ chessboard borders—an expressive contrast to Pochampally’s angular diamonds.",
    giTagged: true,
    era: "12th Century Jagannath temple tradition",
    palette: ["#8B1E24", "#1A1A1A", "#F2ECE1", "#C68B2C"],
  },
  {
    id: "craft-29-narayanpet",
    name: "Narayanpet Handloom",
    originState: "Telangana & Maharashtra Border",
    region: "Narayanpet District",
    technique:
      "Eight saris are mounted simultaneously on a single pit loom, weaving crisp earthy checks with vibrant contrasting temple borders and rhythmic red-white pallu bands.",
    keyMotifs: ["Temple spire borders", "Tiny checked bodies", "Zari striped pallus", "Maratha stripes"],
    niftTip:
      "A cultural bridge between Maharashtrian and Deccan colourways—prized for durable mercerized cotton weight and bold border framing.",
    giTagged: true,
    era: "17th Century Maratha-Deccan confluence",
    palette: ["#782433", "#C5892F", "#2B4C3F", "#EDE4D3"],
  },
  {
    id: "craft-30-bhujodi",
    name: "Bhujodi Extra-Weft Weaving",
    originState: "Gujarat",
    region: "Bhujodi Village, Kutch (Vankar weavers)",
    technique:
      "Hand-spun indigenous Kala cotton or sheep wool woven with sculptural extra-weft geometric motifs inspired by desert flora and nomadic architecture.",
    keyMotifs: ["Chomak (diamond star)", "Dholki (drum)", "Satkhani borders", "Mirrored geometric bands"],
    niftTip:
      "Indigenous rain-fed, pesticide-free Kala Cotton woven in Bhujodi sets the gold standard for regenerative slow fashion in India.",
    giTagged: true,
    era: "500+ year Vankar community heritage",
    palette: ["#D8CEBE", "#B84A39", "#243B53", "#22201E"],
  },
];

export const DESIGNER_SPOTLIGHTS: DesignerSpotlightCard[] = [
  {
    id: "designer-01-sabyasachi",
    name: "Sabyasachi Mukherjee",
    label: "Sabyasachi Calcutta",
    origin: "Kolkata, India",
    signatureStyle:
      "Maximalist heritage storytelling fusing antique zardozi, hand-dyed velvet, Murshidabad silk, Banarasi textiles, and vintage Bengal nostalgia.",
    milestone:
      "Founded Sabyasachi in 1999; launched ‘Save the Saree’, collaborated with Christian Louboutin & H&M, and opened a flagship in New York’s West Village.",
    notableWork: "Revival of Khadi, Kashmiri tilla, and heirloom Bengal bridal couture.",
    niftNote:
      "A case study in world-building: from perfume and fine jewellery to heritage textiles, every touchpoint speaks one unmistakable visual dialect.",
    accentHex: "#8A2B2B",
  },
  {
    id: "designer-02-rawmango",
    name: "Sanjay Garg",
    label: "Raw Mango",
    origin: "Rajasthan / New Delhi, India",
    signatureStyle:
      "Architectural restraint in Indian handloom—reinterpreting Chanderi, Mashru, and Varanasi silk with bold color-blocking and minimalist negative space.",
    milestone:
      "Transformed how contemporary urban audiences wear handloom textiles; collaborates directly with 450+ weaver families across MP, Rajasthan, and UP.",
    notableWork: "‘Heer’, ‘Cloud People’, and ‘Moomal’ collections exploring Mashru & Chanderi.",
    niftNote:
      "Study Raw Mango’s command of negative space and unexpected jewel-neon colour fields when developing minimalist textile stories.",
    accentHex: "#B84A39",
  },
  {
    id: "designer-03-anitadongre",
    name: "Anita Dongre",
    label: "House of Anita Dongre / Grassroot",
    origin: "Mumbai, India",
    signatureStyle:
      "Breezy Rajasthani heritage luxury featuring Gota Patti, Pichwai hand-painting, featherlight lehengas with pockets, and rural artisan leadership.",
    milestone:
      "Founded Grassroot (sustainable craft label) and rural women’s tailoring collectives in Maharashtra; opened flagships in New York SoHo and Dubai.",
    notableWork: "Hand-painted Pichwai bridal lehengas and Grassroot conscious craft edits.",
    niftNote:
      "Demonstrates how a single house can balance accessible contemporary retail with artisanal craft preservation and circular employment.",
    accentHex: "#556146",
  },
  {
    id: "designer-04-manishmalhotra",
    name: "Manish Malhotra",
    label: "Manish Malhotra World",
    origin: "Mumbai, India",
    signatureStyle:
      "Cinematic Indian glamour pairing sweeping sequined drapes, Kashmiri Chikankari, Mijwan embroidery, and structured corset-saree silhouettes.",
    milestone:
      "Redefined Indian film costume styling starting with Rangeela (1995), built a flagship couture house, and partnered with Mijwan Welfare Society for over a decade.",
    notableWork: "Mijwan Chikankari couture showcases and Khaab / Diffuse contemporary lines.",
    niftNote:
      "Illustrates the interplay between cinema costume narrative, red-carpet silhouette engineering, and scalable luxury brand architecture.",
    accentHex: "#3C3147",
  },
  {
    id: "designer-05-rahulmishra",
    name: "Rahul Mishra",
    label: "Rahul Mishra Couture",
    origin: "Kanpur / New Delhi, India",
    signatureStyle:
      "Three-dimensional hand embroidery celebrating biodiversity, slow craft ecosystems, and reverse-migration employment for rural Indian artisans.",
    milestone:
      "First Indian designer to win the International Woolmark Prize (2014) and first Indian invited onto the official Paris Haute Couture Week calendar.",
    notableWork: "‘The Tree of Life’, ‘Cosmos’, and ‘Aura’ sculpted couture ensembles.",
    niftNote:
      "Proves slow luxury is globally competitive: treating artisan hours as the true measure of couture value.",
    accentHex: "#4A6146",
  },
  {
    id: "designer-06-mcqueen",
    name: "Alexander McQueen",
    label: "Alexander McQueen",
    origin: "London, United Kingdom",
    signatureStyle:
      "Dark romanticism fused with razor-sharp Savile Row tailoring, dramatic anatomical silhouettes, and theatrical runway storytelling.",
    milestone:
      "Trained on Savile Row before Central Saint Martins; 4× British Designer of the Year; ‘Plato’s Atlantis’ (2010) pioneered digital prints and Armadillo heels.",
    notableWork: "‘Voss’ (2001) and the record-breaking ‘Savage Beauty’ Met Museum retrospective.",
    niftNote:
      "Benchmark for pairing technical tailoring discipline with fearless emotional storytelling and exaggerated shoulder architecture.",
    accentHex: "#242221",
  },
  {
    id: "designer-07-iris",
    name: "Iris van Herpen",
    label: "Iris van Herpen Haute Couture",
    origin: "Amsterdam, Netherlands",
    signatureStyle:
      "Biomorphic haute couture uniting hand-craft with 3D printing, laser-cut silicone, kinetic pleats, and scientific collaboration.",
    milestone:
      "First designer to present a 3D-printed dress on the Paris Haute Couture calendar (2010); collaborates with CERN physicists and architects.",
    notableWork: "‘Crystallization’, ‘Hypnosis’, and ‘Sculpting the Senses’ exhibition.",
    niftNote:
      "Study how she translates fluid dynamics, wave interference, and skeletal structures into featherlight wearable geometry.",
    accentHex: "#3C556E",
  },
  {
    id: "designer-08-anamikakhanna",
    name: "Anamika Khanna",
    label: "Anamika Khanna / AK-OK",
    origin: "Kolkata, India",
    signatureStyle:
      "Deconstructed Indian couture—pioneering the modern dhoti pant, draped cape-sari, and sculptural zardozi fused with effortless streetwear.",
    milestone:
      "First Indian woman designer to show at Paris Fashion Week (2007); launched contemporary prêt label AK-OK and global H&M designer collaboration (2024).",
    notableWork: "Iconic draped cape sets and AK-OK craft-streetwear hybrids.",
    niftNote:
      "Masterclass in hybridizing classic draped garments into modular silhouettes that move effortlessly across cultures.",
    accentHex: "#7A2E3A",
  },
  {
    id: "designer-09-taruntahiliani",
    name: "Tarun Tahiliani",
    label: "Tarun Tahiliani / Tasva",
    origin: "Mumbai / New Delhi, India",
    signatureStyle:
      "‘India Modern’—combining European pattern engineering and bias-cut corsetry with fluid Indian drapes, Kutch craft, and featherlight tulle.",
    milestone:
      "Co-founded Ensemble (1987), India’s first multi-designer luxury boutique, and became the first Indian designer invited to Milan Fashion Week.",
    notableWork: "Concept Saris (pre-draped engineered couture) and sculpted chikankari.",
    niftNote:
      "Ensemble (1987) catalyzed India’s modern designer ecosystem; study his fusion of structured inner corsetry with weightless outer drapes.",
    accentHex: "#9C7A4C",
  },
  {
    id: "designer-10-ritukumar",
    name: "Ritu Kumar",
    label: "Ritu Kumar",
    origin: "Amritsar / Kolkata, India",
    signatureStyle:
      "Scholarly textile revival spanning Serampore block prints, Kashmiri kani, zardozi, and royal Mughal-inspired bridal silhouettes.",
    milestone:
      "Awarded the Padma Shri (2013); authored the landmark research volume ‘Costumes and Textiles of Royal India’ (1999).",
    notableWork: "Revival of Calcutta zardozi and authentic royal Indian textile archives.",
    niftNote:
      "Shows how deep archival research and museum documentation can power a multi-decade contemporary fashion house.",
    accentHex: "#8C3B2B",
  },
  {
    id: "designer-11-wendell",
    name: "Wendell Rodricks",
    label: "Wendell Rodricks / Moda Goa",
    origin: "Goa, India",
    signatureStyle:
      "Sun-drenched Indian minimalism—fluid white linen, zero-seam resort geometry, Kunbi weave revival, and effortless eco-friendly tailoring.",
    milestone:
      "Awarded Padma Shri (2014) and France’s Chevalier de l’Ordre des Arts et des Lettres; founded the Moda Goa Museum & Research Centre.",
    notableWork: "Revival of Goa’s indigenous red-checked Kunbi sari weave.",
    niftNote:
      "A landmark voice for resort minimalism—stripping away ornament until pure geometric cut and linen drape carry the garment.",
    accentHex: "#4E7068",
  },
  {
    id: "designer-12-masaba",
    name: "Masaba Gupta",
    label: "House of Masaba",
    origin: "Mumbai, India",
    signatureStyle:
      "Pop-art Indian graphic prints—bold quirky motifs (cowrie shells, palm trees, cameras, barfi) printed on breezy crepe, silk, and resort silhouettes.",
    milestone:
      "Became fashion director of Satya Paul at age 24; built one of India’s most recognizable print-led fashion and beauty brands.",
    notableWork: "Signature quirky-heritage foil prints and modern draped kaftans.",
    niftNote:
      "Reference for modern surface print design: turning everyday cultural icons into high-contrast, immediately recognizable repeating motifs.",
    accentHex: "#C44569",
  },
  {
    id: "designer-13-gauravgupta",
    name: "Gaurav Gupta",
    label: "Gaurav Gupta Couture",
    origin: "New Delhi & London",
    signatureStyle:
      "Futuristic sculptural couture defined by gravity-defying boned waves, liquid metallic pleating, and indigenous architectural draping.",
    milestone:
      "Invited onto the official Paris Haute Couture calendar (2023); dressed global icons at the Oscars, Grammys, and Met Gala.",
    notableWork: "‘Shunya’ and ‘Hiranyagarbha’ sculptural infinity-wave gowns.",
    niftNote:
      "Observe how internal boning and pleated bias strips transform silk organza into dynamic, gravity-defying 3D forms.",
    accentHex: "#2F3E5C",
  },
  {
    id: "designer-14-rimzimdadu",
    name: "Rimzim Dadu",
    label: "Rimzim Dadu",
    origin: "New Delhi, India",
    signatureStyle:
      "Experimental surface engineering—replacing traditional thread with hair-thin sculpted metal wires, silicone cords, and recycled leather strips.",
    milestone:
      "Reinvented the traditional Indian patola and sari using woven steel wires that hold futuristic 3D sculptural ripples.",
    notableWork: "Iconic sculpted metallic-cord Patola saris and kinetic wire corsets.",
    niftNote:
      "Inspiring material-first methodology: inventing an original textile surface before sketching a single garment silhouette.",
    accentHex: "#5D646B",
  },
  {
    id: "designer-15-pero",
    name: "Aneeth Arora",
    label: "péro",
    origin: "New Delhi, India",
    signatureStyle:
      "Whimsical, anti-fit slow fashion layering hand-spun khadi, Chanderi checks, Japanese denim, and delicate hand-crocheted floral trims.",
    milestone:
      "Stocked in 30+ countries including Dover Street Market and Liberty London while keeping 100% Indian handloom craft at its core.",
    notableWork: "Upcycled ‘péro’ layered dresses, gingham handlooms, and playful button detailing.",
    niftNote:
      "‘Péro’ means ‘to wear’ in Marwari—proving intimate handmade details and relaxed anti-fit silhouettes resonate worldwide.",
    accentHex: "#7A5C58",
  },
  {
    id: "designer-16-payalkhandwala",
    name: "Payal Khandwala",
    label: "Payal Khandwala",
    origin: "Mumbai, India",
    signatureStyle:
      "Painterly colour blocking on dramatic pleated handwoven silk—architectural anti-fit separates, zero surface embroidery, pure jewel-tone geometry.",
    milestone:
      "Trained as both a fine artist and fashion designer; championed handwoven brocade and pleated silk as effortless everyday luxury.",
    notableWork: "Saturated ochre, cobalt, and magenta pleated Banarasi separates.",
    niftNote:
      "A study in chromatic restraint—using pure colour theory and sculptural pleat volume with zero surface embroidery.",
    accentHex: "#B5651D",
  },
  {
    id: "designer-17-rps",
    name: "Rajesh Pratap Singh",
    label: "Rajesh Pratap Singh",
    origin: "Rajasthan / New Delhi, India",
    signatureStyle:
      "Monochromatic Indian minimalism—crisp ivory & indigo khadi, razor-sharp pintucks, invisible seams, and surgical precision tailoring.",
    milestone:
      "Launched his label in 1997 after working in Italy; presented in Paris and served as Creative Director of Satya Paul.",
    notableWork: "Micro-pintuck architectural shirts and stainless-steel woven silk textiles.",
    niftNote:
      "Widely celebrated as the voice of Indian minimalism—blending razor-sharp tailoring with deep artisanal hand-weaving.",
    accentHex: "#20334D",
  },
  {
    id: "designer-18-issey",
    name: "Issey Miyake",
    label: "ISSEY MIYAKE / Pleats Please",
    origin: "Hiroshima, Japan",
    signatureStyle:
      "Technology-driven textile engineering rooted in ‘A Piece of Cloth’ (A-POC)—flat geometric surfaces that spring into sculptural 3D volume.",
    milestone:
      "Invented garment-pleating (cutting oversized garments first, then heat-pressing micro-pleats) and flat-pack origami fashion.",
    notableWork: "Pleats Please (1993), Bao Bao geometric bags, and 132 5. origami garments.",
    niftNote:
      "Essential reference for 3D structural folding, permanent textile memory, and flat-pack modular garment design.",
    accentHex: "#495867",
  },
  {
    id: "designer-19-chanel",
    name: "Gabrielle ‘Coco’ Chanel",
    label: "Chanel",
    origin: "Saumur / Paris, France",
    signatureStyle:
      "Liberated modernist elegance—freeing women from corsets through jersey knitwear, tweed collarless suits, pearls, and the Little Black Dress.",
    milestone:
      "Introduced the Little Black Dress (1926), Chanel No. 5 perfume (1921), and the hands-free quilted 2.55 chain shoulder bag.",
    notableWork: "The tweed Chanel jacket and 1926 ‘Ford’ Little Black Dress.",
    niftNote:
      "Rewrote 20th-century womenswear by adopting humble menswear jersey and prioritizing ease of movement over restriction.",
    accentHex: "#1C1C1C",
  },
  {
    id: "designer-20-dior",
    name: "Christian Dior",
    label: "Maison Christian Dior",
    origin: "Granville / Paris, France",
    signatureStyle:
      "Ultra-feminine architectural couture featuring sculpted hourglass waists, padded peplum hips, and sweeping full skirts.",
    milestone:
      "Unveiled the revolutionary 1947 ‘New Look’ (Corolle line), restoring Paris as the post-WWII capital of haute couture overnight.",
    notableWork: "The iconic 1947 ‘Bar Suit’ (ivory silk shantung jacket + pleated black wool skirt).",
    niftNote:
      "The 1947 Bar Suit remains a foundational blueprint for internal tailoring structure, hip padding, and hourglass proportion.",
    accentHex: "#6E655F",
  },
  {
    id: "designer-21-ysl",
    name: "Yves Saint Laurent",
    label: "Saint Laurent",
    origin: "Oran / Paris, France",
    signatureStyle:
      "Androgynous Parisian chic that translated classic menswear tailoring, art movements, and global travel into empowering modern womenswear.",
    milestone:
      "Created ‘Le Smoking’ tuxedo suit for women (1966), the Mondrian shift dress (1965), and launched Rive Gauche (first luxury prêt-à-porter boutique).",
    notableWork: "1965 Piet Mondrian colour-block shift dress and 1966 Le Smoking tuxedo.",
    niftNote:
      "Bridged fine art and modern wardrobes—translating De Stijl geometric grids directly into seam-hidden wool jersey.",
    accentHex: "#2B2D42",
  },
  {
    id: "designer-22-schiaparelli",
    name: "Elsa Schiaparelli",
    label: "Maison Schiaparelli",
    origin: "Rome / Paris",
    signatureStyle:
      "Surrealist haute couture filled with visual wit, trompe-l’œil optical illusions, anatomical gold hardware, and ‘Shocking Pink’.",
    milestone:
      "Collaborated directly with Salvador Dalí (Lobster Dress, Shoe Hat, Tear Dress) and pioneered visible zippers and wrap dresses.",
    notableWork: "1937 Dalí Lobster Dress, Skeleton Dress, and Trompe-l’œil Bow Sweater.",
    niftNote:
      "Timeless proof that conceptual wit, surrealist hardware, and fine-art collaboration elevate couture into cultural commentary.",
    accentHex: "#C72C6E",
  },
  {
    id: "designer-23-kawakubo",
    name: "Rei Kawakubo",
    label: "Comme des Garçons",
    origin: "Tokyo, Japan",
    signatureStyle:
      "Radical anti-fashion conceptualism—asymmetrical black silhouettes, sculptural volumes, unfinished seams, and questioning what clothing can be.",
    milestone:
      "Shook Paris in 1981 alongside Yohji Yamamoto; founded Dover Street Market; honoured with a rare living-designer solo Met Museum show (2017).",
    notableWork: "‘Body Meets Dress—Dress Meets Body’ (1997) and ‘2 Dimensions’ flat garments.",
    niftNote:
      "Challenges designers to invent completely new silhouettes rather than repeating traditional body-contour formulas.",
    accentHex: "#181818",
  },
  {
    id: "designer-24-yamamoto",
    name: "Yohji Yamamoto",
    label: "Yohji Yamamoto / Y-3",
    origin: "Tokyo, Japan",
    signatureStyle:
      "Poetic oversized drapery in deep sculptural black, celebrating the air (‘ma’) between body and fabric through masterful asymmetrical tailoring.",
    milestone:
      "Co-created Y-3 with Adidas (2002), launching the modern luxury-sportswear collaboration era.",
    notableWork: "Draped black wool overcoats and Y-3 sneaker-couture fusion.",
    niftNote:
      "‘Black is modest and arrogant at the same time.’ His work reveals how pure silhouette and movement shine when colour steps aside.",
    accentHex: "#262626",
  },
  {
    id: "designer-25-westwood",
    name: "Vivienne Westwood",
    label: "Vivienne Westwood",
    origin: "Derbyshire / London, UK",
    signatureStyle:
      "Rebellious British punk fused with 18th-century historical corsetry, Scottish tartan, dramatic bias draping, and climate activism.",
    milestone:
      "Shaped 1970s London punk from her King’s Road boutique; pioneered corset outerwear and championed ‘Buy Less, Choose Well, Make It Last’.",
    notableWork: "‘Pirates’ (1981), Mini-Crini skirt, and Anglomania tartan tailoring.",
    niftNote:
      "Her enduring sustainability philosophy—‘Buy Less, Choose Well, Make It Last’—anchors modern slow-fashion thinking.",
    accentHex: "#8F2D2D",
  },
  {
    id: "designer-26-balenciaga",
    name: "Cristóbal Balenciaga",
    label: "Balenciaga",
    origin: "Getaria, Spain / Paris",
    signatureStyle:
      "Pure architectural sculpture—cocoon coats, balloon hems, tunic dresses, and sack silhouettes that detached fabric from the waist.",
    milestone:
      "Called ‘The Master of Us All’ by Christian Dior and ‘the only true couturier’ by Coco Chanel for cutting, sewing, and draping every garment himself.",
    notableWork: "1951 Semi-fitted suit, 1957 Sack Dress, and 1958 Baby Doll dress.",
    niftNote:
      "A master of negative space around the collarbone and back—proving how subtle seam geometry transforms posture and grace.",
    accentHex: "#30343F",
  },
  {
    id: "designer-27-vionnet",
    name: "Madeleine Vionnet",
    label: "Vionnet",
    origin: "Chilleurs-aux-Bois / Paris, France",
    signatureStyle:
      "‘The Architect Among Dressmakers’—mathematical bias-cut silk dresses inspired by classical Greek drapery that flowed like liquid.",
    milestone:
      "Perfected the 45-degree bias cut in the 1920s, draped on miniature wooden mannequins before scaling up, and pioneered fashion copyright protection.",
    notableWork: "Handkerchief-hem bias slip dresses and cowl-neck liquid satin gowns.",
    niftNote:
      "Unlocking the natural elasticity of woven cloth on the 45-degree diagonal eliminated rigid boning and birthed modern fluid eveningwear.",
    accentHex: "#8D7B68",
  },
  {
    id: "designer-28-versace",
    name: "Gianni Versace",
    label: "Versace",
    origin: "Reggio Calabria / Milan, Italy",
    signatureStyle:
      "High-octane Mediterranean baroque luxury—gold Medusa emblems, Oroton metal-mesh drapery, bold colour clashing, and supermodel spectacle.",
    milestone:
      "Invented Oroton (fluid chainmail metal fabric) in 1982 and forged the 1990s supermodel runway era alongside pop music culture.",
    notableWork: "1994 Safety-Pin Dress and baroque silk twill print collections.",
    niftNote:
      "Showed how proprietary material innovation (Oroton mesh) and bold mythological iconography create instant global brand recall.",
    accentHex: "#B8860B",
  },
  {
    id: "designer-29-virgil",
    name: "Virgil Abloh",
    label: "Off-White / Louis Vuitton Menswear",
    origin: "Rockford, Illinois, USA",
    signatureStyle:
      "Postmodern industrial-design streetwear—ironic quotation marks, diagonal hazard stripes, zip-tie tags, and the ‘3% Rule’ of remixing archetypes.",
    milestone:
      "Trained as an architect; founded Off-White (2013) and became the first Black artistic director of Louis Vuitton Menswear (2018).",
    notableWork: "‘The Ten’ Nike deconstructed sneakers and LV ‘Heaven on Earth’ menswear.",
    niftNote:
      "Study Virgil’s ‘3% Rule’—modifying a timeless archetype by just 3% to shift its cultural meaning while keeping instant familiarity.",
    accentHex: "#3D405B",
  },
  {
    id: "designer-30-stella",
    name: "Stella McCartney",
    label: "Stella McCartney",
    origin: "London, United Kingdom",
    signatureStyle:
      "Sharp Savile Row tailoring softened with effortless British femininity—100% vegetarian, cruelty-free, and pioneering regenerative luxury materials.",
    milestone:
      "Proved luxury houses can thrive without leather, fur, or feathers; pioneered Mylo mushroom mycelium leather and Mirum plant alternatives.",
    notableWork: "Falabella vegan chain bag and mushroom-leather runway collections.",
    niftNote:
      "Global benchmark for aligning supply-chain ethics and next-generation biomaterials with sharp luxury tailoring.",
    accentHex: "#5B6D5B",
  },
];

export const FASHION_TERMS: FashionTermCard[] = [
  {
    id: "term-01-bias-cut",
    term: "Bias Cut",
    pronunciation: "/ˈbaɪ.əs kʌt/",
    originLanguage: "English / 1920s Paris Couture",
    category: "Pattern & Construction",
    definition:
      "Cutting woven fabric at a 45-degree diagonal angle to the warp and weft threads, unlocking fluid natural stretch so the garment drapes organically over body curves.",
    example: "Perfected by Madeleine Vionnet in the 1920s; iconic in liquid satin slip dresses.",
    catTip: "When illustrating bias-cut silhouettes, draw soft diagonal tension folds and fluid S-curve hems rather than stiff pleats.",
  },
  {
    id: "term-02-haute-couture",
    term: "Haute Couture",
    pronunciation: "/ˌoʊt kuːˈtʊər/",
    originLanguage: "French (‘High Sewing’)",
    category: "Industry Classification",
    definition:
      "Legally protected French designation regulated by the Fédération de la Haute Couture et de la Mode for custom, hand-sewn garments made in a Paris atelier.",
    example: "Chanel, Dior, Schiaparelli, and guest members Rahul Mishra & Gaurav Gupta.",
    catTip: "Distinguish legally certified Paris Haute Couture from luxury bespoke bridalwear or atelier demi-couture.",
  },
  {
    id: "term-03-silhouette",
    term: "Silhouette",
    pronunciation: "/ˌsɪl.uˈɛt/",
    originLanguage: "French (Étienne de Silhouette)",
    category: "Design Fundamentals",
    definition:
      "The overall outer contour or shadow outline of a garment viewed from a distance—such as A-line, Empire, Sheath, Hourglass, Mermaid, or Cocoon.",
    example: "Christian Dior’s 1947 ‘New Look’ cinched waist with a full corolla skirt.",
    catTip: "Lock in a crisp, readable outer silhouette first before adding surface prints, trims, or embroidery.",
  },
  {
    id: "term-04-pret",
    term: "Prêt-à-Porter",
    pronunciation: "/ˌprɛt.ɑː.pɔːrˈteɪ/",
    originLanguage: "French (‘Ready-to-Wear’)",
    category: "Market Tier",
    definition:
      "Standardized-size (XS–XL) factory-produced designer clothing that bridges runway creativity with accessible retail wearability.",
    example: "Seasonal collections shown at Paris, Milan, New York, London, and Lakmé Fashion Week.",
    catTip: "Understand the industry pyramid: Haute Couture (bespoke) → Prêt-à-Porter (designer RTW) → Contemporary / Mass Market.",
  },
  {
    id: "term-05-avant-garde",
    term: "Avant-Garde",
    pronunciation: "/ˌæv.ɒ̃ˈɡɑːrd/",
    originLanguage: "French (‘Vanguard’)",
    category: "Aesthetic Movement",
    definition:
      "Experimental, boundary-pushing design that challenges conventional beauty, proportion, and wearability—treating garments as wearable conceptual art.",
    example: "Rei Kawakubo (Comme des Garçons), Yohji Yamamoto, Iris van Herpen.",
    catTip: "Use avant-garde experiments in your studio to test radical volumes, then distil wearable details into commercial looks.",
  },
  {
    id: "term-06-toile",
    term: "Toile (Muslin)",
    pronunciation: "/twɑːl/",
    originLanguage: "French (‘Linen Cloth’)",
    category: "Atelier Process",
    definition:
      "A 3D test prototype garment stitched in inexpensive unbleached cotton calico or muslin to verify fit, darts, and drape before cutting final fabric.",
    example: "Couturiers pin, slash, and mark seam adjustments directly on a dress form.",
    catTip: "Match your toile’s fabric weight closely to your final textile so drape behaviour translates accurately.",
  },
  {
    id: "term-07-draping",
    term: "Draping",
    pronunciation: "/ˈdreɪ.pɪŋ/",
    originLanguage: "Old French (‘Drap’)",
    category: "Garment Engineering",
    definition:
      "Pinning and sculpting fabric directly onto a 3D mannequin (dress form) to discover organic folds, volume, and seam lines before transferring to flat paper patterns.",
    example: "Used extensively by Madame Grès, Vivienne Westwood, and Tarun Tahiliani.",
    catTip: "Pair 3D draping for intuitive organic folds with flat patternmaking for crisp tailored precision.",
  },
  {
    id: "term-08-croquis",
    term: "Croquis",
    pronunciation: "/kroʊˈkiː/",
    originLanguage: "French (‘Quick Sketch’)",
    category: "Fashion Illustration",
    definition:
      "A stylized, elongated human figure template (typically 9 to 10 heads tall in fashion vs. 7.5–8 in anatomy) used to sketch garments, movement, and fabric fall.",
    example: "Designers trace over a balanced dynamic croquis to rapidly iterate collection looks.",
    catTip: "Build a library of 3–4 confident croquis poses with natural weight shift (‘contrapposto’) to speed up ideation.",
  },
  {
    id: "term-09-moodboard",
    term: "Moodboard",
    pronunciation: "/ˈmuːd.bɔːrd/",
    originLanguage: "Design Studio Practice",
    category: "Concept Development",
    definition:
      "A curated visual collage of imagery, fabric swatches, colour palettes, typography, and cultural textures that locks the emotional direction of a collection.",
    example: "Used at the very start of every fashion collection before sketching silhouettes.",
    catTip: "Keep moodboards disciplined: one clear thesis, 4–5 balanced colour swatches, and tactile material cues.",
  },
  {
    id: "term-10-tech-pack",
    term: "Tech Pack",
    pronunciation: "/tɛk pæk/",
    originLanguage: "Apparel Production",
    category: "Industry Workflow",
    definition:
      "A comprehensive technical blueprint sent to manufacturers containing flat technical drawings (CAD flats), measurements, stitch types, fabric GSM, trims, and labels.",
    example: "Ensures a factory produces the exact pocket placement, seam allowance, and fit envisioned.",
    catTip: "Draw technical flats symmetrically in crisp black linework with clear stitch callouts and zero figure shading.",
  },
  {
    id: "term-11-grainline",
    term: "Grainline",
    pronunciation: "/ˈɡreɪn.laɪn/",
    originLanguage: "Weaving & Patternmaking",
    category: "Pattern & Construction",
    definition:
      "The direction of threads in woven fabric: lengthwise grain (parallel to warp/selvedge—strongest), crosswise grain (weft—slight give), and true bias (45°—maximum drape).",
    example: "Marked by a double-headed arrow on every paper pattern piece.",
    catTip: "Always verify grainline alignment before cutting—even a 5-degree drift causes trousers and sleeves to twist.",
  },
  {
    id: "term-12-dart",
    term: "Dart",
    pronunciation: "/dɑːrt/",
    originLanguage: "Tailoring Construction",
    category: "Pattern & Construction",
    definition:
      "A stitched wedge-shaped fold sewn into flat fabric to remove excess fullness and sculpt the cloth cleanly around 3D body curves like the bust, waist, or shoulders.",
    example: "Princess seams are created by converting waist and bust darts into continuous style lines.",
    catTip: "Rotating darts into pleats, gathers, or princess seams unlocks sculptural fit without adding extra bulk.",
  },
  {
    id: "term-13-selvedge",
    term: "Selvedge (Selvage)",
    pronunciation: "/ˈsɛl.vɪdʒ/",
    originLanguage: "Middle English (‘Self-edge’)",
    category: "Textile Science",
    definition:
      "The tightly woven, self-finished lengthwise edge of a fabric created on a loom so the cloth never unravels—especially prized on shuttle-loom Japanese denim and handloom saris.",
    example: "Red-line selvedge denim cuffs showcase the clean woven edge intentionally.",
    catTip: "Because selvedge always runs parallel to the warp, it is your fastest visual compass for identifying lengthwise grain.",
  },
  {
    id: "term-14-jacquard",
    term: "Jacquard Weave",
    pronunciation: "/dʒəˈkɑːrd/",
    originLanguage: "French (Joseph Marie Jacquard, 1804)",
    category: "Textile Science",
    definition:
      "An intricate weaving mechanism using punch-card or digital control of individual warp threads to weave complex motifs (damask, brocade, tapestry) directly into fabric structure.",
    example: "Banarasi brocades and luxury damask upholstery rely on Jacquard looms.",
    catTip: "Jacquard motifs are structurally woven into the cloth rather than printed—giving rich depth and reverse-side texture.",
  },
  {
    id: "term-15-warp-weft",
    term: "Warp & Weft",
    pronunciation: "/wɔːrp ænd wɛft/",
    originLanguage: "Old English Weaving",
    category: "Textile Science",
    definition:
      "The two perpendicular yarn systems of woven cloth: Warp threads run vertically under tension on the loom; Weft (filling) threads interlace horizontally via the shuttle.",
    example: "Plain weave (khadi), twill weave (denim diagonal), and satin weave vary warp/weft interlacing.",
    catTip: "Mixing contrasting warp and weft colours creates iridescent ‘shot silk’ (dhoop-chhaon) that shifts hue in motion.",
  },
  {
    id: "term-16-trompe-loeil",
    term: "Trompe-l’œil",
    pronunciation: "/ˌtrɒmp ˈlɔɪ/",
    originLanguage: "French (‘Deceive the Eye’)",
    category: "Surface Design",
    definition:
      "An optical-illusion print, knit, or embroidery technique that tricks the viewer into seeing 3D elements—like bows, pockets, lapels, or drapery—on a completely flat surface.",
    example: "Elsa Schiaparelli’s 1927 knitted bow sweater and Jean Paul Gaultier’s cyber prints.",
    catTip: "Effective for conceptual capsule stories where wit, shadow rendering, and unexpected scale surprise the viewer.",
  },
  {
    id: "term-17-peplum",
    term: "Peplum",
    pronunciation: "/ˈpɛp.ləm/",
    originLanguage: "Greek (‘Peplos’ tunic)",
    category: "Silhouette Detail",
    definition:
      "A short, flared or pleated overskirt ruffle attached at the waistline of a jacket, bodice, or dress to accentuate an hourglass waist-to-hip proportion.",
    example: "Signature feature of Christian Dior’s 1947 Bar Jacket and structured Indian bridal blouses.",
    catTip: "Use architectural asymmetric peplums to create waist definition above fluid wide-leg trousers or slim column skirts.",
  },
  {
    id: "term-18-raglan",
    term: "Raglan Sleeve",
    pronunciation: "/ˈræɡ.lən/",
    originLanguage: "19th Century (Lord Raglan)",
    category: "Garment Construction",
    definition:
      "A sleeve that extends in one continuous piece all the way to the collar with diagonal seams running from underarm to neckline—eliminating the shoulder seam for free movement.",
    example: "Iconic in classic trench coats, baseball tees, and ergonomic athleisure outerwear.",
    catTip: "Contrast the three core sleeve families: Set-in (tailored), Raglan (diagonal ease), and Kimono (cut-on drape).",
  },
  {
    id: "term-19-capsule",
    term: "Capsule Collection",
    pronunciation: "/ˈkæp.suːl/",
    originLanguage: "1970s London (Susie Faux)",
    category: "Merchandising",
    definition:
      "A compact, tightly edited mini-collection (usually 6–15 interchangeable pieces) unified by one colour story, theme, or collaborator—ideal for sustainable wardrobes.",
    example: "Designer-retail collaborations or seasonal travel edit collections.",
    catTip: "Editing a collection down to 6–8 cohesive looks builds far stronger brand clarity than 20 disconnected ideas.",
  },
  {
    id: "term-20-zero-waste",
    term: "Zero-Waste Patterning",
    pronunciation: "/ˈzɪə.roʊ weɪst/",
    originLanguage: "Sustainable Design",
    category: "Sustainability",
    definition:
      "Designing garment pattern pieces like an interlocking jigsaw puzzle across the full fabric width so virtually 0% textile offcuts are discarded during cutting.",
    example: "Traditional Indian saris, dhotis, Japanese kimonos, and modern Holly McQuillan patterns.",
    catTip: "Standard apparel cutting wastes ~15% of fabric—zero-waste geometry turns every rectangular gusset and cuff into intentional detail.",
  },
  {
    id: "term-21-color-blocking",
    term: "Color Blocking",
    pronunciation: "/ˈkʌl.ər ˈblɒk.ɪŋ/",
    originLanguage: "Modernist Art & Fashion",
    category: "Color Theory",
    definition:
      "Combining two or more bold, solid panels of contrasting or complementary colours within a single garment or outfit for graphic visual impact.",
    example: "Yves Saint Laurent’s 1965 Mondrian dress and Raw Mango’s jewel-toned Chanderi drapes.",
    catTip: "Apply the 60-30-10 proportion rule: 60% dominant anchor hue, 30% supporting block, and 10% sharp accent flash.",
  },
  {
    id: "term-22-atelier",
    term: "Atelier",
    pronunciation: "/ˌæt.əlˈjeɪ/",
    originLanguage: "French (‘Workshop / Studio’)",
    category: "Industry Terminology",
    definition:
      "A private creative workshop where master patternmakers (‘premières mains’), drapers, embroiderers, and designers collaboratively craft bespoke garments.",
    example: "Chanel’s Rue Cambon ateliers split into ‘flou’ (soft dressmaking) and ‘tailleur’ (tailoring).",
    catTip: "Traditional Parisian couture houses divide ateliers into ‘Flou’ (fluid draped dresses) and ‘Tailleur’ (structured jackets & coats).",
  },
  {
    id: "term-23-bespoke",
    term: "Bespoke",
    pronunciation: "/bɪˈspoʊk/",
    originLanguage: "British Savile Row (‘Be-spoken for’)",
    category: "Tailoring Tier",
    definition:
      "A garment drafted from scratch on an individual client’s unique paper pattern (never altered from a stock block), refined across multiple personal fittings.",
    example: "Savile Row suiting and custom Indian couture bridal ensembles.",
    catTip: "Bespoke drafts a brand-new pattern from zero, whereas Made-to-Measure adapts a house’s pre-existing standard block.",
  },
  {
    id: "term-24-lookbook",
    term: "Lookbook",
    pronunciation: "/ˈlʊk.bʊk/",
    originLanguage: "Fashion Editorial & PR",
    category: "Visual Communication",
    definition:
      "A curated photographic portfolio showcasing a season’s styled looks to buyers, press, and stylists—communicating the brand’s storytelling, styling, and garment movement.",
    example: "Shot cleanly after runway shows so retail buyers can inspect fabric texture and styling.",
    catTip: "Great lookbook pacing alternates full-length silhouette frames with intimate macro close-ups of fabric weave and stitching.",
  },
  {
    id: "term-25-trunk-show",
    term: "Trunk Show",
    pronunciation: "/trʌŋk ʃoʊ/",
    originLanguage: "Retail & Couture Events",
    category: "Fashion Business",
    definition:
      "An intimate, invitation-only pop-up preview where a designer presents an upcoming collection directly to VIP clients and stylists before retail release.",
    example: "Widely used by Indian couture houses across Mumbai, Delhi, Hyderabad, and London.",
    catTip: "Historically named after travelling designers carrying sample collections in steamer trunks—still a powerhouse for direct client feedback.",
  },
  {
    id: "term-26-biomimicry",
    term: "Biomimicry",
    pronunciation: "/ˌbaɪ.oʊˈmɪm.ɪ.kri/",
    originLanguage: "Greek (‘Bios’ life + ‘Mimesis’ imitate)",
    category: "Design Innovation",
    definition:
      "Translating nature’s time-tested forms, structures, and material systems—such as lotus leaf water-repellence, honeycomb strength, or fish-scale articulation—into wearable design.",
    example: "Iris van Herpen’s skeletal pleats and Velcro (inspired by burdock burrs).",
    catTip: "Look beyond literal floral prints—abstract nature’s underlying mechanics (folding wings, interlocking shells) into garment seams.",
  },
  {
    id: "term-27-circular-fashion",
    term: "Circular Fashion",
    pronunciation: "/ˈsɜːr.kjʊ.lər ˈfæʃ.ən/",
    originLanguage: "Regenerative Economics",
    category: "Sustainability",
    definition:
      "A closed-loop lifecycle where garments are designed from the start for durability, repair, resale, fiber-to-fiber recycling, or safe biodegradation—eliminating landfill waste.",
    example: "Mono-material organic cotton garments without synthetic blends so they recycle cleanly.",
    catTip: "Mono-material design (100% cotton cloth + cotton thread + removable corozo buttons) dramatically simplifies end-of-life recycling.",
  },
  {
    id: "term-28-pantone",
    term: "Pantone Matching (TCX)",
    pronunciation: "/ˈpæn.toʊn/",
    originLanguage: "Universal Color Standard",
    category: "Color Theory",
    definition:
      "A globally standardized numerical colour language allowing designers in Delhi and dye houses in Tiruppur or Milan to reproduce the exact same hue—using TCX codes for dyed cotton textiles.",
    example: "Each December, Pantone announces its Color of the Year based on global cultural trends.",
    catTip: "Specify ‘TCX’ (Textile Cotton eXtended) for dyed fabric lab dips rather than coated paper Pantone codes, which shift under daylight.",
  },
  {
    id: "term-29-surface-ornamentation",
    term: "Surface Ornamentation",
    pronunciation: "/ˈsɜːr.fɪs ˌɔːr.nə.mɛnˈteɪ.ʃən/",
    originLanguage: "Textile Design",
    category: "Surface Design",
    definition:
      "Any decorative technique applied after fabric is woven—including embroidery, block printing, tie-dye, appliqué, smocking, quilting, pleating, or laser cutting.",
    example: "Zardozi, Kantha quilting, and Ajrakh block printing are surface ornamentations; Ikat & Banarasi are structural.",
    catTip: "Remember the fundamental textile split: Structural design is built ON the loom; Surface ornamentation is added AFTER weaving.",
  },
  {
    id: "term-30-resort-wear",
    term: "Resort / Cruise Collection",
    pronunciation: "/rɪˈzɔːrt wɛər/",
    originLanguage: "Fashion Calendar",
    category: "Industry Calendar",
    definition:
      "An inter-seasonal ready-to-wear collection delivered between Autumn/Winter and Spring/Summer (Nov–Jan), originally crafted for travellers escaping winter to warm destinations.",
    example: "Chanel, Dior, and Louis Vuitton stage destination Cruise shows at global architectural landmarks.",
    catTip: "Resort and Pre-Fall deliver the longest full-price retail selling window—making them crucial commercial pillars for luxury houses.",
  },
];

export const DAILY_COLOR_PROMPTS: DailyColorPromptCard[] = [
  {
    id: "palette-01",
    title: "Jaipur Terracotta & Raw Silk",
    seasonMood: "Autumn / Craft Minimalism",
    swatches: [
      { name: "Kiln Terracotta", hex: "#B84A39", role: "Hero Accent" },
      { name: "Raw Tussar", hex: "#E6DAC6", role: "Base Canvas" },
      { name: "Cardamom Olive", hex: "#556146", role: "Trim & Lining" },
      { name: "Kajal Ink", hex: "#1B1A19", role: "Structural Shadow" },
    ],
    sketchPrompt:
      "Design an asymmetrical zero-waste resort jacket inspired by Jaipur stepwell geometry using only these four pigments.",
    timeLimitMinutes: 25,
    mediumSuggestion: "Staedtler colour pencils + 0.3mm fine liner",
  },
  {
    id: "palette-02",
    title: "Kutch Indigo & Desert Limestone",
    seasonMood: "Resort / Artisanal Utility",
    swatches: [
      { name: "Deep Vat Indigo", hex: "#20334D", role: "Primary Garment" },
      { name: "Limestone Chalk", hex: "#F2ECE1", role: "Negative Space" },
      { name: "Turmeric Ochre", hex: "#C98D32", role: "Stitch Detail" },
      { name: "Smoked Clay", hex: "#7A6A5F", role: "Hardware & Belt" },
    ],
    sketchPrompt:
      "Illustrate a modular streetwear trench coat featuring hand-stitched Ajrakh pocket panels and exaggerated lantern sleeves.",
    timeLimitMinutes: 30,
    mediumSuggestion: "Watercolour wash + dry brush texture",
  },
  {
    id: "palette-03",
    title: "Gallery Alabaster & Patina",
    seasonMood: "Couture / Architectural",
    swatches: [
      { name: "Alabaster Silk", hex: "#F6F3EC", role: "Draped Volume" },
      { name: "Oxidized Bronze", hex: "#7E6447", role: "Pleat Shadow" },
      { name: "Sage Patina", hex: "#7F8E7B", role: "Subtle Lining" },
      { name: "Obsidian Velvet", hex: "#141414", role: "Silhouette Anchor" },
    ],
    sketchPrompt:
      "Sketch a 9-head fashion croquis wearing an origami-pleated evening silhouette inspired by Brutalist concrete arches.",
    timeLimitMinutes: 25,
    mediumSuggestion: "Alcohol markers + white gel pen highlights",
  },
  {
    id: "palette-04",
    title: "Banaras Marigold & Vermilion",
    seasonMood: "Festive / Modern Heritage",
    swatches: [
      { name: "Sindoor Vermilion", hex: "#A8332A", role: "Focal Drape" },
      { name: "Marigold Zari", hex: "#D69A3A", role: "Woven Motif" },
      { name: "Plum Aubergine", hex: "#3D2434", role: "Contrast Layer" },
      { name: "Khadi Ecru", hex: "#EFE7D6", role: "Breathing Room" },
    ],
    sketchPrompt:
      "Reimagine the traditional Banarasi drape as a gender-fluid tailored trouser-and-cape ensemble for an art opening.",
    timeLimitMinutes: 30,
    mediumSuggestion: "Gouache + metallic gold ink detail",
  },
  {
    id: "palette-05",
    title: "Monsoon Malabar & Kasavu",
    seasonMood: "Spring / Tropical Quiet Luxury",
    swatches: [
      { name: "Backwater Teal", hex: "#1E4D4B", role: "Deep Accent" },
      { name: "Unbleached Cotton", hex: "#F4EFE2", role: "Hero Fabric" },
      { name: "Temple Gold", hex: "#C89B3C", role: "Selvedge Border" },
      { name: "Wet Slate", hex: "#3D4347", role: "Structure" },
    ],
    sketchPrompt:
      "Create a minimalist monsoon raincoat that references Kerala Kasavu gold-bordered proportions in translucent matte fabric.",
    timeLimitMinutes: 25,
    mediumSuggestion: "Watercolour + metallic gold pencil",
  },
  {
    id: "palette-06",
    title: "Bauhaus Loom Primary Edit",
    seasonMood: "Avant-Garde / Graphic",
    swatches: [
      { name: "Cobalt Loom", hex: "#22488A", role: "Primary Block" },
      { name: "Cadmium Red", hex: "#C83E2B", role: "Geometric Insert" },
      { name: "Ochre Grid", hex: "#DBA132", role: "Accent Collar" },
      { name: "Drafting Ivory", hex: "#F5F2EA", role: "Canvas" },
    ],
    sketchPrompt:
      "Design a colour-blocked knitwear co-ord inspired by Anni Albers’ Bauhaus weaving grids and architectural symmetry.",
    timeLimitMinutes: 25,
    mediumSuggestion: "Poster colours / brush pens",
  },
  {
    id: "palette-07",
    title: "Srinagar Chinar & Pashmina",
    seasonMood: "Winter / Soft Tailoring",
    swatches: [
      { name: "Autumn Chinar", hex: "#9E3B2E", role: "Hero Coat" },
      { name: "Natural Pashmina", hex: "#D6C6B2", role: "Layered Knit" },
      { name: "Pine Shadow", hex: "#2F4338", role: "Trouser Base" },
      { name: "Walnut Bark", hex: "#4D382B", role: "Leather Trim" },
    ],
    sketchPrompt:
      "Illustrate an oversized cocoon winter coat with woven Kani paisley cuffs and dramatic scarf-collar drapery.",
    timeLimitMinutes: 30,
    mediumSuggestion: "Soft pastels + charcoal pencil",
  },
  {
    id: "palette-08",
    title: "Udaipur Rosewater & Travertine",
    seasonMood: "Resort / Romantic Minimalism",
    swatches: [
      { name: "Dusty Rosewater", hex: "#C98B84", role: "Hero Silk" },
      { name: "Travertine Sand", hex: "#E8DFD1", role: "Base Drape" },
      { name: "Burnished Copper", hex: "#8E4B32", role: "Pleat Accent" },
      { name: "Espresso Ink", hex: "#2A211E", role: "Line Anchor" },
    ],
    sketchPrompt:
      "Sketch a bias-cut evening gown whose neckline mimics the scalloped jharokha arches of Udaipur’s lakeside palaces.",
    timeLimitMinutes: 25,
    mediumSuggestion: "Watercolour wash + coloured pencils",
  },
  {
    id: "palette-09",
    title: "Kyoto Moss & Inked Linen",
    seasonMood: "Spring / Wabi-Sabi",
    swatches: [
      { name: "Temple Moss", hex: "#5C6F4E", role: "Outer Layer" },
      { name: "Sumi Charcoal", hex: "#1F2020", role: "Wide Trouser" },
      { name: "Washi Paper", hex: "#F1ECE1", role: "Under Tunic" },
      { name: "Rust Persimmon", hex: "#B65434", role: "Tie Closure" },
    ],
    sketchPrompt:
      "Design a reversible wrap jacket combining Japanese kimono sleeves with Indian hand-quilted Kantha stitch texture.",
    timeLimitMinutes: 25,
    mediumSuggestion: "Ink wash + fine stippling pen",
  },
  {
    id: "palette-10",
    title: "Hampi Granite & Ochre Sunset",
    seasonMood: "Autumn / Sculptural Earth",
    swatches: [
      { name: "Granite Stone", hex: "#7C766D", role: "Tailored Base" },
      { name: "Hampi Ochre", hex: "#C68335", role: "Draped Sash" },
      { name: "Burnt Sienna", hex: "#8B3A26", role: "Contrast Stitch" },
      { name: "Chalk Linen", hex: "#F3EFE7", role: "Highlight" },
    ],
    sketchPrompt:
      "Translate balanced boulder formations of Hampi into a sculptural three-piece silhouette with stacked asymmetric peplums.",
    timeLimitMinutes: 30,
    mediumSuggestion: "Graphite shading + ochre/sienna pencils",
  },
  {
    id: "palette-11",
    title: "Bioluminescent Reef Couture",
    seasonMood: "Avant-Garde / Biomimicry",
    swatches: [
      { name: "Abyssal Navy", hex: "#14213D", role: "Sculptural Base" },
      { name: "Coral Biolume", hex: "#E06D53", role: "3D Fin Detail" },
      { name: "Seafoam Mist", hex: "#A3C4BC", role: "Sheer Organza" },
      { name: "Pearl Sheen", hex: "#F4F6F5", role: "Highlight" },
    ],
    sketchPrompt:
      "Design a biomimetic red-carpet look inspired by jellyfish translucency and pleated coral ribs.",
    timeLimitMinutes: 30,
    mediumSuggestion: "Markers + white gel pen linework",
  },
  {
    id: "palette-12",
    title: "Chettinad Tile & Oxblood",
    seasonMood: "Heritage / Graphic Print",
    swatches: [
      { name: "Athangudi Oxblood", hex: "#7A2323", role: "Hero Print" },
      { name: "Mustard Tile", hex: "#CFA036", role: "Geometric Motif" },
      { name: "Teal Glaze", hex: "#2A5C60", role: "Border Accent" },
      { name: "Lime Plaster", hex: "#F4EFE6", role: "Ground" },
    ],
    sketchPrompt:
      "Create a 2-by-2 repeating textile print inspired by Chettinad handmade Athangudi floor tiles and apply it to a tailored jumpsuit.",
    timeLimitMinutes: 30,
    mediumSuggestion: "Fine-tip markers + ruler geometry",
  },
  {
    id: "palette-13",
    title: "Jodhpur Cobalt & Sandstone",
    seasonMood: "Summer / Architectural Resort",
    swatches: [
      { name: "Jodhpur Blue", hex: "#355C9B", role: "Primary Tunic" },
      { name: "Fort Sandstone", hex: "#D7B996", role: "Tailored Short" },
      { name: "Sunlit Chalk", hex: "#F7F4ED", role: "Airy Trim" },
      { name: "Indigo Shadow", hex: "#1B2A4A", role: "Contrast Piping" },
    ],
    sketchPrompt:
      "Sketch a breezy summer resort look using Kota Doria translucent layering and Jodhpur blue tonal gradients.",
    timeLimitMinutes: 25,
    mediumSuggestion: "Watercolour wet-on-wet + pencil",
  },
  {
    id: "palette-14",
    title: "Toda Tribal Monochrome",
    seasonMood: "Craft / Minimal Graphic",
    swatches: [
      { name: "Unbleached Wool", hex: "#EFE8DC", role: "Primary Canvas" },
      { name: "Toda Crimson", hex: "#9E2A2B", role: "Geometric Band" },
      { name: "Charcoal Thread", hex: "#171717", role: "Counted Stitch" },
      { name: "Stone Grey", hex: "#9E978E", role: "Shadow" },
    ],
    sketchPrompt:
      "Reinterpret Nilgiri Toda embroidery’s strict red-black-ivory geometry on a structured modern varsity jacket.",
    timeLimitMinutes: 25,
    mediumSuggestion: "Black & crimson fine liners on toned paper",
  },
  {
    id: "palette-15",
    title: "Cyber-Khadi Utility",
    seasonMood: "Streetwear / Tech-Craft",
    swatches: [
      { name: "Concrete Ash", hex: "#6F7378", role: "Cargo Base" },
      { name: "Safety Vermilion", hex: "#D94E28", role: "Drawcord & Zip" },
      { name: "Raw Khadi", hex: "#E8E1D5", role: "Inner Layer" },
      { name: "Matte Onyx", hex: "#141517", role: "Hardware" },
    ],
    sketchPrompt:
      "Design a convertible urban commuter vest combining hand-spun khadi panels with modular utility pockets and cinch cords.",
    timeLimitMinutes: 25,
    mediumSuggestion: "Grey alcohol markers + red fine liner",
  },
  {
    id: "palette-16",
    title: "Pichwai Lotus Pond",
    seasonMood: "Festive / Botanical Poetry",
    swatches: [
      { name: "Night Pond Teal", hex: "#17373B", role: "Velvet Ground" },
      { name: "Lotus Petal", hex: "#D47A8A", role: "Hero Motif" },
      { name: "Antique Zari", hex: "#C89E4A", role: "Outline" },
      { name: "Leaf Olive", hex: "#5A7247", role: "Foliage" },
    ],
    sketchPrompt:
      "Illustrate a dramatic evening cape featuring an oversized asymmetrical lotus composition inspired by Nathdwara Pichwai paintings.",
    timeLimitMinutes: 30,
    mediumSuggestion: "Gouache or opaque poster colours",
  },
  {
    id: "palette-17",
    title: "Savile Row Chalkstripe",
    seasonMood: "Tailoring / Classic Reinvented",
    swatches: [
      { name: "Midnight Wool", hex: "#1C2331", role: "Suit Base" },
      { name: "Chalk Stripe", hex: "#EDEAE2", role: "Pinstripe Line" },
      { name: "Oxblood Silk", hex: "#6E232B", role: "Lining Flash" },
      { name: "Camel Hair", hex: "#B68E63", role: "Overcoat" },
    ],
    sketchPrompt:
      "Deconstruct a classic double-breasted Savile Row blazer by splicing one half into a fluid draped asymmetric saree pallu.",
    timeLimitMinutes: 30,
    mediumSuggestion: "Coloured pencils + white chalk pencil",
  },
  {
    id: "palette-18",
    title: "Shantiniketan Batik & Ochre",
    seasonMood: "Artisanal / Studio Creative",
    swatches: [
      { name: "Saffron Ochre", hex: "#C9842B", role: "Wax-Resist Base" },
      { name: "Earth Umber", hex: "#5C3A21", role: "Crackle Vein" },
      { name: "Indigo Dip", hex: "#28415C", role: "Border" },
      { name: "Cotton Ivory", hex: "#F2E9D8", role: "Highlight" },
    ],
    sketchPrompt:
      "Sketch a relaxed artistic studio tunic featuring organic crackle-batik motifs and functional sketchbook pockets.",
    timeLimitMinutes: 25,
    mediumSuggestion: "Watercolour + wax crayon resist technique",
  },
  {
    id: "palette-19",
    title: "Art Deco Mumbai Marine Drive",
    seasonMood: "Glamour / Geometric",
    swatches: [
      { name: "Seafoam Deco", hex: "#7CA69E", role: "Hero Facade" },
      { name: "Sunset Coral", hex: "#D67A61", role: "Sunburst Trim" },
      { name: "Cream Stucco", hex: "#F3ECD8", role: "Base" },
      { name: "Brass Rail", hex: "#B08944", role: "Metallic Detail" },
    ],
    sketchPrompt:
      "Translate Mumbai’s pastel Art Deco balcony curves and sunburst grilles into a sleek pleated evening column dress.",
    timeLimitMinutes: 25,
    mediumSuggestion: "Pastel pencils + metallic gold gel pen",
  },
  {
    id: "palette-20",
    title: "Schiaparelli Surrealist Pop",
    seasonMood: "Conceptual / Runway Drama",
    swatches: [
      { name: "Shocking Pink", hex: "#D42A73", role: "Focal Statement" },
      { name: "Jet Obsidian", hex: "#121212", role: "Sculpted Bodice" },
      { name: "Gilded Brass", hex: "#D1A33A", role: "Surreal Hardware" },
      { name: "Porcelain Cream", hex: "#F7F3EC", role: "Contrast" },
    ],
    sketchPrompt:
      "Create a surrealist cocktail ensemble featuring trompe-l’œil gilded buttons and an unexpected sculptural collar.",
    timeLimitMinutes: 25,
    mediumSuggestion: "Vibrant markers + gold fine pen",
  },
  {
    id: "palette-21",
    title: "Himalayan Rhododendron & Slate",
    seasonMood: "Winter / Alpine Utility",
    swatches: [
      { name: "Rhododendron Red", hex: "#B32D3B", role: "Puffer Accent" },
      { name: "Alpine Slate", hex: "#434B54", role: "Shell Fabric" },
      { name: "Glacier Mist", hex: "#E4E8EA", role: "Quilted Liner" },
      { name: "Lichen Green", hex: "#7E8E6B", role: "Webbing Strap" },
    ],
    sketchPrompt:
      "Design a sculptural quilted winter parka whose baffle stitching mirrors contour lines on a Himalayan topographic map.",
    timeLimitMinutes: 30,
    mediumSuggestion: "Coloured pencils + contour line pen",
  },
  {
    id: "palette-22",
    title: "Paithani Jewel Tapestry",
    seasonMood: "Couture / Royal Craft",
    swatches: [
      { name: "Mulberry Wine", hex: "#6B1D47", role: "Silk Body" },
      { name: "Peacock Emerald", hex: "#1A6B52", role: "Motif Accent" },
      { name: "Pure Zari Gold", hex: "#D8A12A", role: "Oblique Border" },
      { name: "Ivory Pearl", hex: "#F5EFE6", role: "Balance" },
    ],
    sketchPrompt:
      "Reimagine a traditional Paithani peacock pallu as a cropped structured bomber jacket paired with draped silk culottes.",
    timeLimitMinutes: 30,
    mediumSuggestion: "Rich coloured pencils + gold ink",
  },
  {
    id: "palette-23",
    title: "Mycelium & Regenerative Earth",
    seasonMood: "Sustainability / Future Material",
    swatches: [
      { name: "Mycelium Suede", hex: "#A88B6F", role: "Biomaterial Panel" },
      { name: "Forest Lichen", hex: "#5A6B53", role: "Organic Knit" },
      { name: "Unbleached Hemp", hex: "#EAE2D3", role: "Base Tunic" },
      { name: "Peat Soil", hex: "#382E26", role: "Sole & Trim" },
    ],
    sketchPrompt:
      "Illustrate a zero-plastic modular handbag and matching outer vest made from mushroom leather and woven hemp cord.",
    timeLimitMinutes: 25,
    mediumSuggestion: "Toned tan paper + brown/white pencils",
  },
  {
    id: "palette-24",
    title: "Assam Muga & Tea Estate",
    seasonMood: "Heritage / Golden Minimalism",
    swatches: [
      { name: "Golden Muga", hex: "#C89B3C", role: "Luminous Base" },
      { name: "Tea Leaf Green", hex: "#3A543E", role: "Contrast Drape" },
      { name: "Crimson Thread", hex: "#8E2424", role: "Woven Motif" },
      { name: "Mist Ivory", hex: "#F4EFE4", role: "Highlight" },
    ],
    sketchPrompt:
      "Design a contemporary wrap-dress silhouette inspired by the Assamese Mekhela Chador using natural golden Muga silk folds.",
    timeLimitMinutes: 25,
    mediumSuggestion: "Warm ochre pencils + watercolour wash",
  },
  {
    id: "palette-25",
    title: "Brutalist Concrete & Rust",
    seasonMood: "Architectural / Menswear",
    swatches: [
      { name: "Raw Concrete", hex: "#94928D", role: "Structured Coat" },
      { name: "Corten Rust", hex: "#A44A2C", role: "Inner Knit" },
      { name: "Shadow Charcoal", hex: "#212120", role: "Wide Pleat Pant" },
      { name: "Limestone", hex: "#EAE7E0", role: "Shirt Collar" },
    ],
    sketchPrompt:
      "Sketch an avant-garde gender-neutral overcoat inspired by Le Corbusier’s Chandigarh Capitol Complex concrete louvers.",
    timeLimitMinutes: 25,
    mediumSuggestion: "Charcoal + terracotta pastel accent",
  },
  {
    id: "palette-26",
    title: "Goa Laterite & Kunbi Check",
    seasonMood: "Resort / Slow Craft",
    swatches: [
      { name: "Laterite Red", hex: "#9F3B33", role: "Kunbi Check" },
      { name: "Salt Linen", hex: "#F6F2E9", role: "Airy Base" },
      { name: "Palm Frond", hex: "#4D6A4E", role: "Trim" },
      { name: "Driftwood", hex: "#8C7560", role: "Woven Belt" },
    ],
    sketchPrompt:
      "Create a sun-bleached resort maxi dress with adjustable rope ties paying homage to Wendell Rodricks’ Kunbi check revival.",
    timeLimitMinutes: 25,
    mediumSuggestion: "Watercolour + crisp check linework",
  },
  {
    id: "palette-27",
    title: "Rajasthani Leheriya Fiesta",
    seasonMood: "Summer / Kinetic Stripes",
    swatches: [
      { name: "Rani Magenta", hex: "#B92B5D", role: "Diagonal Wave" },
      { name: "Kesariya Saffron", hex: "#E28B28", role: "Alternating Band" },
      { name: "Parrot Lime", hex: "#6B8E3A", role: "Edge Piping" },
      { name: "Chalk Muslin", hex: "#FAF5EB", role: "Negative Wave" },
    ],
    sketchPrompt:
      "Illustrate a twirling tiered summer skirt where diagonal Leheriya wave stripes create dynamic kinetic optical movement.",
    timeLimitMinutes: 25,
    mediumSuggestion: "Brush markers + dynamic ink gestures",
  },
  {
    id: "palette-28",
    title: "Nocturne Velvet & Silver Zari",
    seasonMood: "Evening / Quiet Drama",
    swatches: [
      { name: "Ink Velvet", hex: "#14161F", role: "Primary Gown" },
      { name: "Moonlight Silver", hex: "#C8CCD4", role: "Zari Threadwork" },
      { name: "Steel Indigo", hex: "#3B4A66", role: "Organza Layer" },
      { name: "Alabaster", hex: "#F3F2EE", role: "Specular Light" },
    ],
    sketchPrompt:
      "Sketch an evening silhouette pairing matte black velvet tailoring with translucent silver-threaded Chanderi organza sleeves.",
    timeLimitMinutes: 30,
    mediumSuggestion: "Black paper or heavy ink + silver/white gel pen",
  },
  {
    id: "palette-29",
    title: "Madhubani Indigo & Vermilion",
    seasonMood: "Folk Art / Narrative Surface",
    swatches: [
      { name: "Kachni Black", hex: "#1D1B1A", role: "Fine Line Hatching" },
      { name: "Mithila Vermilion", hex: "#BC392B", role: "Bharni Fill" },
      { name: "Turmeric Yellow", hex: "#DAA12F", role: "Sun Motif" },
      { name: "Tussar Cream", hex: "#EFE4CE", role: "Fabric Ground" },
    ],
    sketchPrompt:
      "Design a modern boxy denim jacket whose back panel transforms Madhubani ‘Kachni’ fine-line fish motifs into bold embroidery.",
    timeLimitMinutes: 30,
    mediumSuggestion: "0.1mm + 0.5mm black pigment liners + colour pencils",
  },
  {
    id: "palette-30",
    title: "Origami Paper & Sculpted Ivory",
    seasonMood: "Atelier / Pure Form",
    swatches: [
      { name: "Cartridge White", hex: "#FAF8F4", role: "Folded Plane" },
      { name: "Crease Shadow", hex: "#CFC9BD", role: "Valley Fold" },
      { name: "Graphite Edge", hex: "#4A4844", role: "Ridge Line" },
      { name: "Atelier Terracotta", hex: "#B84A39", role: "Focal Pin" },
    ],
    sketchPrompt:
      "Design a wearable sculptural collar and shoulder-piece engineered solely from folded pleated planes inspired by paper origami.",
    timeLimitMinutes: 25,
    mediumSuggestion: "2B & 6B graphite shading + single terracotta accent",
  },
];

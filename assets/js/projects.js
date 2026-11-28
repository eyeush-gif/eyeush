/* =========================================================
   YOUR PROJECTS — the only file you edit to add work.

   How to add a project:
   1. Make a folder:  work/<project-slug>/   (lowercase, dashes, no spaces)
   2. Put your images inside it, named 01.jpg, 02.jpg, 03.jpg ...
      (01.jpg is the cover).
   3. Copy one { ... } block below and change the text.

   Fields:
   slug      unique id used in the URL (same as the folder name)
   title     project name
   client    who it was for / the brief it came from
   year      e.g. "2025"
   category  Branding | Campaign | Packaging | Information Design | ...
   role      what you did
   tools     list of tools
   cover     main image (shown in the work rows, lists, hero cursor trail, cat game)
   coverVideo optional .mp4 shown instead of the cover in the work rows + project hero
   featured  true = appears in "Selected work" on the home page
   summary   1–3 sentences
   sections  optional story blocks for the case-study page
   gallery   images / videos shown on the project page.
             The first one sits next to the story, the rest go in the "Explore" grid.
             { type: "image", src: "...", wide: true, caption: "" }
             { type: "video", src: "....mp4", wide: true }
             Shortcut used below: shots("slug", [2, 3, 4], [2, 4])
             = images 02, 03, 04 from work/slug/, with 02 and 04 shown wide.
   Order in this list = order on the site.
   ========================================================= */
function shots(slug, nums, wide = []) {
  return nums.map(n => ({
    type: "image",
    src: `work/${slug}/${String(n).padStart(2, "0")}.jpg`,
    wide: wide.includes(n),
  }));
}

window.PROJECTS = [
  {
    slug: "demon-post",
    title: "Demon Post",
    client: "Goa Tourism campaign",
    year: "2026",
    category: "Campaign",
    role: "Concept, Art direction, Campaign design",
    tools: ["Illustrator", "Photoshop", "InDesign"],
    cover: "work/demon-post/01.jpg",
    featured: true,
    summary: "Send your demon to Goa. One way. A tourism campaign built on Narkasur night, when Goa burns its demons: burnt-out city workers write their 'demon' on a postcard, stamp it with a Narkasur face and post it to Goa to be set on fire. Gone by sunrise.",
    sections: [
      { heading: "The problem", text: "Goa has a Diwali problem: most visitors skip the festival. Its audience has a demon problem too: a generation of tired achievers who carry one home from work every day." },
      { heading: "The idea", text: "Turn Goa into the cure. Write it. Stamp it. Burn it. The whole campaign runs as a postal system, with a collectible Narkasur stamp series, postcards and a pop-up Demon Post Office." },
      { heading: "The rollout", text: "Not adapts. Every channel does a job only it can do, from posters and social to the night mail, all building to a burn schedule that ends on Narkasur night." },
    ],
    gallery: shots("demon-post", [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16], [2, 5, 9, 12, 15, 16]),
  },
  {
    slug: "naam",
    title: "NAAM.",
    client: "International Competition, Culture Mirror",
    year: "2026",
    category: "Brand Identity",
    role: "Research, Brand strategy, Identity",
    tools: ["Illustrator", "InDesign"],
    cover: "work/naam/01.jpg",
    featured: true,
    summary: "When identity becomes an insult. A public education platform that decodes how identity-based words (caste, community, occupation) turn into everyday insults in India, and helps people unlearn them.",
    sections: [
      { heading: "The insight", text: "Starting from City of God: in broken systems, violence becomes normal and identity becomes a label. In India that violence is often linguistic. Surname becomes label, label becomes insult, insult becomes normal." },
      { heading: "The brand", text: "NAAM. speaks like an archive, not a protest. Serious, calm, evidence-based. The identity is a case file: inquiry-form grids, redaction bars, 'UNDER REVIEW' stamps, file codes and one stamp-red accent, set in IBM Plex Sans and Mono." },
      { heading: "Where it lives", text: "College corridor posters ('This was a name before it was a gaali.'), NAAM Labs workshop kits, and a social media document series designed like case files." },
    ],
    gallery: shots("naam", [2, 3, 4, 5, 6, 7, 8, 9, 10], [2, 6, 9, 10]),
  },
  {
    slug: "dromos",
    title: "Drómos",
    client: "Project Week, Lab 2 VC",
    year: "2025",
    category: "Branding",
    role: "Identity, Wordmark, Merchandise",
    tools: ["Illustrator", "Photoshop"],
    cover: "work/dromos/01.jpg",
    featured: true,
    summary: "Raw luxury in motion. An identity for a streetwear label that celebrates identity in motion: raw yet refined, rooted in Indian craft, designed for global streets.",
    sections: [
      { heading: "Philosophy", text: "Perfection is a myth. Progress is our masterpiece." },
      { heading: "The system", text: "A custom blackletter wordmark set against Trade Gothic, and a palette with purpose: charcoal black, oxidised copper, washed denim blue and warm grey. It runs across block-print garments, tote packaging ('Unbox the Journey') and a digital presence." },
    ],
    gallery: shots("dromos", [2, 3, 4, 5, 6, 7], [2, 6, 7]),
  },
  {
    slug: "eggo-system",
    title: "Eggo System",
    client: "International Workshop Week, with Maanvika Agarwal",
    year: "2026",
    category: "Information Design",
    role: "Information design, Illustration",
    tools: ["Illustrator"],
    cover: "work/eggo-system/01.jpg",
    featured: true,
    summary: "From my fridge to the world. The life of an egg: an infographic system that follows a single egg through the supply chain, home recipes and global consumption.",
    sections: [
      { heading: "The work", text: "Made in a week-long international workshop in Mumbai. Isometric farm-to-home illustrations, recipe call-outs and a world map of egg data, all held together by one very large fried egg." },
    ],
    gallery: shots("eggo-system", [2, 3], [2, 3]),
  },
  {
    slug: "roots-cafe",
    title: "Roots Cafe",
    client: "Branding, Lab 2 VC",
    year: "2025",
    category: "Branding",
    role: "Logo, Identity, Applications",
    tools: ["Illustrator", "Photoshop"],
    cover: "work/roots-cafe/01.jpg",
    featured: true,
    summary: "A way to revive yours. A logo refresh for a café built on nature, community and growth: a bold flowing 'Roots', a softer 'Cafe' and a yellow growth symbol at the heart of it.",
    sections: [
      { heading: "Colour", text: "Deep maroon (#923033), warm mustard (#D59F44) and calm teal (#3F5D67) give it warmth and a rustic, natural feel." },
      { heading: "Process", text: "Hand sketches explored roots, houses, drops and leaves before landing on the growth mark, then the identity was tested on tees and bags." },
    ],
    gallery: shots("roots-cafe", [2, 3, 4, 5, 6, 7], [2, 5]),
  },
  {
    slug: "eleftheria",
    title: "Eleftheria",
    client: "Packaging, Lab 3 VC",
    year: "2026",
    category: "Packaging",
    role: "Structure, Illustration, Prototyping",
    tools: ["Illustrator", "Paper & scalpel"],
    cover: "work/eleftheria/01.jpg",
    featured: true,
    summary: "Premium artisanal cheese, in a hexagonal box that closes with a twisting, glue-free lock. Hand-drawn cheese illustrations and a calligraphic wordmark give a small producer a premium shelf presence.",
    sections: [
      { heading: "Process", text: "Developed from flat dielines through several paper prototypes until the twist closure held on its own." },
    ],
    gallery: shots("eleftheria", [2, 3, 4, 5, 6], [2, 6]),
  },
];

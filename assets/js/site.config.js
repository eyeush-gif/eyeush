/* =========================================================
   SITE SETTINGS — edit this file to change your details.
   Everything marked PLACEHOLDER should be replaced.
   ========================================================= */
window.SITE = {
  // Your name (shown big in the hero + browser tab)
  firstName: "Eyeush",
  lastName: "",               // optional — add a surname to show it as a second line

  // Alias pinned in the two bottom corners (left word, right word)
  alias: ["eye", "ush"],

  role: "Designer & Visual Artist",
  location: "India",
  status: "Open to freelance & internships",

  bio: "Designs brands, interfaces and moving images — with a focus on bold ideas, clean systems and work that people actually remember.",

  // Big "About" sentence. Wrap a word in [square brackets] to give it a lime marker,
  // or in {curly brackets} to circle it with a scribble.
  statement: "I design brands, interfaces and moving images that feel [loud], look sharp and stick in your head like a {catchy tune}.",

  // "Disciplines" list (hover a line to highlight it)
  disciplines: [
    { name: "Brand Identity", note: "Logos, systems, packaging" },
    { name: "UX / UI",        note: "Apps, websites, prototypes" },
    { name: "Motion",         note: "Reels, type in motion, ads" },
    { name: "Campaigns",      note: "Ideas with legs" },
    { name: "Photo & Video",  note: "Street, product, stories" },
  ],

  email: "aayushasaroj@gmail.com",

  // Contact form: create a free form at https://formspree.io,
  // then paste the form ID here (the part after /f/ , e.g. "xayzkqwe").
  // Leave empty and the form will open the visitor's email app instead.
  formspreeId: "",

  // Optional: path to your CV, e.g. "assets/resume.pdf" (leave "" to hide)
  resume: "",

  socials: [
    { label: "Instagram", short: "Ig", url: "https://instagram.com/" },  // PLACEHOLDER
    { label: "Behance",   short: "Bē", url: "https://behance.net/" },    // PLACEHOLDER
    { label: "LinkedIn",  short: "in", url: "https://linkedin.com/" },   // PLACEHOLDER
  ],

  // "Experience & Education" table (newest first). Rows with the same year are grouped.
  experience: [
    { year: "'26", title: "Freelance",                         org: "Brand & UX projects",             note: "Ongoing" },
    { year: "'25", title: "Internship",                        org: "Dojo, create. communicate.",      note: "2 months" },
    { year: "'23", title: "Diploma in Visual Communication",   org: "Ecole Intuit Lab, Mumbai",        note: "'23 – now" },
    { year: "'21", title: "11th & 12th, Science",              org: "Wilson College, Mumbai",          note: "'21 – '23" },
  ],

  // "Side quests" strip: posters, mockups, experiments. Files in work/playground/.
  // type: "image" or "video" (videos autoplay muted on loop; use .mp4). ratio = the image's width / height, so the card fits it exactly (no cropping).
  playground: [
    { type: "image", src: "work/playground/01.jpg", caption: "Badimo · bottle & box", ratio: "1120 / 1400" },
    { type: "image", src: "work/playground/02.jpg", caption: "Gleamz · gold grill", ratio: "1400 / 933" },
    { type: "image", src: "work/playground/03.jpg", caption: "Maggi · Long. Silky.", ratio: "990 / 1400" },
    { type: "image", src: "work/playground/04.jpg", caption: "IKEA Diwali · bag of bags", ratio: "1080 / 1350" },
    { type: "image", src: "work/playground/05.jpg", caption: "Eyeush · you, on a shelf", ratio: "1400 / 933" },
    { type: "image", src: "work/playground/06.jpg", caption: "Maggi · before / after", ratio: "990 / 1400" },
    { type: "image", src: "work/playground/07.jpg", caption: "Gleamz · hero case", ratio: "1120 / 1400" },
    { type: "image", src: "work/playground/08.jpg", caption: "Tata Salt · station poster", ratio: "1395 / 1257" },
    { type: "image", src: "work/playground/09.jpg", caption: "Gleamz · lookbook", ratio: "1400 / 1050" },
    { type: "image", src: "work/playground/10.jpg", caption: "IKEA Diwali · ice-cream dabba", ratio: "1080 / 1350" },
    { type: "image", src: "work/playground/11.jpg", caption: "Characters · poster", ratio: "520 / 676" },
    { type: "image", src: "work/playground/12.jpg", caption: "Boroline · tube & box", ratio: "1400 / 980" },
  ],
};

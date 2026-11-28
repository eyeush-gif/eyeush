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

  // "Experience & Recognition" table. Rows with the same year are grouped.
  experience: [
    { year: "'26", title: "Freelance",              org: "Brand & UX projects",   note: "Ongoing" },
    { year: "'25", title: "Goa Tourism Campaign",   org: "Demon Post",            note: "Campaign Lead" },
    { year: "'25", title: "Design Internship",      org: "Studio Name",           note: "Intern" },        // PLACEHOLDER
    { year: "'25", title: "College Design Fest",    org: "Poster Competition",    note: "1st Place" },     // PLACEHOLDER
    { year: "'24", title: "Google UX Certificate",  org: "Coursera",              note: "Certified" },     // PLACEHOLDER
    { year: "'24", title: "B.Des / Degree",         org: "Your College",          note: "Student" },       // PLACEHOLDER
  ],

  // "Playground" strip — motion clips, photos, experiments.
  // type: "image" or "video" (videos autoplay muted on loop; use .mp4)
  playground: [
    { type: "image", src: "work/playground/01.svg", caption: "Type study" },
    { type: "image", src: "work/playground/02.svg", caption: "Poster 03" },
    { type: "image", src: "work/playground/03.svg", caption: "Motion frame" },
    { type: "image", src: "work/playground/04.svg", caption: "Street, 35mm" },
    { type: "image", src: "work/playground/05.svg", caption: "3D render" },
    { type: "image", src: "work/playground/06.svg", caption: "Logo sketch" },
    { type: "image", src: "work/playground/07.svg", caption: "Reel cut" },
  ],
};

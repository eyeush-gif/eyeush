/* =========================================================
   YOUR MOTION WORK — shown on the video sphere (home page).
   Each clip = one video. "frames" are still images used for the
   sphere tiles (the sphere repeats them to fill itself).
   Click a tile → the video plays big, with this text underneath.

   Fields:
   title    name shown on hover + under the video
   client   who / what it was for
   year, role
   summary  1–2 sentences shown under the video
   src      the .mp4
   vertical true for 9:16 videos (makes the tiles tall)
   frames   1+ still images of the video (first = poster)
   ========================================================= */
window.MOTION = [
  {
    title: "Eyeush Showreel",
    client: "Self-promotion",
    year: "2026",
    role: "Concept, Design, Animation, Edit",
    summary: "Need a designer? A 46-second reel introducing Eyeush: films, brands and 3D, with a quick tour through Demon Post, Dandi and more. Design that catches the eye.",
    src: "work/eyeush-showreel/reel.mp4",
    frames: ["work/eyeush-showreel/poster.jpg", "work/eyeush-showreel/still-01.jpg", "work/eyeush-showreel/still-02.jpg", "work/eyeush-showreel/still-03.jpg", "work/eyeush-showreel/still-04.jpg"],
  },
  {
    title: "Dandi",
    client: "Lyric film for Tata Salt",
    year: "2026",
    role: "Direction, Kinetic type, Edit",
    summary: "Desh ka namak. A 4K lyric film retelling the Dandi Salt March, from Sabarmati to the sea, in stark black-and-white with bold kinetic type, ending on a pack of Tata Salt.",
    src: "work/dandi/film.mp4",
    frames: ["work/dandi/poster.jpg", "work/dandi/still-01.jpg", "work/dandi/still-02.jpg", "work/dandi/still-03.jpg"],
  },
  {
    title: "British Rule",
    client: "Opening titles for Dandi",
    year: "2026",
    role: "Motion design",
    summary: "An aged-paper opening where 'British Rule' burns away to reveal the tricolour.",
    src: "work/dandi/opening.mp4",
    frames: ["work/dandi/opening-01.jpg", "work/dandi/opening-02.jpg"],
  },
  {
    title: "Tata Salt",
    client: "Ad spot",
    year: "2026",
    role: "Direction, Edit",
    summary: "A short Tata Salt spot: an evening at home, a cup of chai and a pinch of salt.",
    src: "work/dandi/spot.mp4",
    frames: ["work/dandi/spot-01.jpg", "work/dandi/spot-02.jpg"],
  },
  {
    title: "Dojo — Manifesto",
    client: "Dojo, create. communicate.",
    year: "2025",
    role: "Social reel, Kinetic type",
    summary: "Still using Canva? A punchy kinetic-type manifesto for the design studio Dojo: your brand deserves better. We don't just design.",
    src: "work/dojo/reel.mp4",
    vertical: true,
    frames: ["work/dojo/poster.jpg", "work/dojo/reel-02.jpg", "work/dojo/reel-03.jpg"],
  },
  {
    title: "Dojo — Work",
    client: "Dojo, create. communicate.",
    year: "2025",
    role: "Social reel, Edit",
    summary: "A fast vertical showcase of the studio's client work, cut for Instagram.",
    src: "work/dojo/work.mp4",
    vertical: true,
    frames: ["work/dojo/still-01.jpg", "work/dojo/work-02.jpg"],
  },
  {
    title: "Motion Graphic 01",
    client: "Motion Design, Lab 3 VC",
    year: "2026",
    role: "Motion design",
    summary: "A hypnotic loop of concentric rings and dashes in violet and magenta, spinning in and out of each other.",
    src: "work/motion-graphic-01/loop.mp4",
    frames: ["work/motion-graphic-01/poster.jpg", "work/motion-graphic-01/still-01.jpg"],
  },
  {
    title: "Kinetic Type",
    client: "Motion Design, Lab 3 VC",
    year: "2026",
    role: "Kinetic typography",
    summary: "A lyric typography piece that cuts between black and blush-pink frames, each line of the song landing in its own rhythm and scale.",
    src: "work/kinetic-type/film.mp4",
    frames: ["work/kinetic-type/poster.jpg", "work/kinetic-type/still-01.jpg", "work/kinetic-type/still-02.jpg"],
  },
];

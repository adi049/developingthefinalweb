import type { TeamMember } from "@/lib/types";

/**
 * Verified team presentation — names, roles and focus areas are carried over
 * exactly from the studio's existing site and portrait assets.
 * No invented biographies, credentials or statistics.
 * Portrait order, file assignment and crops follow the source asset guide.
 */
export const TEAM: TeamMember[] = [
  {
    slug: "aaditya",
    name: "Aaditya Kumar",
    displayName: "AADITYA",
    roles: ["Frontend Developer", "Website Maker"],
    credentialLine: "B.Tech Student · Footballer",
    bio: "The builder behind Luna's websites — turning brand identity into fast, responsive, carefully finished web experiences. His work pairs frontend craft with the discipline of shipping: clean structure, honest performance and interfaces that hold up on every screen size.",
    focus: [
      "Frontend Development",
      "Website Development",
      "UI Implementation",
      "Creative Web Experiences",
      "AI-assisted workflows",
    ],
    stack: ["React", "JavaScript", "HTML", "CSS", "Node.js", "Python", "C++", "SQL", "Git & GitHub"],
    photo: { src: "/images/team/aaditya.jpg", alt: "Aaditya Kumar — Frontend Developer and Website Maker at Managed By Luna" },
    objectPosition: "50% 35%",
    epithet: "The Developer",
  },
  {
    slug: "anupama",
    name: "Anupama Das",
    displayName: "ANUPAMA",
    roles: ["The Creator", "Strategy Planner"],
    credentialLine: "Life Science Student · Kathak Dancer · Kathak Teacher",
    bio: "A creative planner who brings strategy, ideas, storytelling and thoughtful direction into the work. Her Kathak practice — as dancer and teacher — is part of the same creative discipline: rhythm, research, intention, and shaping a narrative until it holds.",
    focus: [
      "Creative Strategy",
      "Content Planning",
      "Storytelling",
      "Brand Direction",
      "Research & Rhythm",
    ],
    photo: { src: "/images/team/anupama.jpg", alt: "Anupama Das — The Creator and Strategy Planner at Managed By Luna" },
    objectPosition: "50% 45%",
    epithet: "The Creator",
  },
  {
    slug: "sanjukta",
    name: "Sanjukta",
    displayName: "SANJUKTA",
    roles: ["Photographer", "Editor"],
    credentialLine: "Photography · Editing · Visual Storytelling",
    bio: "She frames light, crop and colour as language — fashion, editorial and motion held inside a single frame. From raw phone footage to a finished reel, her edits are where Luna's content finds its final shape.",
    focus: [
      "Photography",
      "Fashion Photography",
      "Photo Editing",
      "Video Editing",
      "Visual Composition",
      "Creative Direction",
      "Fashion Content",
      "Visual Storytelling",
    ],
    photo: { src: "/images/team/sanjukta.jpg", alt: "Sanjukta — Photographer and Editor at Managed By Luna" },
    objectPosition: "50% 40%",
    epithet: "The Editor",
  },
];

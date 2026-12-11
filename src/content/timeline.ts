import type { TimelineEntry } from "@/types";

export const timeline: TimelineEntry[] = [
  {
    id: "start-degree",
    date: "September 2022",
    role: "Started B.Sc. Software Engineering",
    org: "Yaşar University",
    location: "Izmir, Türkiye",
    description:
      "Started my B.Sc.: programming basics, algorithms and software development.",
    place: "izmir",
  },
  {
    id: "ambassador",
    date: "February – March 2023",
    role: "Student Ambassador & Software Engineering Representative",
    org: "Yaşar University",
    location: "Izmir, Türkiye",
    description:
      "I presented the department's projects, labs and tools to prospective students and answered technical questions from large groups.",
    place: "izmir",
  },
  {
    id: "internship",
    date: "February – March 2024",
    role: "Software Engineering Intern (AI & Data)",
    org: "Arkas Holding – Bimar IT",
    location: "Izmir, Türkiye",
    description:
      "Tested the company's in-house AI assistant, from everyday questions to edge cases and off-topic prompts, and found a response-handling bug through adversarial prompting. I also queried shipment delivery records with SQL on Oracle and Azure, and took a database project from design to implementation.",
    bullets: [
      "AI assistant evaluation",
      "Adversarial prompt testing",
      "Response logging",
      "SQL on Oracle & Azure",
      "Database design",
    ],
    place: "izmir",
    image: "/duru_internship.png",
    imagePosition: "50% 40%",
  },
  {
    id: "chess",
    date: "2024 – 2026",
    role: "Member, Yaşar Chess Club",
    org: "Yaşar University",
    location: "Izmir, Türkiye",
    description: "A member of the university chess club from 2024 until I graduated.",
    place: "izmir",
  },
  {
    id: "erasmus",
    date: "February – June 2025",
    role: "Erasmus Exchange, Applied Computer Science",
    org: "Hogeschool West-Vlaanderen",
    location: "Brugge, Belgium",
    description:
      "A semester of Applied Computer Science in Brugge, and my first experience of living and building abroad.",
    place: "europe",
    image: "/duru_erasmus.png",
    imagePosition: "50% 50%",
  },
  {
    id: "graduation",
    date: "June 2026",
    role: "Graduation",
    org: "Yaşar University",
    location: "Izmir, Türkiye",
    description: "B.Sc. Software Engineering · GPA 3.02 / 4.00.",
    bullets: [
      "Probability & Statistics (A)",
      "Applied Linear Algebra (A−)",
      "Calculus I–II",
      "Algorithms & Data Structures",
      "Automata Theory",
      "Soft Computing",
      "Neuroscience & Neurophilosophy",
    ],
    place: "izmir",
    milestone: true,
    // Tall 480×912 shot: anchor the 4:5 crop near the top to keep her head.
    image: "/duru_graduation.png",
    imagePosition: "50% 22%",
  },
];

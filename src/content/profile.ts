import type { Profile } from "@/types";

export const profile: Profile = {
  name: "Duru Gencay",
  title: "Software Engineer, AI & Data",
  location: "Izmir, Türkiye",
  heroIntro:
    "I train machine-learning models and build serverless data pipelines. Graduated June 2026; looking for a research master's in AI or an AI & data role.",
  aboutParagraphs: [
    "I'm Duru. I build machine-learning systems and the data work underneath them.",
    "I graduated in June 2026 with a B.Sc. in Software Engineering from Yaşar University in Izmir, with an Erasmus semester studying Applied Computer Science at Howest in Brugge, Belgium along the way. It was my first time living abroad.",
    "I like AI that knows when it isn't sure, and I want to point it at how we use resources.",
    "My latest project, Air Pictionary, is a webcam game where you draw in the air and race an AI to guess the word. I trained the CNNs from scratch and reached 95.6% on real air drawings, then made inference 1.8× faster (2.2 ms per sketch) with profiling and ONNX. During my internship at Arkas – Bimar IT I tested the company's in-house AI assistant and queried shipment data with SQL on Oracle and Azure. I also wrote the enemy AI for our senior game, Project RIFT, and built RailPredict, a serverless pipeline on AWS.",
    "I speak Turkish, English (C1, IELTS 7.5), and I'm learning Dutch.",
    "Next stop: a research master's applying AI to resource management, or an AI & data team.",
  ],
  languages: [
    { name: "Turkish", level: "Native", proficiency: 100 },
    { name: "English", level: "C1 · IELTS 7.5", proficiency: 85 },
    { name: "Dutch", level: "Beginner", proficiency: 25 },
  ],
  socials: [
    {
      label: "GitHub",
      href: "https://github.com/DuruGncy",
      handle: "DuruGncy",
      icon: "github",
    },
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/durugencay",
      handle: "durugencay",
      icon: "linkedin",
    },
    {
      label: "Medium",
      href: "https://medium.com/@durugencayy",
      handle: "@durugencayy",
      icon: "medium",
    },
    {
      label: "Email",
      href: "mailto:durugencayy@gmail.com",
      handle: "durugencayy@gmail.com",
      icon: "mail",
    },
  ],
  email: "durugencayy@gmail.com",
  phone: "+90 552 223 99 07",
  quickFacts: [
    "AI & data engineering",
    "PyTorch & ONNX",
    "Game AI in Unity",
    "Chess club member",
    "Learning Dutch 🇳🇱",
  ],
  portrait: {
    src: "/duru_erasmus.png",
    alt: "Duru Gencay sitting on a stone balustrade in front of the Royal Palace in Brussels",
    caption: "Brussels, Belgium · 2025 · Erasmus semester",
    position: "56% 58%",
    zoom: 1.45,
  },
  aboutFacts: [
    { label: "Based in", value: "Izmir, Türkiye" },
    { label: "Studied", value: "B.Sc. Software Engineering, Yaşar University, 2026 · GPA 3.02 / 4.00" },
    {
      label: "Coursework",
      value:
        "Probability & Statistics (A), Applied Linear Algebra (A−), Soft Computing, Neuroscience & Neurophilosophy",
    },
    { label: "Exchange", value: "Applied Computer Science, Howest, Brugge, 2025" },
    { label: "Focus", value: "Machine learning & data, AI for resource management" },
    { label: "Off the clock", value: "Chess club, Unity game AI, sci-fi & philosophy novels" },
  ],
};

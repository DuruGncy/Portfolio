import type { SkillCategory } from "@/types";

export const skills: SkillCategory[] = [
  {
    name: "Programming",
    icon: "code",
    skills: ["Python", "SQL", "Java", "C++", "JavaScript", "C#"],
  },
  {
    name: "AI & ML",
    icon: "code",
    skills: ["PyTorch", "ONNX Runtime", "MediaPipe", "Whisper", "NumPy"],
  },
  {
    name: "Databases",
    icon: "database",
    skills: ["PostgreSQL", "Oracle", "MySQL", "DynamoDB"],
  },
  {
    name: "Cloud",
    icon: "cloud",
    skills: ["AWS", "Azure", "Docker"],
  },
  {
    name: "Frameworks",
    icon: "layers",
    skills: ["React", "Node.js", "Unity 6", "Java Swing"],
  },
  {
    name: "Tools",
    icon: "wrench",
    skills: ["Git", "GitHub", "VS Code", "IntelliJ IDEA", "Jira", "Linux"],
  },
];

// One-line descriptions surfaced on hover/focus in the Skills explorer.
export const skillDescriptions: Record<string, string> = {
  // Programming
  Python: "What I use to train models, build data pipelines and write quick scripts.",
  Java: "Where I learned object-oriented programming and most of my CS basics.",
  "C++": "Taught me memory management and what the computer is actually doing.",
  "C#": "The language I wrote Project RIFT's enemy AI in.",
  JavaScript: "For browser UI logic and small Node services.",
  SQL: "I queried shipment delivery records on Oracle and Azure at Bimar IT, and I use it for database design.",
  // AI & ML
  PyTorch: "I trained and compared the CNNs behind Air Pictionary with it, from scratch.",
  "ONNX Runtime": "Exporting Air Pictionary's model to ONNX made inference 1.8× faster on a CPU.",
  MediaPipe: "Tracks the player's hand through the webcam in Air Pictionary.",
  Whisper: "Handles voice input in Air Pictionary, fully offline.",
  NumPy: "For the array work around training and data preparation.",
  // Cloud
  Azure: "Part of the data stack I queried with SQL during my internship at Bimar IT.",
  AWS: "Where I build serverless projects with Lambda, DynamoDB and EventBridge.",
  Docker: "For packaging apps so they run the same on every machine.",
  // Databases
  PostgreSQL: "My favourite relational database. It sticks closely to the SQL standard.",
  MySQL: "Used it for relational data in web projects.",
  Oracle: "I queried shipment delivery records on Oracle at Arkas – Bimar IT.",
  DynamoDB: "Stores RailPredict's time-stamped railway history for predictive analysis.",
  // Frameworks
  React: "For component-based UIs, like the page you're reading.",
  "Node.js": "For JavaScript backends and small APIs.",
  "Unity 6": "Where I built the enemy AI for Project RIFT, using NavMesh with runtime baking.",
  "Java Swing": "Desktop GUIs. Old, but it taught me how UI code is structured.",
  // Tools
  Git: "Version control for every project I work on.",
  GitHub: "Where my code is hosted and reviewed.",
  "VS Code": "My everyday editor for Python and web work.",
  "IntelliJ IDEA": "My IDE for Java projects.",
  Jira: "Planned and tracked the work on Project RIFT with it.",
  Linux: "Comfortable on the command line, which is where servers are managed.",
};

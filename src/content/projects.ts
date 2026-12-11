import type { Project } from "@/types";

export const projects: Project[] = [
  {
    id: "air-pictionary",
    name: "Air Pictionary",
    tagline: "Real-time air-drawing game, human vs AI",
    description:
      "A webcam game where you draw a word in the air and race an AI to guess it. It runs fully offline on a laptop CPU and reaches 95.6% accuracy on real air drawings.",
    technologies: ["Python", "PyTorch", "ONNX", "MediaPipe", "Whisper"],
    architecture: [
      { label: "Hand tracking", detail: "MediaPipe follows your hand through the webcam" },
      { label: "Air sketch", detail: "The hand's path becomes a sketch" },
      { label: "CNN (ONNX)", detail: "Trained from scratch on Quick, Draw!, 2.2 ms per sketch" },
      { label: "Confidence gate", detail: "The AI only answers when it's at least 95% sure" },
    ],
    details: [
      "MediaPipe hand tracking and Whisper voice input",
      "CNNs trained from scratch on Google's Quick, Draw! dataset",
      "95.6% accuracy on real air drawings",
      "1.8× faster inference with profiling and ONNX export",
    ],
    focus: ["Computer vision", "Model training", "Inference speed", "Calibrated confidence"],
    accent: "signal",
    kind: "ai",
    problem:
      "Drawing in the air is shaky, and a model trained on clean doodles doesn't expect that. I wanted a game where an AI guesses those drawings in real time, fully offline on a normal laptop CPU, and doesn't blurt out wrong answers.",
    implementation: [
      "MediaPipe tracks the player's hand through the webcam, and the hand's path becomes the sketch. Whisper handles voice input.",
      "Trained and compared CNNs from scratch on Google's Quick, Draw! dataset.",
      "Added simulated hand shake as data augmentation, so the training drawings look more like real air drawings.",
      "Profiled the pipeline and exported the model to ONNX, which made inference 1.8× faster: 2.2 ms per sketch.",
      "Added a 95% confidence threshold, so the AI only answers when it's sure.",
    ],
    challenges: [
      "Closing the gap between clean dataset drawings and shaky drawings made in the air.",
      "Keeping everything fast enough for a live game on a laptop CPU, with no GPU and no internet.",
      "Deciding when the AI should stay quiet instead of guessing wrong.",
    ],
    lessons: [
      "Augmentation that copies the real input's flaws matters as much as the model itself.",
      "Profile before optimising: the export and the measurements showed where the time actually went.",
      "A model that knows when it isn't sure is more useful than one that always answers.",
    ],
    github: "https://github.com/DuruGncy/air-pictionary",
  },
  {
    id: "project-rift",
    name: "Project RIFT",
    tagline: "Enemy AI for a team-built Unity 6 game",
    description:
      "Our senior project: a Unity game built by a team of three. My part was the enemy AI, with enemies that find their way around obstacles and chase the player, even on maps the game generates itself.",
    technologies: ["Unity 6", "C#", "NavMesh", "Game AI"],
    pillars: [
      {
        title: "Enemy AI",
        detail:
          "Enemies move around obstacles and chase the player. This was my part of the project.",
        icon: "ai",
      },
      {
        title: "Runtime NavMesh baking",
        detail:
          "The navigation mesh is baked at runtime, so enemies also work on maps the game generates automatically.",
        icon: "navmesh",
      },
      {
        title: "Pathfinding comparison",
        detail:
          "I compared NavMesh, a custom A* and flocking. NavMesh kept the game at 60 FPS with many enemies on screen.",
        icon: "compare",
      },
      {
        title: "Team architecture",
        detail:
          "Our team built the game on ScriptableObjects and object pooling, so settings live in assets and enemies are reused.",
        icon: "scriptable",
      },
    ],
    details: [
      "Enemy AI that avoids obstacles and chases the player",
      "Unity NavMesh with runtime baking on generated maps",
      "NavMesh vs custom A* vs flocking",
      "60 FPS with many enemies on screen",
    ],
    focus: ["Game AI", "Pathfinding", "Performance", "Teamwork"],
    accent: "aegean",
    kind: "game",
    problem:
      "Our maps are generated automatically, so they don't exist until the game runs. Enemies still have to find their way around obstacles to the player, and the game has to stay smooth with many of them on screen.",
    implementation: [
      "Programmed the enemies to move around obstacles and chase the player, using Unity's NavMesh.",
      "Baked the NavMesh at runtime, so it covers each generated map as soon as it's built.",
      "Built three approaches side by side: NavMesh, a custom A* and flocking.",
      "Chose NavMesh, which kept the game running smoothly at 60 FPS with many enemies on screen.",
      "Fitted the AI into the team's architecture: ScriptableObjects for settings and object pooling for enemies. We planned the work in Jira and shipped it through GitHub.",
    ],
    challenges: [
      "Navigation has to work on maps that change every run, not on a level built by hand.",
      "Choosing between three pathfinding methods that each make different trade-offs.",
      "Keeping the frame rate steady as the number of enemies grows.",
      "Splitting the work across a team of three, so the AI fits the systems my teammates built.",
    ],
    lessons: [
      "Measuring several options beats picking the one that sounds best.",
      "Runtime baking makes generated levels and good navigation work together.",
      "On a team project, agreeing on shared systems early makes each person's part easier to plug in.",
    ],
    github: "https://github.com/Arfushs/SeniorProject/tree/main",
  },
  {
    id: "railpredict-ai",
    name: "RailPredict AI",
    tagline: "Serverless pipeline for Belgian railway data",
    description:
      "A scalable, low-cost serverless pipeline that collects real-time Belgian railway data on a schedule and stores the history in DynamoDB for predictive analysis. It's pay-per-use, so it costs nothing while idle.",
    technologies: ["Python", "AWS Lambda", "DynamoDB", "EventBridge"],
    architecture: [
      { label: "EventBridge", detail: "Starts the pipeline on a fixed schedule" },
      { label: "Lambda", detail: "Fetches the latest railway information" },
      { label: "Data Processing", detail: "Cleans each payload and gives it one consistent shape" },
      { label: "DynamoDB", detail: "Keeps a time-stamped history for predictive analysis" },
    ],
    details: [
      "EventBridge schedules data collection",
      "Lambda functions process incoming railway information",
      "DynamoDB stores historical data",
      "Data can later be used for predictive analysis",
    ],
    focus: ["Serverless architecture", "Scalability", "Cost efficiency", "Cloud automation"],
    accent: "signal",
    kind: "cloud",
    problem:
      "Live Belgian railway data disappears as soon as it's replaced, so there's no history to look back on. To study delays and patterns, I first needed something that collects the data on its own, every time, and costs almost nothing in between.",
    implementation: [
      "An Amazon EventBridge rule starts the pipeline on a fixed schedule, so no server has to stay up between runs.",
      "A Python Lambda function fetches the latest railway information.",
      "A processing step cleans each payload and puts it in the same shape before it's stored.",
      "Records go into DynamoDB with keys built for time-series reads, so I can query the history of a line or station over time.",
      "Everything is pay-per-use. When nothing runs, it costs nothing.",
    ],
    challenges: [
      "Choosing DynamoDB partition and sort keys that make time-series queries cheap, instead of falling back on full scans.",
      "Making collection idempotent, so a retry or two overlapping runs don't write the same record twice.",
      "Staying inside Lambda's timeout, cold-start delays and the free tier at the same time.",
      "Dealing with the upstream API's rate limits and occasional failures by retrying.",
    ],
    lessons: [
      "For a job that runs on a schedule, serverless makes sense: you pay when it runs, not while it waits.",
      "With time-series data, the key design decides most of the cost and the query speed.",
      "Logging and cost are easier to plan at the start than to add afterwards.",
    ],
    github: "https://github.com/DuruGncy/RailPredict-AI",
  },
];

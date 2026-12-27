export type StackIconKey =
  | "agent"
  | "bot"
  | "cloud"
  | "database"
  | "docker"
  | "ethers"
  | "expo"
  | "express"
  | "gemini"
  | "git"
  | "github"
  | "hardhat"
  | "javascript"
  | "linux"
  | "mariadb"
  | "mongodb"
  | "mysql"
  | "network"
  | "nextjs"
  | "nodejs"
  | "opencode"
  | "openjdk"
  | "postgresql"
  | "postman"
  | "rabbitmq"
  | "react"
  | "redis"
  | "search"
  | "solidity"
  | "spring"
  | "tailwind"
  | "typescript"
  | "vercel";

export type StackItem = {
  name: string;
  icon: StackIconKey;
};

export type StackGroup = {
  id: string;
  label: string;
  items: StackItem[];
};

export const stackGroups: StackGroup[] = [
  {
    id: "languages",
    label: "Languages",
    items: [
      { name: "Java", icon: "openjdk" },
      { name: "JavaScript", icon: "javascript" },
      { name: "TypeScript", icon: "typescript" },
    ],
  },
  {
    id: "backend",
    label: "Backend",
    items: [
      { name: "Spring Framework", icon: "spring" },
      { name: "Node.js", icon: "nodejs" },
      { name: "Express", icon: "express" },
      { name: "REST APIs", icon: "network" },
      { name: "RabbitMQ", icon: "rabbitmq" },
    ],
  },
  {
    id: "database",
    label: "Database",
    items: [
      { name: "PostgreSQL", icon: "postgresql" },
      { name: "MySQL", icon: "mysql" },
      { name: "MariaDB", icon: "mariadb" },
      { name: "MSSQL", icon: "database" },
      { name: "MongoDB", icon: "mongodb" },
      { name: "Redis", icon: "redis" },
      { name: "DynamoDB", icon: "database" },
    ],
  },
  {
    id: "frontend",
    label: "Frontend",
    items: [
      { name: "React", icon: "react" },
      { name: "React Native", icon: "expo" },
      { name: "Next.js", icon: "nextjs" },
      { name: "Tailwind CSS", icon: "tailwind" },
    ],
  },
  {
    id: "web3",
    label: "Web3",
    items: [
      { name: "Solidity", icon: "solidity" },
      { name: "Hardhat", icon: "hardhat" },
      { name: "Ethers.js", icon: "ethers" },
    ],
  },
  {
    id: "cloud",
    label: "Cloud & DevOps",
    items: [
      { name: "AWS S3", icon: "cloud" },
      { name: "Docker", icon: "docker" },
      { name: "Vercel", icon: "vercel" },
      { name: "Linux", icon: "linux" },
    ],
  },
  {
    id: "workflow",
    label: "AI & Workflow",
    items: [
      { name: "Gemini", icon: "gemini" },
      { name: "ChatGPT", icon: "bot" },
      { name: "OpenCode", icon: "opencode" },
      { name: "Agent Skills", icon: "agent" },
      { name: "Postman", icon: "postman" },
      { name: "Git", icon: "git" },
      { name: "GitHub", icon: "github" },
    ],
  },
];

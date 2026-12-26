export type Experience = {
  organization: string;
  role: string;
  period: string;
  location?: string;
  summary?: string;
  highlights?: string[];
  technologies?: string[];
};

export const experiences: Experience[] = [
  {
    organization: "Apps Cyclone Technology JSC",
    role: "Blockchain Developer Intern",
    period: "Jun 2026 – Aug 2026",
    summary:
      "Completed an intensive 8-week training program in DApp architecture and Web3 development, then designed and shipped the DeFi Banking capstone independently.",
    highlights: [
      "Programmed and deployed ERC-20 and ERC-721 (NFT) tokens using Hardhat and Remix.",
      "Built TypeScript and ethers.js scripts for smart contract interaction, wallet connections, and secure transaction signing.",
      "Designed the DeFi Banking capstone end to end, including access control, whitelist checks, and secure withdrawal flows.",
    ],
    technologies: ["Solidity", "Hardhat", "Remix", "TypeScript", "Ethers.js", "ERC-20", "ERC-721"],
  },
];

export const profile = {
  name: "Huỳnh Ánh Hưng",
  asciiName: "Huynh Anh Hung",
  seoNames: ["Huynh Anh Hung", "Huỳnh Ánh Hưng", "HuynhAnhHung", "DarqPL"],
  handle: "DarqPL",
  title: "Backend Developer",
  secondaryTitle: "Web3 Developer",
  location: "Ho Chi Minh City, Vietnam",
  email: "anhhung020904@gmail.com",
  status: "Open to work",
  preferredOpportunities: ["Java", "Spring Boot", "Backend", "Web3"],
  tagline: "Backend-focused developer building with Java, Spring Boot, and Web3.",
  summary:
    "Final-year Software Engineering student building backend systems with Java and Spring Boot, and smart contracts with Solidity. I turn ideas into working products, from AI learning platforms to DeFi protocols.",
  about:
    "I’m a final-year Software Engineering student at Industrial University of Ho Chi Minh City, focused on Java, Spring Boot, backend systems, and Web3. I enjoy exploring new technologies and turning what I learn into working products — from AI-powered learning platforms and realtime chat apps to on-chain DeFi protocols. I like digging into technical problems, learning independently, and moving projects from idea to completion without overcomplicating the process.",
} as const;

export type Profile = typeof profile;

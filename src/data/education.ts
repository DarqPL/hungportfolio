export type Education = {
  school: string;
  degree?: string;
  field?: string;
  period?: string;
  location?: string;
  relevantAreas?: string[];
  technologies?: string[];
};

export const education: Education[] = [
  {
    school: "Industrial University of Ho Chi Minh City",
    degree: "Software Engineering",
    field: "GPA 3.32 / 4.0",
    period: "2022 – 2026 (Expected)",
    location: "Ho Chi Minh City, Vietnam",
    relevantAreas: ["Certification: TOEIC 750 (2026 – 2028)"],
  },
];

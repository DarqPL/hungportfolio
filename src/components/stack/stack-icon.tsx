import {
  siDocker,
  siEthers,
  siExpo,
  siExpress,
  siGit,
  siGithub,
  siGooglegemini,
  siJavascript,
  siLinux,
  siMariadb,
  siMongodb,
  siMysql,
  siNextdotjs,
  siNodedotjs,
  siOpencode,
  siOpenjdk,
  siPostgresql,
  siPostman,
  siRabbitmq,
  siReact,
  siRedis,
  siSolidity,
  siSpring,
  siTailwindcss,
  siTypescript,
  siVercel,
} from "simple-icons";
import type { StackIconKey } from "@/data/stack";

type SimpleIcon = {
  path: string;
  slug: string;
  title: string;
};

type StackIconProps = {
  icon: StackIconKey;
  label: string;
};

const brandIcons: Partial<Record<StackIconKey, SimpleIcon>> = {
  docker: siDocker,
  ethers: siEthers,
  expo: siExpo,
  express: siExpress,
  gemini: siGooglegemini,
  git: siGit,
  github: siGithub,
  javascript: siJavascript,
  linux: siLinux,
  mariadb: siMariadb,
  mongodb: siMongodb,
  mysql: siMysql,
  nextjs: siNextdotjs,
  nodejs: siNodedotjs,
  opencode: siOpencode,
  openjdk: siOpenjdk,
  postgresql: siPostgresql,
  postman: siPostman,
  rabbitmq: siRabbitmq,
  react: siReact,
  redis: siRedis,
  solidity: siSolidity,
  spring: siSpring,
  tailwind: siTailwindcss,
  typescript: siTypescript,
  vercel: siVercel,
};

export function StackIcon({ icon, label }: StackIconProps) {
  const brandIcon = brandIcons[icon];

  return (
    <span
      className="inline-grid size-5 shrink-0 place-items-center text-muted-foreground transition-colors group-hover:text-foreground"
      aria-hidden="true"
      title={label}
    >
      {brandIcon ? <BrandSvg icon={brandIcon} /> : fallbackIcons[icon]}
    </span>
  );
}

function BrandSvg({ icon }: { icon: SimpleIcon }) {
  return (
    <svg viewBox="0 0 24 24" className="size-4" role="img">
      <path fill="currentColor" d={icon.path} />
    </svg>
  );
}

const strokeProps = {
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  strokeWidth: 1.7,
};

const fallbackIcons: Partial<Record<StackIconKey, React.ReactNode>> = {
  agent: (
    <svg viewBox="0 0 24 24" className="size-4">
      <path {...strokeProps} d="M12 3v4M12 17v4M3 12h4M17 12h4" />
      <path {...strokeProps} d="M8.5 8.5h7v7h-7z" />
      <path {...strokeProps} d="m8.5 8.5-3-3M15.5 8.5l3-3M8.5 15.5l-3 3M15.5 15.5l3 3" />
    </svg>
  ),
  bot: (
    <svg viewBox="0 0 24 24" className="size-4">
      <path {...strokeProps} d="M12 3v3M7 8h10a3 3 0 0 1 3 3v5a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-5a3 3 0 0 1 3-3Z" />
      <path {...strokeProps} d="M9 13h.01M15 13h.01M9.5 17h5" />
    </svg>
  ),
  network: (
    <svg viewBox="0 0 24 24" className="size-4">
      <circle {...strokeProps} cx="12" cy="5" r="2" />
      <circle {...strokeProps} cx="6" cy="17" r="2" />
      <circle {...strokeProps} cx="18" cy="17" r="2" />
      <path {...strokeProps} d="m11 7-4 8M13 7l4 8M8 17h8" />
    </svg>
  ),
  cloud: (
    <svg viewBox="0 0 24 24" className="size-4">
      <path
        {...strokeProps}
        d="M7 18a4 4 0 0 1-.6-7.95A5.5 5.5 0 0 1 17 9.5a4.25 4.25 0 0 1 .25 8.5H7Z"
      />
    </svg>
  ),
  database: (
    <svg viewBox="0 0 24 24" className="size-4">
      <ellipse {...strokeProps} cx="12" cy="6" rx="6.5" ry="2.75" />
      <path {...strokeProps} d="M5.5 6v6c0 1.52 2.91 2.75 6.5 2.75s6.5-1.23 6.5-2.75V6" />
      <path {...strokeProps} d="M5.5 12v6c0 1.52 2.91 2.75 6.5 2.75s6.5-1.23 6.5-2.75v-6" />
    </svg>
  ),
  hardhat: (
    <svg viewBox="0 0 24 24" className="size-4">
      <path {...strokeProps} d="M4 17.5h16" />
      <path {...strokeProps} d="M6 17.5v-2.75a6 6 0 0 1 12 0V17.5" />
      <path {...strokeProps} d="M10 8V5.5h4V8" />
    </svg>
  ),
  search: (
    <svg viewBox="0 0 24 24" className="size-4">
      <circle {...strokeProps} cx="11" cy="11" r="6.5" />
      <path {...strokeProps} d="m16 16 4.5 4.5" />
    </svg>
  ),
};

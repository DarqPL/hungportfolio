export type ToolSlug =
  | "json-formatter"
  | "jwt-decoder"
  | "timestamp-converter"
  | "hash-generator"
  | "base64-url-codec"
  | "http-status-reference";

export type Tool = {
  slug: ToolSlug;
  name: string;
  category: string;
  tagline: string;
  description: string;
};

export const tools: Tool[] = [
  {
    slug: "json-formatter",
    name: "JSON Formatter",
    category: "Data",
    tagline: "Format, validate, and minify JSON without leaving your browser.",
    description:
      "Format, validate, and minify JSON in your browser with custom indentation, clear error messages, and one-click copy.",
  },
  {
    slug: "jwt-decoder",
    name: "JWT Decoder",
    category: "Security",
    tagline: "Decode JWT headers and payloads and inspect registered claims locally.",
    description:
      "Decode a JSON Web Token header and payload, inspect exp, iat, and nbf claims, and check expiry — entirely in your browser.",
  },
  {
    slug: "timestamp-converter",
    name: "Timestamp Converter",
    category: "Time",
    tagline: "Convert Unix timestamps to ISO, UTC, local time, and back.",
    description:
      "Convert Unix timestamps in seconds or milliseconds to ISO 8601, UTC, and local time, or turn any date string into Unix time.",
  },
  {
    slug: "hash-generator",
    name: "Hash Generator",
    category: "Security",
    tagline: "Generate SHA-1, SHA-256, SHA-384, and SHA-512 hashes with Web Crypto.",
    description:
      "Generate SHA-1, SHA-256, SHA-384, and SHA-512 hashes from text locally using the browser Web Crypto API.",
  },
  {
    slug: "base64-url-codec",
    name: "Base64 & URL Codec",
    category: "Encoding",
    tagline: "Encode and decode Base64 and URL strings with full UTF-8 support.",
    description:
      "Encode and decode Base64 and URL-encoded strings with UTF-8 support, useful for tokens, query strings, and API payloads.",
  },
  {
    slug: "http-status-reference",
    name: "HTTP Status Reference",
    category: "Reference",
    tagline: "A quick, searchable reference for common HTTP status codes.",
    description:
      "Searchable reference for common HTTP status codes from 1xx to 5xx with concise descriptions of when to use each one.",
  },
];

export function getToolBySlug(slug: string) {
  return tools.find((tool) => tool.slug === slug);
}

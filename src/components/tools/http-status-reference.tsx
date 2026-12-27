"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { inputClass, ToolButton } from "./tool-ui";

type StatusCode = {
  code: number;
  name: string;
  description: string;
};

const STATUS_CODES: StatusCode[] = [
  { code: 100, name: "Continue", description: "The server received the request headers and the client should continue sending the body." },
  { code: 101, name: "Switching Protocols", description: "The server is switching protocols as requested by the client, such as upgrading to WebSocket." },
  { code: 102, name: "Processing", description: "The server has received and is processing the request, but no response is available yet (WebDAV)." },
  { code: 103, name: "Early Hints", description: "Used to return some response headers before the final response is ready." },
  { code: 200, name: "OK", description: "The request succeeded and the response contains the requested representation." },
  { code: 201, name: "Created", description: "The request succeeded and a new resource was created, usually returned by POST or PUT." },
  { code: 202, name: "Accepted", description: "The request has been accepted for processing, but processing is not complete yet." },
  { code: 204, name: "No Content", description: "The request succeeded and there is no response body to return." },
  { code: 206, name: "Partial Content", description: "The server is delivering part of the resource, often in response to a Range header." },
  { code: 301, name: "Moved Permanently", description: "The resource has permanently moved to the URL given in the Location header." },
  { code: 302, name: "Found", description: "The resource temporarily resides at a different URL." },
  { code: 303, name: "See Other", description: "The client should fetch the result with a GET request to the URL in the Location header." },
  { code: 304, name: "Not Modified", description: "The cached representation is still valid and the client can reuse it." },
  { code: 307, name: "Temporary Redirect", description: "The request should be repeated at another URL with the same HTTP method." },
  { code: 308, name: "Permanent Redirect", description: "The resource has permanently moved and the request method must not change." },
  { code: 400, name: "Bad Request", description: "The server cannot process the request due to malformed syntax or invalid parameters." },
  { code: 401, name: "Unauthorized", description: "Authentication is required and has failed or has not been provided." },
  { code: 402, name: "Payment Required", description: "Reserved for future use; sometimes used for paid APIs or payment-related flows." },
  { code: 403, name: "Forbidden", description: "The server understood the request but refuses to authorize it." },
  { code: 404, name: "Not Found", description: "The server cannot find the requested resource." },
  { code: 405, name: "Method Not Allowed", description: "The request method is known but not supported for the target resource." },
  { code: 408, name: "Request Timeout", description: "The server closed the connection because the client took too long to send the request." },
  { code: 409, name: "Conflict", description: "The request conflicts with the current state of the target resource." },
  { code: 410, name: "Gone", description: "The target resource is no longer available and is unlikely to return." },
  { code: 413, name: "Content Too Large", description: "The request body is larger than the server is willing or able to process." },
  { code: 415, name: "Unsupported Media Type", description: "The request payload format is not supported by the server." },
  { code: 418, name: "I'm a Teapot", description: "An April Fools' status code from RFC 2324, sometimes used as an easter egg." },
  { code: 422, name: "Unprocessable Content", description: "The request is well-formed but contains semantic errors, common for validation failures." },
  { code: 429, name: "Too Many Requests", description: "The client has sent too many requests in a given amount of time (rate limiting)." },
  { code: 500, name: "Internal Server Error", description: "The server encountered an unexpected condition that prevented it from completing the request." },
  { code: 501, name: "Not Implemented", description: "The server does not support the functionality required to fulfill the request." },
  { code: 502, name: "Bad Gateway", description: "The server, acting as a gateway or proxy, received an invalid response from an upstream server." },
  { code: 503, name: "Service Unavailable", description: "The server is not ready to handle the request, often due to overload or maintenance." },
  { code: 504, name: "Gateway Timeout", description: "The gateway or proxy did not receive a timely response from an upstream server." },
];

const GROUPS = ["all", "1xx", "2xx", "3xx", "4xx", "5xx"] as const;
type Group = (typeof GROUPS)[number];

function matchesGroup(code: number, group: Group) {
  if (group === "all") return true;
  return String(code).startsWith(group[0]);
}

function codeClass(code: number) {
  if (code < 200) return "text-muted-foreground";
  if (code < 300) return "text-accent-foreground";
  if (code < 500) return "text-foreground";
  return "text-destructive";
}

export function HttpStatusReference() {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<Group>("all");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return STATUS_CODES.filter((item) => {
      if (!matchesGroup(item.code, group)) return false;
      if (!needle) return true;
      return (
        String(item.code).includes(needle) ||
        item.name.toLowerCase().includes(needle) ||
        item.description.toLowerCase().includes(needle)
      );
    });
  }, [query, group]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by code, name, or description…"
          aria-label="Search HTTP status codes"
          className={cn(inputClass, "sm:flex-1")}
        />
        <div className="flex shrink-0 flex-wrap gap-1.5">
          {GROUPS.map((item) => (
            <ToolButton
              key={item}
              type="button"
              onClick={() => setGroup(item)}
              aria-pressed={group === item}
              className={cn(
                "min-h-9 px-2.5",
                group === item && "border-foreground bg-foreground text-background hover:bg-accent",
              )}
            >
              {item === "all" ? "All" : item}
            </ToolButton>
          ))}
        </div>
      </div>

      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
        {filtered.length} {filtered.length === 1 ? "status" : "statuses"}
      </p>

      {filtered.length > 0 ? (
        <ul className="divide-y divide-border border-y border-border">
          {filtered.map((item) => (
            <li
              key={item.code}
              className="grid gap-1.5 py-3.5 sm:grid-cols-[64px_190px_1fr] sm:items-baseline sm:gap-4"
            >
              <span className={cn("font-mono text-sm font-semibold", codeClass(item.code))}>
                {item.code}
              </span>
              <span className="text-sm font-medium text-foreground">{item.name}</span>
              <span className="text-sm leading-6 text-muted-foreground">{item.description}</span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="border border-dashed border-border bg-card/40 p-6 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">
            No status codes match your search.
          </p>
        </div>
      )}
    </div>
  );
}

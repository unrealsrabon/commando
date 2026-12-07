import type { Tool } from "../../types";

const wpscan: Tool = {
  id: "wpscan",
  name: "WPScan",
  binary: "wpscan",
  category: "Web",
  summary: "WordPress security scanner for plugins, themes, users and logins.",
  docsUrl: "https://github.com/wpscanteam/wpscan",
  fields: [
    {
      id: "url",
      label: "Target URL (--url)",
      kind: "text",
      hero: true,
      contextKey: "URL",
      valueFlag: "--url",
      required: true,
      placeholder: "https://target/",
    },
    {
      id: "enumerate",
      label: "Enumerate (-e)",
      kind: "select",
      group: "Enumeration",
      clearable: true,
      defaultOption: "vpu",
      options: [
        { id: "vpu", label: "Vuln plugins + users", tokens: ["-e", "vp,u"] },
        { id: "ap", label: "All plugins", tokens: ["-e", "ap"] },
        { id: "u", label: "Users only", tokens: ["-e", "u"] },
        { id: "vt", label: "Vuln themes", tokens: ["-e", "vt"] },
      ],
    },
    {
      id: "usernames",
      label: "Usernames (-U)",
      kind: "text",
      group: "Brute force",
      contextKey: "USER",
      valueFlag: "-U",
      placeholder: "admin",
    },
    {
      id: "passwords",
      label: "Password list (-P)",
      kind: "text",
      group: "Brute force",
      contextKey: "WORDLIST",
      valueFlag: "-P",
      placeholder: "/usr/share/wordlists/rockyou.txt",
    },
    {
      id: "apiToken",
      label: "API token (--api-token)",
      kind: "text",
      group: "Options",
      valueFlag: "--api-token",
      placeholder: "WPVulnDB token (optional)",
    },
    {
      id: "randomAgent",
      label: "Random User-Agent",
      kind: "toggle",
      group: "Options",
      onTokens: ["--random-user-agent"],
    },
  ],
  presets: [
    { id: "enum", label: "Enum plugins + users", set: { enumerate: "vpu", randomAgent: true } },
    { id: "allplugins", label: "All plugins", set: { enumerate: "ap", randomAgent: true } },
  ],
};

export default wpscan;

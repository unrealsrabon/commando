import type { Tool } from "../../types";

const whatweb: Tool = {
  id: "whatweb",
  name: "WhatWeb",
  binary: "whatweb",
  category: "Web",
  summary: "Identify CMS, web frameworks, server versions and technologies.",
  docsUrl: "https://github.com/urbanadventurer/WhatWeb",
  fields: [
    {
      id: "url",
      label: "Target URL",
      kind: "text",
      hero: true,
      contextKey: "URL",
      positional: true,
      required: true,
      placeholder: "https://target/",
    },
    {
      id: "aggression",
      label: "Aggression (-a)",
      kind: "select",
      group: "Scan",
      clearable: true,
      defaultOption: "1",
      options: [
        { id: "1", label: "1 (Stealthy)", tokens: ["-a", "1"], explain: "Single HTTP request per target." },
        { id: "3", label: "3 (Aggressive)", tokens: ["-a", "3"], explain: "Extra requests for deeper fingerprinting." },
        { id: "4", label: "4 (Heavy)", tokens: ["-a", "4"] },
      ],
    },
    {
      id: "verbose",
      label: "Verbose (-v)",
      kind: "toggle",
      group: "Output",
      onTokens: ["-v"],
    },
    {
      id: "follow",
      label: "Follow redirects",
      kind: "toggle",
      group: "Behaviour",
      onTokens: ["--follow-redirect=always"],
    },
  ],
  presets: [
    { id: "quick", label: "Quick", set: { aggression: "1", follow: true } },
    { id: "deep", label: "Aggressive", set: { aggression: "3", verbose: true, follow: true } },
  ],
};

export default whatweb;

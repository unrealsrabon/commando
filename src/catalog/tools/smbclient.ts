import type { Tool } from "../../types";

const smbclient: Tool = {
  id: "smbclient",
  name: "smbclient",
  binary: "smbclient",
  category: "Network & AD",
  summary: "List and browse SMB/CIFS file shares on Windows and Samba hosts.",
  docsUrl: "https://www.samba.org/samba/docs/current/man-html/smbclient.1.html",
  fields: [
    {
      id: "mode",
      label: "Action",
      kind: "select",
      group: "Target",
      defaultOption: "list",
      options: [
        { id: "list", label: "List shares (-L)", tokens: [] },
        { id: "connect", label: "Connect to share", tokens: [] },
      ],
    },
    {
      id: "host",
      label: "Target host",
      kind: "text",
      hero: true,
      contextKey: "RHOST",
      valueFlag: "-L",
      template: "//{value}",
      required: true,
      when: { mode: "list" },
      placeholder: "10.10.10.5",
    },
    {
      id: "share",
      label: "Share name",
      kind: "text",
      hero: true,
      positional: true,
      template: "//{RHOST}/{value}",
      required: true,
      when: { mode: "connect" },
      placeholder: "backups",
      help: "Uses RHOST from the Context bar (//{RHOST}/<share>).",
    },
    {
      id: "anon",
      label: "No password (-N)",
      kind: "toggle",
      group: "Auth",
      defaultOn: true,
      onTokens: ["-N"],
      help: "Try anonymous/null login without prompting for a password.",
    },
    {
      id: "user",
      label: "Username (-U)",
      kind: "text",
      group: "Auth",
      contextKey: "USER",
      valueFlag: "-U",
      when: { anon: false },
      placeholder: "admin",
    },
  ],
  presets: [
    { id: "anonList", label: "List (anonymous)", set: { mode: "list", anon: true } },
    { id: "authList", label: "List (user)", set: { mode: "list", anon: false } },
  ],
};

export default smbclient;

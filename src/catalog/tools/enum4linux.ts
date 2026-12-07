import type { Tool } from "../../types";

const enum4linux: Tool = {
  id: "enum4linux-ng",
  name: "enum4linux-ng",
  binary: "enum4linux-ng",
  category: "Network & AD",
  summary: "Next-gen SMB, RPC and NetBIOS enumeration for Windows and Samba hosts.",
  docsUrl: "https://github.com/cddmp/enum4linux-ng",
  fields: [
    {
      id: "target",
      label: "Target",
      kind: "text",
      hero: true,
      contextKey: "RHOST",
      positional: true,
      required: true,
      placeholder: "10.10.10.5",
    },
    {
      id: "all",
      label: "All simple enum (-A)",
      kind: "toggle",
      group: "Enumeration",
      defaultOn: true,
      onTokens: ["-A"],
      help: "Run users, groups, shares, OS info and policy checks.",
    },
    {
      id: "user",
      label: "Username (-u)",
      kind: "text",
      group: "Auth",
      contextKey: "USER",
      valueFlag: "-u",
      placeholder: "optional",
    },
    {
      id: "password",
      label: "Password (-p)",
      kind: "text",
      group: "Auth",
      contextKey: "PASS",
      valueFlag: "-p",
      placeholder: "optional",
    },
    {
      id: "jsonOut",
      label: "Save JSON (-oJ)",
      kind: "text",
      group: "Output",
      valueFlag: "-oJ",
      placeholder: "enum4linux",
    },
  ],
};

export default enum4linux;

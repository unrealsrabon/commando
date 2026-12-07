/**
 * Tool catalog registry.
 *
 * Every tool is a self-contained definition file. Registering a new tool means
 * importing it here — the UI, search and command builder pick it up automatically.
 */

import type { Tool } from "../types";
import nmap from "./tools/nmap";
import rustscan from "./tools/rustscan";
import subfinder from "./tools/subfinder";
import amass from "./tools/amass";
import dig from "./tools/dig";
import katana from "./tools/katana";
import ffuf from "./tools/ffuf";
import gobuster from "./tools/gobuster";
import feroxbuster from "./tools/feroxbuster";
import nuclei from "./tools/nuclei";
import sqlmap from "./tools/sqlmap";
import wpscan from "./tools/wpscan";
import whatweb from "./tools/whatweb";
import secretfinder from "./tools/secretfinder";
import nxc from "./tools/nxc";
import smbclient from "./tools/smbclient";
import evilwinrm from "./tools/evilwinrm";
import enum4linux from "./tools/enum4linux";
import hydra from "./tools/hydra";
import hashcat from "./tools/hashcat";
import john from "./tools/john";
import curl from "./tools/curl";
import ssh from "./tools/ssh";

export const TOOLS: Tool[] = [
  nmap,
  rustscan,
  subfinder,
  amass,
  dig,
  whatweb,
  katana,
  ffuf,
  gobuster,
  feroxbuster,
  nuclei,
  sqlmap,
  wpscan,
  secretfinder,
  nxc,
  smbclient,
  evilwinrm,
  enum4linux,
  hydra,
  hashcat,
  john,
  curl,
  ssh,
];

/** Display order for tool categories in the sidebar. */
export const CATEGORY_ORDER = [
  "Reconnaissance",
  "Web",
  "Network & AD",
  "Passwords",
  "Utility",
] as const;

export function getTool(id: string): Tool | undefined {
  return TOOLS.find((t) => t.id === id);
}

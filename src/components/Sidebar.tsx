/**
 * Left sidebar: a searchable, categorized index of everything Commando offers.
 *
 * Two sections — Tools (command builders) and Workstation (payloads, privesc,
 * cheat-sheets) — share one list style. Pinned items float to the top.
 */

import { useEffect, useMemo, useState } from "react";
import { CATEGORY_ORDER, TOOLS } from "../catalog";
import { WORKSTATION, WORKSTATION_CATEGORY_ORDER } from "../workstation";

export interface Selection {
  section: "tools" | "workstation";
  id: string;
}

interface Entry {
  id: string;
  name: string;
  category: string;
  summary: string;
  section: "tools" | "workstation";
}

const LS_PINNED = "commando.pinned.v1";

function loadPinned(): string[] {
  try {
    const raw = localStorage.getItem(LS_PINNED);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function groupByCategory(entries: Entry[], order: readonly string[]): [string, Entry[]][] {
  const map = new Map<string, Entry[]>();
  for (const e of entries) {
    const list = map.get(e.category) ?? [];
    list.push(e);
    map.set(e.category, list);
  }
  const known = order.filter((c) => map.has(c)).map((c) => [c, map.get(c)!] as [string, Entry[]]);
  const rest = [...map.keys()].filter((c) => !order.includes(c)).map((c) => [c, map.get(c)!] as [string, Entry[]]);
  return [...known, ...rest];
}

export function Sidebar({
  selection,
  onSelect,
}: {
  selection: Selection;
  onSelect: (s: Selection) => void;
}) {
  const [query, setQuery] = useState("");
  const [pinned, setPinned] = useState<string[]>(loadPinned);
  const q = query.trim().toLowerCase();

  useEffect(() => {
    try {
      localStorage.setItem(LS_PINNED, JSON.stringify(pinned));
    } catch {
      /* ignore */
    }
  }, [pinned]);

  const toolEntries = useMemo<Entry[]>(
    () => TOOLS.map((t) => ({ id: t.id, name: t.name, category: t.category, summary: t.summary, section: "tools" })),
    [],
  );
  const wsEntries = useMemo<Entry[]>(
    () => WORKSTATION.map((w) => ({ id: w.id, name: w.name, category: w.category, summary: w.summary, section: "workstation" })),
    [],
  );

  const filtered = useMemo(() => {
    if (!q) return { tools: toolEntries, ws: wsEntries };
    const match = (e: Entry) =>
      e.name.toLowerCase().includes(q) ||
      e.summary.toLowerCase().includes(q) ||
      e.category.toLowerCase().includes(q);
    return { tools: toolEntries.filter(match), ws: wsEntries.filter(match) };
  }, [q, toolEntries, wsEntries]);

  const pinnedSet = useMemo(() => new Set(pinned), [pinned]);
  const isPinnedKey = (e: Entry) => pinnedSet.has(`${e.section}:${e.id}`);

  const pinnedEntries = useMemo(
    () => [...filtered.tools, ...filtered.ws].filter((e) => pinnedSet.has(`${e.section}:${e.id}`)),
    [filtered, pinnedSet],
  );
  const unpinnedTools = useMemo(
    () => filtered.tools.filter((e) => !pinnedSet.has(`${e.section}:${e.id}`)),
    [filtered.tools, pinnedSet],
  );
  const unpinnedWs = useMemo(
    () => filtered.ws.filter((e) => !pinnedSet.has(`${e.section}:${e.id}`)),
    [filtered.ws, pinnedSet],
  );

  const toolGroups = groupByCategory(unpinnedTools, CATEGORY_ORDER);
  const wsGroups = groupByCategory(unpinnedWs, WORKSTATION_CATEGORY_ORDER);
  const empty = filtered.tools.length === 0 && filtered.ws.length === 0;

  const togglePin = (e: React.MouseEvent, item: Entry) => {
    e.stopPropagation();
    const key = `${item.section}:${item.id}`;
    setPinned((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  };

  const renderItem = (item: Entry) => {
    const active = selection.section === item.section && selection.id === item.id;
    const isPinned = isPinnedKey(item);
    return (
      <div
        key={`${item.section}-${item.id}`}
        role="button"
        tabIndex={0}
        className={`sb-item ${active ? "active" : ""}`}
        onClick={() => onSelect({ section: item.section, id: item.id })}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelect({ section: item.section, id: item.id });
          }
        }}
      >
        <div className="n">{item.name}</div>
        <button
          type="button"
          className={`sb-pin ${isPinned ? "on" : ""}`}
          title={isPinned ? "Unpin" : "Pin to top"}
          onClick={(e) => togglePin(e, item)}
        >
          {isPinned ? "★" : "☆"}
        </button>
      </div>
    );
  };

  return (
    <div className="pane sidebar">
      <div className="sb-search">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search tools, payloads, cheat-sheets…"
        />
      </div>

      <div className="sb-list">
        {empty && <div className="sb-empty">Nothing matches “{query}”.</div>}

        {pinnedEntries.length > 0 && (
          <>
            <div className="sb-section">Pinned</div>
            {pinnedEntries.map(renderItem)}
          </>
        )}

        {unpinnedTools.length > 0 && (
          <>
            <div className="sb-section">Tools</div>
            {toolGroups.map(([cat, items]) => (
              <div key={`t-${cat}`}>
                <div className="sb-cat">{cat}</div>
                {items.map(renderItem)}
              </div>
            ))}
          </>
        )}

        {unpinnedWs.length > 0 && (
          <>
            <div className="sb-section">Workstation</div>
            {wsGroups.map(([cat, items]) => (
              <div key={`w-${cat}`}>
                <div className="sb-cat">{cat}</div>
                {items.map(renderItem)}
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}

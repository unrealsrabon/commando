/**
 * The command builder panel for one tool.
 *
 * Holds the field values, assembles the live command through the engine, and
 * offers Copy/Run. Everything above the dock is generated from the tool's field
 * definitions, so this component never needs to know which tool it is showing.
 */

import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { Tool } from "../types";
import {
  applyPresetValues,
  assemble,
  defaultValues,
  isFieldActive,
  SUBCOMMAND_KEY,
  type FieldValue,
  type FieldValues,
} from "../engine/assemble";
import { useSession } from "../state/session";
import { useConnection } from "../state/connection";
import { useTerminals } from "../state/terminals";
import { FieldControl } from "./FieldControl";
import { useCopy } from "./useCopy";

/** Resolve what a hero/text field currently shows, honoring session binding. */
function boundValue(
  ownValue: FieldValue | undefined,
  sessionValue: string | undefined,
): string {
  if (ownValue !== undefined && String(ownValue) !== "") return String(ownValue);
  return sessionValue ?? "";
}


/** Highlight <placeholders> and {TOKENS} so gaps are obvious in the preview. */
function renderPreview(command: string): ReactNode {
  const parts = command.split(/(<[^>]+>|\{[A-Z_]+\})/g);
  return parts.map((part, i) =>
    /^(<[^>]+>|\{[A-Z_]+\})$/.test(part) ? (
      <span className="ph" key={i}>
        {part}
      </span>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}

export function CommandBuilder({
  tool,
  onRequestConnect,
}: {
  tool: Tool;
  onRequestConnect: () => void;
}) {
  const { values: session, set: setSession } = useSession();
  const { status } = useConnection();

  const { runInActive, runInNewTab } = useTerminals();
  const [values, setValues] = useState<FieldValues>(() => defaultValues(tool));
  const [unlinked, setUnlinked] = useState<Record<string, boolean>>({});
  const [useSudo, setUseSudo] = useState(false);
  const [customCmd, setCustomCmd] = useState<string | null>(null);
  const [copied, copy] = useCopy();

  // Reset field values whenever the selected tool changes.
  useEffect(() => {
    setValues(defaultValues(tool));
    setUnlinked({});
    setUseSudo(false);
    setCustomCmd(null);
  }, [tool]);

  const setValue = (id: string, v: FieldValue) => {
    setCustomCmd(null);
    setValues((prev) => ({ ...prev, [id]: v }));
  };

  const toggleUnlink = (id: string) => {
    setCustomCmd(null);
    setUnlinked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const applyPreset = (set: Record<string, string | number | boolean>) => {
    setCustomCmd(null);
    setValues((prev) => applyPresetValues(tool, prev, set));
  };

  const assembled = useMemo(
    () => assemble(tool, values, session, unlinked),
    [tool, values, session, unlinked],
  );
  const baseCommand = useSudo ? `sudo ${assembled.command}` : assembled.command;
  const effectiveCommand = customCmd !== null ? customCmd : baseCommand;
  const connected = status === "connected";
  const ready = customCmd !== null ? customCmd.trim().length > 0 : assembled.missing.length === 0;

  const hero = tool.fields.find((f) => f.hero && isFieldActive(f, values));
  const rest = tool.fields.filter((f) => !f.hero && isFieldActive(f, values));

  // Group non-hero fields by their optional group label, preserving array order.
  const groups: { name: string | undefined; fields: typeof rest }[] = [];
  for (const field of rest) {
    const last = groups[groups.length - 1];
    if (last && last.name === field.group) last.fields.push(field);
    else groups.push({ name: field.group, fields: [field] });
  }

  const run = () => {
    if (!connected) {
      onRequestConnect();
      return;
    }
    runInActive(effectiveCommand);
  };

  const runNew = () => {
    if (!connected) {
      onRequestConnect();
      return;
    }
    runInNewTab(effectiveCommand, tool.name);
  };

  return (
    <div className="rp">
      <div className="rp-head">
        <div className="rp-eyebrow">{tool.category}</div>
        <div className="rp-title">
          <h1>{tool.name}</h1>
          <span className="bin">{tool.binary}</span>
        </div>
        <div className="rp-summary">{tool.summary}</div>
        {tool.docsUrl && (
          <a className="rp-docs" href={tool.docsUrl} target="_blank" rel="noreferrer">
            Documentation ↗
          </a>
        )}
      </div>

      <div className="rp-body">
        {tool.presets && tool.presets.length > 0 && (
          <div className="presets">
            {tool.presets.map((p) => (
              <button key={p.id} className="preset" title={p.description} onClick={() => applyPreset(p.set)}>
                {p.label}
              </button>
            ))}
          </div>
        )}

        {tool.subcommand && (
          <div className="field">
            <div className="field-row">
              <span className="field-label">{tool.subcommand.label}</span>
            </div>
            <div className="seg">
              {tool.subcommand.options.map((opt) => (
                <button
                  key={opt.id}
                  className={values[SUBCOMMAND_KEY] === opt.id ? "on" : ""}
                  onClick={() => setValue(SUBCOMMAND_KEY, opt.id)}
                  title={opt.explain}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {hero && (
          <div className="hero">
            <label>
              <span>{hero.label}</span>
              {hero.contextKey && (
                <button
                  type="button"
                  className={`bound ${unlinked[hero.id] ? "off" : ""}`}
                  title={
                    unlinked[hero.id]
                      ? "Unlinked from Context bar (click to re-link)"
                      : "Linked to Context bar (click to unlink)"
                  }
                  onClick={() => toggleUnlink(hero.id)}
                >
                  {unlinked[hero.id] ? `× ${hero.contextKey}` : `↔ ${hero.contextKey}`}
                </button>
              )}
            </label>
            <input
              value={boundValue(
                values[hero.id],
                hero.contextKey && !unlinked[hero.id] ? session[hero.contextKey] : undefined,
              )}
              placeholder={hero.placeholder}
              spellCheck={false}
              autoComplete="off"
              onChange={(e) => {
                setValue(hero.id, e.target.value);
                if (hero.contextKey && !unlinked[hero.id]) setSession(hero.contextKey, e.target.value);
              }}
            />
            {hero.help && <div className="field-help" style={{ marginTop: 8 }}>{hero.help}</div>}
          </div>
        )}


        {groups.map((g, i) => (
          <div className="group" key={g.name ?? `g${i}`}>
            {g.name && <div className="group-title">{g.name}</div>}
            {g.fields.map((field) => (
              <FieldControl
                key={field.id}
                field={field}
                value={values[field.id]}
                onChange={(v) => setValue(field.id, v)}
                unlinked={unlinked[field.id]}
                onToggleUnlink={field.contextKey ? () => toggleUnlink(field.id) : undefined}
              />
            ))}
          </div>
        ))}
      </div>

      <div className="dock">
        <div className="dock-bar">
          <button
            type="button"
            className={`dock-toggle ${useSudo ? "on" : ""}`}
            onClick={() => {
              setCustomCmd(null);
              setUseSudo((s) => !s);
            }}
            title="Prepend sudo"
          >
            sudo
          </button>
          <button
            type="button"
            className={`dock-toggle ${customCmd !== null ? "on" : ""}`}
            onClick={() => setCustomCmd((c) => (c === null ? baseCommand : null))}
            title={customCmd !== null ? "Return to auto-built command" : "Edit command manually"}
          >
            {customCmd !== null ? "Reset" : "Edit"}
          </button>
        </div>
        {customCmd !== null ? (
          <textarea
            className="dock-cmd dock-cmd-edit"
            rows={2}
            spellCheck={false}
            value={customCmd}
            onChange={(e) => setCustomCmd(e.target.value)}
          />
        ) : (
          <div className="dock-cmd">{renderPreview(baseCommand)}</div>
        )}
        <div className="dock-actions">
          <button className="btn" onClick={() => copy(effectiveCommand)}>
            {copied ? "Copied" : "Copy"}
          </button>
          {connected && (
            <button
              className="btn"
              onClick={runNew}
              disabled={!ready}
              title="Run in a fresh terminal tab"
            >
              New tab
            </button>
          )}
          <button className="btn primary" onClick={run} disabled={connected && !ready}>
            {connected ? "Run" : "Connect to run"}
          </button>
        </div>
        {!ready && customCmd === null && (
          <div className="dock-note">Fill in: {assembled.missing.join(", ")}</div>
        )}
      </div>
    </div>
  );
}


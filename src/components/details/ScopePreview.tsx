"use client";

import { useId, useState } from "react";
import styles from "./Details.module.scss";

type ScopeOption = {
  label: string;
  programs: { name: string; unit?: string }[];
  // A line under the list title, e.g. the related faculty a department page names.
  subtitle?: string;
};

type ScopeItem = {
  // A small heading over the column, e.g. "On a faculty page".
  label: string;
  page: string;
  // The form's options, worded as on that page type.
  options: ScopeOption[];
  // Which option is chosen at first (index).
  start?: number;
};

// An admin setting above the page it changes. The radio buttons work: choosing
// another option changes the program list visitors see below.
export function ScopePreview({ setting, list, items, note }: { setting: string; list: string; items: ScopeItem[]; note?: string }) {
  return (
    <div className={styles.scope}>
      <ul className={styles.scopeItems}>
        {items.map((item) => (
          <ScopeColumn key={item.label} item={item} setting={setting} list={list} />
        ))}
      </ul>
      {note && <p className={styles.workflowNote}>{note}</p>}
    </div>
  );
}

function ScopeColumn({ item, setting, list }: { item: ScopeItem; setting: string; list: string }) {
  const name = useId();
  const [chosen, setChosen] = useState(item.start ?? 0);

  return (
    <li>
      <small className={styles.scopeLabel}>{item.label}</small>
      <fieldset className={styles.scopeAdmin}>
        <small>Site admin</small>
        <span className={styles.scopeTry} aria-hidden="true">
          Try it: pick an option
        </span>
        <legend>{setting}</legend>
        <ul>
          {item.options.map((o, i) => (
            <li key={o.label} className={i === chosen ? styles.scopeOn : undefined}>
              <label>
                <input type="radio" name={name} checked={i === chosen} onChange={() => setChosen(i)} />
                {/* A hidden bold copy keeps the space the chosen (bold) text needs,
                    so picking an option never makes its line wrap and the box jump. */}
                <span className={styles.scopeText}>
                  <span>{o.label}</span>
                  <span aria-hidden="true">{o.label}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
      <div className={styles.scopeArrow}>
        <i aria-hidden="true" />
        <small>Visitors see</small>
      </div>
      <div className={styles.scopePage}>
        <small>{item.page}</small>
        <b>{list}</b>
        {/* Every option's list sits in the same spot; only the chosen one shows.
            The box keeps the height of the longest list, so nothing below jumps. */}
        <div className={styles.scopeLists} aria-live="polite">
          {item.options.map((o, i) => (
            <div key={o.label} className={styles.scopeList} hidden={i !== chosen}>
              {o.subtitle && <span className={styles.scopeSubtitle}>{o.subtitle}</span>}
              <ul>
                {o.programs.map((program) => (
                  <li key={program.name}>
                    <span>{program.name}</span>
                    {program.unit && <small>{program.unit}</small>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </li>
  );
}

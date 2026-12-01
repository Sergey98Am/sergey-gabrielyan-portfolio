import { ReactNode } from "react";
import styles from "./Details.module.scss";

// Small diagrams and summaries for the Details pages.
// They replace screenshots of settings: easy to read for everyone,
// with a YAML link as proof for developers.

type RelationProps = {
  from: string;
  fromType?: string;
  field: string;
  note?: string;
  to: string;
  toType?: string;
};

// Two boxes joined by an arrow: "Department → Faculty".
export function Relation({ from, fromType, field, note, to, toType }: RelationProps) {
  return (
    <div className={styles.relation}>
      <div className={styles.node}>
        <b>{from}</b>
        {fromType && <small>{fromType}</small>}
      </div>
      <div className={styles.link}>
        <span>{field}</span>
        <i aria-hidden="true" />
        {note && <small>{note}</small>}
      </div>
      <div className={styles.node}>
        <b>{to}</b>
        {toType && <small>{toType}</small>}
      </div>
    </div>
  );
}

type PartsProps = {
  name: string;
  type?: string;
  rows: [string, string[]][];
};

// One box with what belongs to it: its own content, roles, menu…
export function Parts({ name, type, rows }: PartsProps) {
  return (
    <div className={styles.parts}>
      <div className={styles.node}>
        <b>{name}</b>
        {type && <small>{type}</small>}
      </div>
      {rows.map(([label, items]) => (
        <div key={label} className={styles.partsRow}>
          <small>{label}</small>
          <ul>
            {items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

// A short list of settings: "Required: Yes".
export function FactCard({ rows }: { rows: [string, string][] }) {
  return (
    <dl className={styles.card}>
      {rows.map(([term, value]) => (
        <div key={term}>
          <dt>{term}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

// A small table; the first cell of each row is its heading.
export function FactTable({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className={styles.table}>
      <table>
        <thead>
          <tr>
            {head.map((cell) => (
              <th key={cell} scope="col">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]}>
              {row.map((cell, i) =>
                i === 0 ? (
                  <th key={i} scope="row">
                    {cell}
                  </th>
                ) : (
                  <td key={i}>{cell}</td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// A link to a config file, as proof.
export function YamlLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className={styles.yaml} href={href} target="_blank" rel="noopener noreferrer">
      {children} ↗
    </a>
  );
}

// A row of small rounded labels, e.g. the modules used.
export function Chips({ items }: { items: string[] }) {
  return (
    <ul className={styles.chips}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

// Groups the diagram, the YAML link and the buttons of one item, with even spacing.
export function DetailsBlock({ children }: { children: ReactNode }) {
  return <div className={styles.block}>{children}</div>;
}

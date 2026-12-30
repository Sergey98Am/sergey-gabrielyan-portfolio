import Link from "next/link";
import { ReactNode } from "react";
import styles from "./Details.module.scss";

// Small diagrams and summaries for the Details pages.
// They replace screenshots of settings: easy to read for everyone,
// with a YAML link as proof for developers.

type RelationProps = {
  from: string;
  fromType?: string;
  field?: string;
  // Plain words on the arrow, e.g. "belongs to", shown instead of the field name.
  label?: string;
  note?: string;
  to: string;
  toType?: string;
};

// Two boxes joined by an arrow: "Department → Faculty".
export function Relation({ from, fromType, field, label, note, to, toType }: RelationProps) {
  return (
    <div className={styles.relation}>
      <div className={styles.node}>
        <b>{from}</b>
        {fromType && <small>{fromType}</small>}
      </div>
      <div className={styles.link}>
        <span className={label ? styles.linkLabel : undefined}>{label ?? field}</span>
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
  name?: string;
  type?: string;
  // Several boxes that share the same rows, e.g. Faculty and Department.
  nodes?: { name: string; type?: string }[];
  rows: [string, string[]][];
};

// One box with what belongs to it: its own content, roles, menu…
export function Parts({ name, type, nodes, rows }: PartsProps) {
  const boxes = nodes ?? (name ? [{ name, type }] : []);
  return (
    <div className={styles.parts}>
      <div className={styles.nodes}>
        {boxes.map((box) => (
          <div key={box.name} className={styles.node}>
            <b>{box.name}</b>
            {box.type && <small>{box.type}</small>}
          </div>
        ))}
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

type WorkflowLane = {
  label: string;
  nodes: string[];
  links: { action: string; who?: string }[];
};

// Approval steps: states joined by arrows, each arrow with its action and who does it.
export function Workflow({ lanes, note }: { lanes: WorkflowLane[]; note?: string }) {
  return (
    <div className={styles.workflow}>
      {lanes.map((lane) => (
        <div key={lane.label} className={styles.lane}>
          <small className={styles.laneLabel}>{lane.label}</small>
          <ol className={styles.steps}>
            {lane.nodes.map((node, i) => (
              <li key={node} className={styles.stepItem}>
                <span className={styles.state}>{node}</span>
                {lane.links[i] && (
                  <span className={styles.move}>
                    <span className={styles.action}>{lane.links[i].action}</span>
                    <i aria-hidden="true" />
                    {lane.links[i].who && <small>{lane.links[i].who}</small>}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </div>
      ))}
      {note && <p className={styles.workflowNote}>{note}</p>}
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

// Settings explained in plain words: the sentence first, the Drupal setting under it.
// `introStart`, `field` and `introEnd` add a sentence above the list, with the field name in code font.
export function Explained({
  rows,
  field,
  introStart,
  introEnd,
  note,
}: {
  rows: [string, string][];
  field?: string;
  introStart?: string;
  introEnd?: string;
  // A small gray note under the list.
  note?: string;
}) {
  const list = (
    <ul className={styles.explained}>
      {rows.map(([plain, setting]) => (
        <li key={setting}>
          <span aria-hidden="true">✓</span>
          <div>
            <p>{plain}</p>
            <code>{setting}</code>
          </div>
        </li>
      ))}
    </ul>
  );
  if (!field && !note) return list;
  return (
    <div className={styles.explainedWrap}>
      {field && (
        <p className={styles.explainedIntro}>
          {introStart}
          <code>{field}</code>
          {introEnd}
        </p>
      )}
      {list}
      {note && <p className={styles.workflowNote}>{note}</p>}
    </div>
  );
}

// A small table; the first cell of each row is its heading.
// On phones each row becomes a card: its heading in a shaded strip,
// then every cell with its column name above it (from data-label).
// `links` (one per row, optional) turns the row heading into a link to that page.
export function FactTable({ head, rows, links }: { head: string[]; rows: string[][]; links?: (string | undefined)[] }) {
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
          {rows.map((row, r) => (
            <tr key={row[0]}>
              {row.map((cell, i) =>
                i === 0 ? (
                  <th key={i} scope="row">
                    {links?.[r] ? (
                      <a href={links[r]} target="_blank" rel="noopener noreferrer">
                        {cell} ↗
                      </a>
                    ) : (
                      cell
                    )}
                  </th>
                ) : (
                  <td key={i} data-label={head[i]}>
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

type LiveLink = { label: string; href: string; note: string };

// Links to real pages, each in a small box with a short note.
// Live site pages open in a new tab (↗), pages of this portfolio in the same one (→).
export function LiveLinks({ items }: { items: LiveLink[] }) {
  return (
    <ul className={styles.liveLinks}>
      {items.map((item) => {
        const internal = item.href.startsWith("/");
        const content = (
          <>
            <span className={styles.liveLabel}>
              {item.label} {internal ? "→" : "↗"}
            </span>
            <span className={styles.liveNote}>{item.note}</span>
          </>
        );
        return (
          <li key={item.href}>
            {internal ? (
              <Link href={item.href}>{content}</Link>
            ) : (
              <a href={item.href} target="_blank" rel="noopener noreferrer">
                {content}
              </a>
            )}
          </li>
        );
      })}
    </ul>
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

type ModuleItem = { name: string; href?: string };

// The modules a page uses, one row per kind. Contributed and custom modules link to their code.
export function Modules({ contrib, custom, core }: { contrib?: ModuleItem[]; custom?: ModuleItem[]; core?: string[] }) {
  const rows: [string, ModuleItem[]][] = [
    ["Contributed", contrib ?? []],
    ["Custom", custom ?? []],
    ["Drupal core", (core ?? []).map((name) => ({ name }))],
  ];
  return (
    <div className={styles.modules}>
      {rows
        .filter(([, items]) => items.length > 0)
        .map(([label, items]) => (
          <div key={label} className={styles.partsRow}>
            <small>{label}</small>
            <ul>
              {items.map((item) => (
                <li key={item.name} className={item.href ? styles.linkChip : undefined}>
                  {item.href ? (
                    <a href={item.href} target="_blank" rel="noopener noreferrer">
                      {item.name} ↗
                    </a>
                  ) : (
                    item.name
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
    </div>
  );
}

// A row of small rounded labels.
export function Chips({ items }: { items: string[] }) {
  return (
    <ul className={styles.chips}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

// One item: its heading, its description and its block.
// The description sits close to the heading, and the block a bit further down.
// `line` adds a thin line above it (the items of "How it's built").
export function DetailsItem({ children, line = true }: { children: ReactNode; line?: boolean }) {
  return <div className={`${styles.item} ${line ? styles.itemLine : ""}`}>{children}</div>;
}

// Groups the diagram, the YAML link and the buttons of one item, with even spacing.
export function DetailsBlock({ children }: { children: ReactNode }) {
  return <div className={styles.block}>{children}</div>;
}

type Shape = { label: string; ratio: string; note?: string };

// Shapes drawn to scale, all the same height, so the change of shape is easy to see.
// `label` names the row, `height` sets the height of the shapes in px.
export function Shapes({ items, label, height = 64 }: { items: Shape[]; label?: string; height?: number }) {
  return (
    <div className={styles.shapesWrap}>
      {label && <small className={styles.laneLabel}>{label}</small>}
      <ul className={styles.shapes} style={{ ["--shape-h" as string]: `${height}px` }}>
        {items.map((item) => {
          const [w, h] = item.ratio.split(":").map(Number);
          return (
            <li key={item.label}>
              <span className={styles.shape} style={{ aspectRatio: `${w} / ${h}` }}>
                {item.ratio}
              </span>
              <b>{item.label}</b>
              {item.note && <small>{item.note}</small>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

type MatrixCell = boolean | string;

// A grid of checks: rows against columns, e.g. roles and what they may do.
// A cell is true (✓), false (empty) or a short text. On phones a small grid
// stays a table; a wider one becomes a card per row that lists only what the row has.
export function Matrix({
  head,
  rows,
  links,
  note,
}: {
  head: string[];
  rows: [string, ...MatrixCell[]][];
  links?: (string | undefined)[];
  note?: string;
}) {
  const label = (name: string, r: number) =>
    links?.[r] ? (
      <a href={links[r]} target="_blank" rel="noopener noreferrer">
        {name} ↗
      </a>
    ) : (
      name
    );
  // Up to three columns fit a phone, so the table stays a table there.
  const small = head.length <= 4;
  return (
    <div className={styles.matrixWrap}>
      <div className={`${styles.table} ${styles.matrix} ${small ? styles.matrixSmall : ""}`}>
        <table>
          <thead>
            <tr>
              {head.map((cell, i) => (
                <th key={cell} scope="col" className={i > 0 ? styles.matrixCol : undefined}>
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([name, ...cells], r) => (
              <tr key={name}>
                <th scope="row">{label(name, r)}</th>
                {cells.map((cell, i) => (
                  <td key={head[i + 1]} className={styles.matrixCell}>
                    {cell === true ? (
                      <span className={styles.check} aria-label="Yes">
                        ✓
                      </span>
                    ) : cell === false ? (
                      <span className={styles.no} aria-label="No">
                        –
                      </span>
                    ) : (
                      <span className={styles.cellText}>{cell}</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!small && (
        <ul className={styles.matrixCards}>
          {rows.map(([name, ...cells], r) => (
            <li key={name}>
              <b>{label(name, r)}</b>
              <ul>
                {cells.map((cell, i) =>
                  cell === false ? null : (
                    <li key={head[i + 1]}>{cell === true ? head[i + 1] : `${head[i + 1]}: ${cell}`}</li>
                  ),
                )}
              </ul>
            </li>
          ))}
        </ul>
      )}
      {note && <p className={styles.workflowNote}>{note}</p>}
    </div>
  );
}

type Banner = {
  label: string;
  height: "short" | "tall";
  // e.g. "bottom-left", "middle-center"
  position: string;
  shade: "black" | "blue";
};

// Small drawings of hero banners: their height, where the text sits (one of nine
// places, shown as dots) and the shade behind the text.
export function BannerPreview({ items }: { items: Banner[] }) {
  const places = ["top", "middle", "bottom"].flatMap((v) => ["left", "center", "right"].map((h) => `${v}-${h}`));
  return (
    <ul className={styles.banners}>
      {items.map((item) => (
        <li key={item.label}>
          <div
            className={`${styles.banner} ${item.height === "tall" ? styles.bannerTall : ""} ${item.shade === "blue" ? styles.shadeBlue : ""}`}
            data-pos={item.position}
          >
            {places.map((place) => (
              <span key={place} className={styles.place}>
                {place === item.position ? (
                  <span className={styles.bannerText}>
                    <i />
                    <i />
                    <em />
                  </span>
                ) : (
                  <span className={styles.dot} />
                )}
              </span>
            ))}
          </div>
          <b>{item.label}</b>
          <small>
            Text {item.position.replace("-", " ")} · {item.shade} shade
          </small>
        </li>
      ))}
    </ul>
  );
}

// Short meanings of the technical words used on a page, for readers who don't know them.
// Always open and kept small: a label, then term and meaning in two columns.
export function Terms({ items }: { items: [string, string][] }) {
  return (
    <section className={styles.terms} aria-labelledby="terms-title">
      <h2 id="terms-title">Terms used on this page</h2>
      <dl>
        {items.map(([term, meaning]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{meaning}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

// `feature` in plain words, the items it applies to, and an optional exception under them.
type SharedFeature = { feature: string; items: string[]; note?: string };

// What several things have in common: one sentence per row, next to the things it is true for.
export function Shared({ rows }: { rows: SharedFeature[] }) {
  return (
    <dl className={styles.shared}>
      {rows.map(({ feature, items, note }) => (
        <div key={feature}>
          <dt>{feature}</dt>
          <dd>
            <div className={styles.partsRow}>
              <ul>
                {items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            {note && <small>{note}</small>}
          </dd>
        </div>
      ))}
    </dl>
  );
}

import Link from "next/link";
import type { VisitorRow } from "@/lib/visitor";
import { AdminForm } from "./admin-form";
import type { ActionResult } from "./form-state";

/**
 * The panel's small building blocks. One place, so every page in the panel
 * looks the same and no page invents its own spacing.
 *
 * The panel is quieter than it was: fewer borders, more air, one radius family
 * shared with the public site, and the long explanations folded away so the
 * numbers and the buttons are what you see first.
 *
 * The whole panel is in English and reads left to right, like the rest of the
 * site. The copy rule still applies: no hyphen, no em dash, no en dash in
 * anything the studio owner reads.
 */

export function Shell({
  children,
  wide = false,
}: {
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <div
      dir="ltr"
      className={`mx-auto w-full px-4 pt-5 pb-24 sm:px-8 sm:pt-7 ${
        wide ? "max-w-4xl" : "max-w-lg"
      } [font-family:var(--font-body)]`}
    >
      <div className="mb-[var(--gap-block)] flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 font-heading text-[12.5px] text-ink/45">
          MellowInk Studio
          <span aria-hidden className="text-ink/25">
            /
          </span>
          <span className="tracking-[0.1em] uppercase">Panel</span>
        </span>
        <Link
          href="/"
          className="inline-flex min-h-8 items-center rounded-full px-3 font-heading text-[12px] text-ink/50 transition-colors hover:bg-mist hover:text-ink"
        >
          Open the site
        </Link>
      </div>
      {children}
    </div>
  );
}

/** The top of most panel pages: a small label, a title, and one line under it. */
export function Head({
  label,
  title,
  note,
  aside,
}: {
  label: string;
  title: string;
  note?: string;
  aside?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="type-label type-label-red">{label}</p>
        <h1 className="type-h1 mt-2">{title}</h1>
        {note && <p className="mt-2 max-w-[36rem] text-[13.5px] leading-relaxed text-ink/65">{note}</p>}
      </div>
      {aside}
    </div>
  );
}

export function Notice({
  children,
  tone = "quiet",
}: {
  children: React.ReactNode;
  tone?: "quiet" | "warn";
}) {
  return (
    <div
      className={`rounded-[var(--radius-block)] p-[var(--pad-block)] text-[13px] leading-relaxed ${
        tone === "warn" ? "bg-blush/50 text-ink" : "bg-mist text-ink/80"
      }`}
    >
      {children}
    </div>
  );
}

const NAV = [
  { href: "/admin", label: "Panel" },
  { href: "/admin/subscribers", label: "Subscribers" },
  { href: "/admin/export/subscribers", label: "CSV" },
  { href: "/admin/export/backup", label: "Backup" },
  { href: "/admin/password", label: "Password" },
] as const;

export function AdminNav({ active }: { active: string }) {
  return (
    <nav
      aria-label="Panel sections"
      className="mt-5 flex flex-wrap gap-1 rounded-full bg-mist p-1.5"
    >
      {NAV.map((item) => {
        const on = active === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={on ? "page" : undefined}
            className={`flex min-h-9 items-center rounded-full px-3.5 font-heading text-[12px] tracking-[0.06em] transition-colors ${
              on ? "bg-card text-ink shadow-[var(--shadow-panel)]" : "text-ink/60 hover:text-ink"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function Stat({
  label,
  value,
  note,
}: {
  label: string;
  value: number | string;
  note?: string;
}) {
  return (
    <div className="rounded-[var(--radius-block)] bg-mist p-[var(--pad-block)]">
      <p className="font-heading text-[26px] leading-none tabular-nums">{value}</p>
      <p className="mt-1.5 text-[11.5px] text-ink/65">{label}</p>
      {note && <p className="text-[10.5px] text-ink/45">{note}</p>}
    </div>
  );
}

/** A titled block. The body sits on a soft panel, so the page reads in bands. */
export function Panel({
  title,
  hint,
  children,
  tone = "panel",
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
  tone?: "panel" | "plain";
}) {
  return (
    <section className="section-gap">
      <h2 className="type-h2">{title}</h2>
      {hint && <p className="mt-1.5 max-w-[42rem] text-[13px] leading-relaxed text-ink/60">{hint}</p>}
      <div className={`mt-[var(--gap-block)] ${tone === "panel" ? "panel" : ""}`}>
        {children}
      </div>
    </section>
  );
}

/** A sub heading inside a panel. */
export function Sub({ title, note }: { title: string; note?: string }) {
  return (
    <div className="mb-2">
      <h3 className="font-heading text-[13px] tracking-[0.02em] text-ink/85">{title}</h3>
      {note && <p className="mt-1 max-w-[40rem] text-[12.5px] leading-relaxed text-ink/55">{note}</p>}
    </div>
  );
}

/**
 * A folded explanation. The long, honest notes about how a number is counted
 * stay on the page, but folded, so they can be read when wanted and not
 * carried in the eye on every visit.
 */
export function How({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details className="rounded-[var(--radius-block)] bg-cream/70 p-3">
      <summary className="cursor-pointer font-heading text-[12px] text-ink/65">{title}</summary>
      <div className="mt-2 space-y-2 text-[12.5px] leading-relaxed text-ink/60">{children}</div>
    </details>
  );
}

const INPUT =
  "mt-1.5 min-h-11 w-full rounded-[var(--radius-block)] border border-[color:var(--line)] bg-card px-3.5 py-2 text-[15px] text-ink placeholder:text-ink/40 focus:border-red focus:outline-none";

export function Field({
  label,
  name,
  defaultValue,
  type = "text",
  textarea,
  required,
  placeholder,
  hint,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  type?: string;
  textarea?: boolean;
  required?: boolean;
  placeholder?: string;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="font-heading text-[12px] tracking-[0.04em] text-ink/65">{label}</span>
      {textarea ? (
        <textarea
          name={name}
          defaultValue={defaultValue}
          required={required}
          rows={2}
          placeholder={placeholder}
          className={INPUT}
        />
      ) : (
        <input
          name={name}
          type={type}
          defaultValue={defaultValue}
          required={required}
          placeholder={placeholder}
          className={INPUT}
        />
      )}
      {hint && <span className="mt-1 block text-[11.5px] leading-relaxed text-ink/50">{hint}</span>}
    </label>
  );
}

export function Select({
  label,
  name,
  defaultValue,
  options,
  render,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  options: string[];
  render: (option: string) => string;
}) {
  return (
    <label className="block">
      <span className="font-heading text-[12px] tracking-[0.04em] text-ink/65">{label}</span>
      <select name={name} defaultValue={defaultValue} className={INPUT}>
        {options.map((o) => (
          <option key={o} value={o}>
            {render(o)}
          </option>
        ))}
      </select>
    </label>
  );
}

export function Checkbox({
  label,
  name,
  defaultChecked,
}: {
  label: string;
  name: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="flex min-h-11 items-center gap-2.5 rounded-[var(--radius-block)] bg-cream/60 px-3.5 text-[13px] text-ink/80">
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className="h-[18px] w-[18px] accent-[#9E0B0F]"
      />
      {label}
    </label>
  );
}

/** The open and shut block that holds the paths and the phone uploads. */
export function Extra({ children }: { children: React.ReactNode }) {
  return (
    <details className="rounded-[var(--radius-block)] bg-cream/60 p-3 sm:col-span-2">
      <summary className="cursor-pointer font-heading text-[12px] text-ink/70">
        Files and paths
      </summary>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">{children}</div>
    </details>
  );
}

type SaveFn = (prev: ActionResult, formData: FormData) => Promise<ActionResult>;
type RowFn = (prev: ActionResult, formData: FormData) => Promise<ActionResult>;

export function ItemList<T extends { id: string; is_published: boolean }>({
  items,
  action,
  toggle,
  remove,
  renderFields,
  labelOf,
  extra,
  addLabel = "Add a new one",
  addHint,
}: {
  items: T[];
  action: SaveFn;
  toggle: RowFn;
  remove: RowFn;
  renderFields: (item?: T) => React.ReactNode;
  labelOf: (item: T) => string;
  extra?: (item: T) => React.ReactNode;
  addLabel?: string;
  addHint?: string;
}) {
  return (
    <div className="space-y-3">
      {/* add: folded so the list is what you see first */}
      <details className="rounded-[var(--radius-block)] bg-cream/60 p-3">
        <summary className="flex cursor-pointer flex-wrap items-center gap-2 font-heading text-[13px]">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-red text-[13px] leading-none text-paper">
            +
          </span>
          {addLabel}
        </summary>
        {addHint && <p className="mt-2 text-[12px] leading-relaxed text-ink/55">{addHint}</p>}
        <AdminForm
          action={action}
          submit="Save"
          pendingLabel="Saving…"
          className="mt-3 grid gap-3 sm:grid-cols-2"
        >
          {renderFields()}
          <Checkbox label="Publish it on the site" name="is_published" defaultChecked />
        </AdminForm>
      </details>

      {items.map((item) => (
        <article
          key={item.id}
          className="tile"
        >
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
            <div className="min-w-0">
              <p className="font-heading text-[14.5px] leading-snug">{labelOf(item)}</p>
              <span
                className={`mt-1 inline-flex items-center rounded-full px-2 py-0.5 font-heading text-[10.5px] tracking-[0.04em] ${
                  item.is_published ? "bg-blush text-red" : "bg-neutral text-ink/60"
                }`}
              >
                {item.is_published ? "Live" : "Hidden"}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <AdminForm
                action={toggle}
                submit={item.is_published ? "Hide" : "Publish"}
                pendingLabel="…"
                variant="quiet"
                bar="inline"
                hidden={{ id: item.id, next: String(!item.is_published) }}
              />
              <AdminForm
                action={remove}
                submit="Delete"
                pendingLabel="…"
                variant="danger"
                bar="inline"
                hidden={{ id: item.id }}
                confirm={`Delete ${labelOf(item)}? This cannot be undone.`}
              />
            </div>
          </div>

          {extra && <div className="mt-2.5 flex flex-wrap gap-2">{extra(item)}</div>}

          <details className="mt-2.5 border-t border-[color:var(--line-soft)] pt-2.5">
            <summary className="cursor-pointer font-heading text-[12px] text-ink/60">Edit</summary>
            <AdminForm
              action={action}
              submit="Save changes"
              pendingLabel="Saving…"
              variant="ink"
              className="mt-3 grid gap-3 sm:grid-cols-2"
            >
              <input type="hidden" name="id" value={item.id} />
              {renderFields(item)}
              <Checkbox
                label="Publish it on the site"
                name="is_published"
                defaultChecked={item.is_published}
              />
            </AdminForm>
          </details>
        </article>
      ))}

      {items.length === 0 && (
        <p className="rounded-[var(--radius-block)] bg-mist p-[var(--pad-block)] text-[13px] text-ink/60">
          Nothing here yet. Use the block above to add the first one.
        </p>
      )}
    </div>
  );
}

/**
 * One shape for every list of visits: a name, a count, a share, a bar.
 * Sources, countries, devices and browsers all use it, so the panel reads the
 * same way whichever question you are asking it.
 */
export function ShareList({
  rows,
  total,
  empty,
}: {
  rows: VisitorRow[];
  total: number;
  empty: string;
}) {
  if (rows.length === 0) return <p className="py-2 text-[13px] text-ink/55">{empty}</p>;
  return (
    <table className="w-full text-left text-[13px]">
      <tbody>
        {rows.map((row) => {
          const share = total ? Math.round((row.visits / total) * 100) : 0;
          return (
            <tr key={row.label} className="border-b border-[color:var(--line-soft)] last:border-0">
              <td className="py-2 pr-3">{row.label}</td>
              <td className="py-2 pr-3 tabular-nums">{row.visits}</td>
              <td className="py-2 pr-3 text-ink/55 tabular-nums">{share}%</td>
              <td className="w-[38%] py-2">
                <span
                  aria-hidden
                  className="block h-1.5 rounded-full bg-ink/20"
                  style={{ width: `${Math.max(4, share)}%` }}
                />
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

/** A calm table for the panel: no rules, room to breathe, numbers in columns. */
export function Rows({
  head,
  children,
}: {
  head: string[];
  children: React.ReactNode;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[26rem] text-left text-[13px]">
        <thead>
          <tr className="text-[11.5px] tracking-[0.04em] text-ink/45">
            {head.map((cell) => (
              <th key={cell} className="py-2 pr-4 font-normal">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export function Row({ children }: { children: React.ReactNode }) {
  return (
    <tr className="border-t border-[color:var(--line-soft)] text-ink/85">{children}</tr>
  );
}

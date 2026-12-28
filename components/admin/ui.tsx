import Link from "next/link";
import type { VisitorRow } from "@/lib/visitor";

/**
 * The panel's small building blocks. One place, so every page in the panel
 * looks the same and no page invents its own spacing.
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
      className={`mx-auto px-5 pt-10 pb-16 ${wide ? "max-w-3xl" : "max-w-md"} [font-family:var(--font-body)]`}
    >
      {children}
    </div>
  );
}

export function Notice({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-ink/15 bg-blush/40 p-4 text-[13px] leading-relaxed">
      {children}
    </div>
  );
}

const NAV = [
  { href: "/admin", label: "Panel" },
  { href: "/admin/subscribers", label: "Subscribers" },
  { href: "/admin/export/subscribers", label: "CSV export" },
  { href: "/admin/export/backup", label: "Backup" },
  { href: "/admin/password", label: "Password" },
] as const;

export function AdminNav({ active }: { active: string }) {
  return (
    <nav aria-label="Panel sections" className="mt-5 flex flex-wrap gap-x-4 gap-y-2 border-b border-ink/10 pb-3">
      {NAV.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={active === item.href ? "page" : undefined}
          className={`min-h-8 font-heading text-[11px] tracking-[0.08em] ${
            active === item.href ? "text-red" : "text-ink/70"
          }`}
        >
          {item.label}
        </Link>
      ))}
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
    <div className="rounded-lg border border-ink/12 px-3 py-2.5">
      <p className="font-heading text-[20px] tabular-nums">{value}</p>
      <p className="text-[11px] tracking-[0.06em] text-ink/70">{label}</p>
      {note && <p className="text-[9px] text-ink/45">{note}</p>}
    </div>
  );
}

export function Panel({
  title,
  hint,
  children,
}: {
  title: string;
  hint: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-9">
      <h2 className="font-heading text-[17px]">{title}</h2>
      <p className="mt-1 text-[12px] leading-relaxed text-ink/70">{hint}</p>
      <div className="mt-3">{children}</div>
    </section>
  );
}

const INPUT =
  "mt-0.5 min-h-9 w-full rounded-lg border border-ink/20 bg-paper px-2.5 py-1.5 text-[13px] focus:border-red focus:outline-none";

export function Field({
  label,
  name,
  defaultValue,
  type = "text",
  textarea,
  required,
  placeholder,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  type?: string;
  textarea?: boolean;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="font-heading text-[10.5px] tracking-[0.06em] text-ink/70">{label}</span>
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
      <span className="font-heading text-[10.5px] tracking-[0.06em] text-ink/70">{label}</span>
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
    <label className="flex items-center gap-2 text-[11.5px] text-ink/70">
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className="h-4 w-4 accent-[#9E0B0F]"
      />
      {label}
    </label>
  );
}

/** The open and shut block that holds the paths and the phone uploads. */
export function Extra({ children }: { children: React.ReactNode }) {
  return (
    <details className="rounded-lg border border-ink/10 bg-ink/[0.02] px-2.5 py-2 sm:col-span-2">
      <summary className="cursor-pointer font-heading text-[11px] text-ink/70">
        Files and paths
      </summary>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">{children}</div>
    </details>
  );
}

type ToggleFn = (formData: FormData) => Promise<void>;
type RemoveFn = (formData: FormData) => Promise<void>;

export function ItemList<T extends { id: string; is_published: boolean }>({
  items,
  action,
  toggle,
  remove,
  renderFields,
  labelOf,
  extra,
  addLabel = "+ Add a new one",
}: {
  items: T[];
  action: (formData: FormData) => Promise<void>;
  toggle: ToggleFn;
  remove: RemoveFn;
  renderFields: (item?: T) => React.ReactNode;
  labelOf: (item: T) => string;
  extra?: (item: T) => React.ReactNode;
  addLabel?: string;
}) {
  return (
    <div className="space-y-2.5">
      <details className="rounded-lg border border-ink/15 bg-blush/25 px-2.5 py-2">
        <summary className="cursor-pointer font-heading text-[12px]">{addLabel}</summary>
        <form action={action} className="mt-2 grid gap-2 sm:grid-cols-2">
          {renderFields()}
          <div className="sm:col-span-2">
            <Checkbox label="Publish it on the site" name="is_published" defaultChecked />
          </div>
          <button className="min-h-9 rounded-full bg-red px-4 font-heading text-[11px] text-paper sm:col-span-2 sm:justify-self-start">
            Save
          </button>
        </form>
      </details>

      {items.map((item) => (
        <div key={item.id} className="rounded-lg border border-ink/12 px-2.5 py-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-heading text-[13px]">{labelOf(item)}</p>
            <div className="flex items-center gap-2">
              <span
                className={`rounded-full px-2 py-0.5 font-heading text-[9px] ${
                  item.is_published ? "bg-blush text-red" : "bg-ink/8 text-ink/70"
                }`}
              >
                {item.is_published ? "Live" : "Hidden"}
              </span>
              <form action={toggle}>
                <input type="hidden" name="id" value={item.id} />
                <input type="hidden" name="next" value={String(!item.is_published)} />
                <button className="min-h-8 rounded-full border border-ink/20 px-2.5 text-[10.5px]">
                  {item.is_published ? "Hide" : "Publish"}
                </button>
              </form>
              <form action={remove}>
                <input type="hidden" name="id" value={item.id} />
                <button className="min-h-8 rounded-full border border-red/30 px-2.5 text-[10.5px] text-red">
                  Delete
                </button>
              </form>
            </div>
          </div>

          {extra && <div className="mt-2 flex flex-wrap gap-2">{extra(item)}</div>}

          <details className="mt-2">
            <summary className="cursor-pointer text-[11px] text-ink/70">Edit</summary>
            <form action={action} className="mt-2 grid gap-2 sm:grid-cols-2">
              <input type="hidden" name="id" value={item.id} />
              {renderFields(item)}
              <div className="sm:col-span-2">
                <Checkbox
                  label="Publish it on the site"
                  name="is_published"
                  defaultChecked={item.is_published}
                />
              </div>
              <button className="min-h-9 rounded-full bg-ink px-4 font-heading text-[11px] text-paper sm:col-span-2 sm:justify-self-start">
                Update
              </button>
            </form>
          </details>
        </div>
      ))}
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
  if (rows.length === 0) return <p className="mt-2 text-[12.5px] text-ink/60">{empty}</p>;
  return (
    <table className="mt-2 w-full text-left text-[12.5px]">
      <tbody>
        {rows.map((row) => {
          const share = total ? Math.round((row.visits / total) * 100) : 0;
          return (
            <tr key={row.label} className="border-b border-ink/6">
              <td className="py-1.5">{row.label}</td>
              <td className="py-1.5 tabular-nums">{row.visits}</td>
              <td className="py-1.5 text-ink/60 tabular-nums">{share}%</td>
              <td className="w-1/3 py-1.5">
                <span
                  aria-hidden
                  className="block h-1.5 rounded-sm bg-ink/20"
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

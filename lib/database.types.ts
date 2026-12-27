/** Hand-written types that mirror supabase/migrations. Regenerate later with the CLI if you like. */

export type Freebie = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  kind: "calendar" | "wallpaper" | "tracker" | "other";
  month_label: string | null;
  file_path: string | null;
  preview_path: string | null;
  is_published: boolean;
  sort_order: number;
  created_at: string;
};

export type Product = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  price_label: string | null;
  image_path: string | null;
  checkout_url: string;
  is_published: boolean;
  sort_order: number;
  created_at: string;
};

export type Pick = {
  id: string;
  slug: string;
  title: string;
  note: string;
  category: "planner" | "frame" | "supply" | "other";
  store: string | null;
  url: string;
  image_path: string | null;
  is_amazon: boolean;
  is_published: boolean;
  sort_order: number;
  created_at: string;
};

export type Subscriber = {
  id: string;
  email: string;
  consent: boolean;
  source: string | null;
  created_at: string;
};

export type EventRow = {
  id: string;
  type: "page_view" | "download" | "outbound_click" | "signup";
  slug: string | null;
  meta: Record<string, unknown> | null;
  created_at: string;
};

type Row<T> = { Row: T; Insert: Partial<T>; Update: Partial<T> };

export type Database = {
  public: {
    Tables: {
      freebies: Row<Freebie>;
      products: Row<Product>;
      picks: Row<Pick>;
      subscribers: Row<Subscriber>;
      events: Row<EventRow>;
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

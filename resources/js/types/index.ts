export type Content = {
    slug: string;
    title: string;
    summary: string;
    body: string;
    publishedAt: string | null;
    startsAt: string | null;
    venue: string | null;
    kind: string;
};
export type ContentList = {
    items: Content[];
    page: number;
    lastPage: number;
    total: number;
};
export type User = {
    name: string;
    email: string;
    role: "admin" | "student";
    avatar?: string | null;
};
export type Shared = {
    auth: { user: User | null };
    flash: { success?: string };
    campusBackground: string;
    [key: string]: unknown;
};
export type Pagination<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    total: number;
    prev_page_url: string | null;
    next_page_url: string | null;
};
export type Editorial = {
    id: number;
    kind: string;
    title: string;
    slug: string;
    summary: string;
    body: string;
    status: string;
    audience: string;
    published_at: string | null;
    expires_at: string | null;
    starts_at: string | null;
    ends_at: string | null;
    venue: string | null;
    updated_at: string;
};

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
export type FineStatus = "unpaid" | "paid" | "waived";
export type FineRow = {
    id: number;
    violation: string;
    amount: string;
    issued_on: string;
    status: FineStatus;
    settled_on: string | null;
    reference?: string | null;
    student_number?: string;
    name?: string;
};
export type FineSummary = {
    unpaid_total: string;
    unpaid_students: number;
    paid_total: string;
};
export type StudentFineSummary = { unpaid_total: string; unpaid_count: number };

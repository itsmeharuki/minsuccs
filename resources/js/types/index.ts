export type ContentImage = {
    url: string;
    alt: string;
    caption: string | null;
    width: number | null;
    height: number | null;
};
export type SiteLink = { label: string; url: string; description?: string };
export type FeaturedVideo = {
    url: string;
    embedUrl: string;
    title: string;
    thumbnail: ContentImage | null;
};
export type SiteContent = {
    officers: {
        enabled: boolean;
        heading: string;
        sample: boolean;
        items: Array<{
            name: string;
            position: string;
            year: string;
            section: string;
            photo: ContentImage | null;
        }>;
    };
    branding: {
        universityName: string;
        universityShort: string;
        collegeName: string;
        collegeShort: string;
        schoolLogo: ContentImage | null;
        departmentLogo: ContentImage | null;
        campusImage: ContentImage | null;
        notice: string;
    };
    home: {
        video: FeaturedVideo | null;
        photo: ContentImage | null;
        title: string;
        description: string;
        primary: SiteLink;
        secondary: SiteLink;
        quickLinks: SiteLink[];
        updatesHeading: string;
        portalTitle: string;
        portalDescription: string;
        portalButton: string;
    };
    navigation: { main: SiteLink[]; additional: SiteLink[] };
    footer: {
        description: string;
        groups: { heading: string; links: SiteLink[] }[];
        portalDescription: string;
        copyright: string;
        legalLinks: SiteLink[];
    };
    dean: {
        enabled: boolean;
        heading: string;
        name: string;
        position: string;
        message: string;
        photo: ContentImage | null;
    };
    statistics: {
        enabled: boolean;
        heading: string;
        items: { label: string; value: number }[];
    };
    contact: { address: string; email: string; phone: string; mapUrl: string };
};
export type Content = {
    slug: string;
    title: string;
    summary: string;
    body: string;
    publishedAt: string | null;
    startsAt: string | null;
    venue: string | null;
    kind: string;
    image: ContentImage | null;
    images: ContentImage[];
    position: string | null;
    endsAt: string | null;
    activityType?: "research" | "extension" | null;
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
    role:
        | "admin"
        | "super_admin"
        | "student"
        | "society_treasurer"
        | "homeroom_treasurer";
    homePath: string;
    avatar?: string | null;
};
export type Shared = {
    publicUpdates?: {
        kind: "announcements" | "events";
        title: string;
        url: string;
    }[];
    site: SiteContent;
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
    reference: string | null;
    academic_year?: string | null;
    semester?: string | null;
    closed_at?: string | null;
};
export type StudentFineSummary = { unpaid_total: string; unpaid_count: number };

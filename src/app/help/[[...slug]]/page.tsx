import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, BookOpen, MessageCircle, FileText, HelpCircle } from "lucide-react";

export const dynamic = "force-static";

const articles = [
  { section: "Getting Started", icon: BookOpen, items: [
    { slug: "getting-started/create-account",   title: "How to create an account" },
    { slug: "getting-started/browse-products",  title: "Browsing and searching products" },
    { slug: "getting-started/make-reservation", title: "How reservations work" },
  ]},
  { section: "For Vendors", icon: FileText, items: [
    { slug: "vendors/become-a-vendor", title: "How to become a vendor" },
    { slug: "vendors/add-products",    title: "Adding and managing products" },
    { slug: "vendors/manage-orders",   title: "Fulfilling customer orders" },
  ]},
  { section: "FAQ", icon: HelpCircle, items: [
    { slug: "faq/payments",  title: "Payment methods" },
    { slug: "faq/delivery",  title: "Delivery and pickup" },
    { slug: "faq/returns",   title: "Returns policy" },
  ]},
  { section: "Contact", icon: MessageCircle, items: [
    { slug: "contact",        title: "Contact support" },
    { slug: "terms",          title: "Terms of Use" },
    { slug: "privacy",        title: "Privacy Policy" },
  ]},
];

interface Props { params: Promise<{ slug?: string[] }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (!slug?.length) return { title: "Help Centre" };
  return { title: `Help – ${slug.join(" / ").replace(/-/g, " ")}` };
}

export default async function HelpPage({ params }: Props) {
  const { slug } = await params;

  if (slug?.length) {
    const title = slug[slug.length - 1].replace(/-/g, " ");
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <nav className="flex items-center gap-1.5 text-sm text-text-muted mb-8 flex-wrap">
          <Link href="/help" className="hover:text-text">Help Centre</Link>
          {slug.map((s, i) => (
            <span key={s} className="flex items-center gap-1.5">
              <ChevronRight className="w-3.5 h-3.5" />
              <span className={i === slug.length - 1 ? "text-text font-medium capitalize" : "capitalize"}>{s.replace(/-/g, " ")}</span>
            </span>
          ))}
        </nav>
        <article className="bg-surface border border-border rounded-2xl p-8">
          <h1 className="text-2xl font-bold text-text capitalize mb-4">{title}</h1>
          <p className="text-text-muted leading-relaxed">
            This help article is served as a static page (SSG) using the optional catch-all route
            <code className="bg-olive-50 px-1.5 py-0.5 rounded mx-1 text-olive-700 text-sm font-mono">/help/[[...slug]]</code>.
            It matches both <code className="font-mono text-sm">/help</code> and any nested path like
            <code className="font-mono text-sm"> /help/faq/payments</code>.
            Full article content can be loaded from MDX or a CMS in production.
          </p>
        </article>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold text-text">Help Centre</h1>
        <p className="text-text-muted mt-2">Find answers, guides and support for CampusMart.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {articles.map(({ section, icon: Icon, items }) => (
          <div key={section} className="bg-surface border border-border rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-olive-50 rounded-xl"><Icon className="w-5 h-5 text-olive-700" /></div>
              <h2 className="text-base font-semibold text-text">{section}</h2>
            </div>
            <ul className="flex flex-col gap-2">
              {items.map(a => (
                <li key={a.slug}>
                  <Link href={`/help/${a.slug}`} className="flex items-center gap-2 text-sm text-text-muted hover:text-olive-700 transition-colors group">
                    <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />{a.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

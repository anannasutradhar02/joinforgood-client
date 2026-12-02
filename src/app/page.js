import Link from "next/link";

const featuredEvents = [
  {
    id: "1",
    title: "Hatirjheel Lakeside Cleanup Drive",
    eventType: "Cleanup",
    eventDate: "2026-12-12",
    location: "Hatirjheel, Dhaka",
    description:
      "Join volunteers for a morning plastic waste collection and shoreline cleaning initiative.",
  },
  {
    id: "2",
    title: "Urban Tree Plantation Morning",
    eventType: "Plantation",
    eventDate: "2026-12-18",
    location: "Dhanmondi Lake Park, Dhaka",
    description:
      "Help plant native saplings and care for green spaces across the neighborhood.",
  },
  {
    id: "3",
    title: "Winter Warmth Blanket & Food Drive",
    eventType: "Donation",
    eventDate: "2026-12-22",
    location: "Mirpur, Dhaka",
    description:
      "Pack and distribute winter essentials and warm meals to families in need.",
  },
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 space-y-16">
      {/* Hero Section */}
      <section className="rounded-2xl border border-emerald-100 bg-white px-6 py-12 shadow-sm md:px-12">
        <div className="max-w-2xl space-y-5">
          <span className="inline-block rounded-full bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-700">
            Community Action Platform
          </span>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl md:text-5xl">
            Turn local care into real community impact.
          </h1>
          <p className="text-base leading-relaxed text-slate-600">
            Find upcoming cleanup drives, tree plantations, and donation
            initiatives near you—or organize your own event and bring volunteers
            together.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/events"
              className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              Explore Events
            </Link>
            <Link
              href="/create-event"
              className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Host an Event
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Events Preview */}
      <section className="space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Upcoming Highlights
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Sample community activities—live data from your API will wire up
              next.
            </p>
          </div>
          <Link
            href="/events"
            className="text-sm font-semibold text-emerald-700 hover:underline"
          >
            View all →
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredEvents.map((event) => (
            <article
              key={event.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-emerald-200"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="rounded-md bg-emerald-50 px-2.5 py-1 text-emerald-700">
                    {event.eventType}
                  </span>
                  <span className="text-slate-500">{event.eventDate}</span>
                </div>
                <h3 className="text-lg font-semibold text-slate-900">
                  {event.title}
                </h3>
                <p className="text-sm leading-relaxed text-slate-600">
                  {event.description}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
                <span>{event.location}</span>
                <Link
                  href="/events"
                  className="font-semibold text-emerald-700 hover:underline"
                >
                  Details →
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="grid gap-6 rounded-2xl border border-slate-200 bg-white p-6 md:grid-cols-3 md:p-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            01. Discover
          </p>
          <h3 className="mt-1 text-base font-semibold text-slate-900">
            Browse local drives
          </h3>
          <p className="mt-1.5 text-sm text-slate-600">
            Filter events by category or date to find activities that match your
            schedule.
          </p>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            02. Join or Host
          </p>
          <h3 className="mt-1 text-base font-semibold text-slate-900">
            Sign up in one click
          </h3>
          <p className="mt-1.5 text-sm text-slate-600">
            Reserve your spot as a volunteer or publish a new community event.
          </p>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            03. Track Activity
          </p>
          <h3 className="mt-1 text-base font-semibold text-slate-900">
            Manage your commitments
          </h3>
          <p className="mt-1.5 text-sm text-slate-600">
            Keep track of joined events and update or remove events you created.
          </p>
        </div>
      </section>
    </div>
  );
}
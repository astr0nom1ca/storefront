import Image from 'next/image';
import Link from 'next/link';

export default function FeaturedStoriesSection({ data }: { data: any }) {
  const stories = (data.stories || []).filter(Boolean);
  if (stories.length === 0) return null;

  return (
    <section className="space-y-6">
      {data.heading && (
        <h2 className="text-2xl font-bold tracking-tight text-neutral-900">
          {data.heading}
        </h2>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stories.map((story: any) => (
          <Link
            key={story._id}
            href={`/stories/${story.slug}`}
            className="group flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white transition hover:shadow-md"
          >
            <div className="relative aspect-[16/10] w-full bg-neutral-100 overflow-hidden">
              {story.coverImage?.asset?.url && (
                <Image
                  src={story.coverImage.asset.url}
                  alt={story.coverImage.alt || story.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition duration-300 group-hover:scale-105"
                />
              )}
            </div>
            <div className="flex flex-1 flex-col p-5">
              <h3 className="text-lg font-bold text-neutral-900 group-hover:underline">
                {story.title}
              </h3>
              <p className="mt-2 text-sm text-neutral-600 line-clamp-3">
                {story.excerpt}
              </p>
              <span className="mt-4 text-xs font-semibold uppercase tracking-wider text-neutral-900">
                Read Story →
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
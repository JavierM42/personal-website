import classNames from "classnames";
import Link from "next/link";
import { FC, useState } from "react";
import { SectionHeader } from "../SectionHeader";
import { Post, posts, Tag, tags } from "./posts";

const cardClassName =
  "squircle-corners group flex flex-col flex-1 gap-3 p-6 no-underline bg-white border border-neutral-200 text-neutral-900 transition-colors hover:bg-neutral-100 hover:border-neutral-300 dark:bg-neutral-900 dark:border-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-800 dark:hover:border-neutral-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 dark:focus-visible:outline-neutral-100";

/** A post as a card linking to it: on this site, or where it was published */
const PostCard: FC<{ post: Post }> = ({
  post: { title, summary, url, tags },
}) => {
  const isExternal = url.startsWith("http");
  const content = (
    <>
      <h3 className="m-0 text-lg font-semibold leading-snug">{title}</h3>
      <p className="flex-1 m-0 leading-relaxed text-neutral-600 dark:text-neutral-400">
        {summary}
      </p>
      <span className="flex items-center gap-2 text-sm text-neutral-500 dark:text-neutral-400">
        {tags.map((tag) => (
          <span
            key={tag}
            className="px-2 rounded-full bg-neutral-100 text-neutral-600 group-hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300 dark:group-hover:bg-neutral-700"
          >
            {tag}
          </span>
        ))}
        <span className="ml-auto">
          {isExternal ? new URL(url).hostname.replace(/^www\./, "") : "Read"}
        </span>
        <span
          aria-hidden
          className={classNames(
            "-ml-1 transition-transform",
            isExternal
              ? "group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              : "group-hover:translate-x-0.5",
          )}
        >
          {isExternal ? "↗" : "→"}
        </span>
      </span>
    </>
  );

  return isExternal ? (
    <a href={url} target="_blank" rel="noopener" className={cardClassName}>
      {content}
    </a>
  ) : (
    <Link href={url} className={cardClassName}>
      {content}
    </Link>
  );
};

/** Blog posts as cards, filterable by tag */
export const BlogPosts: FC = () => {
  const [filter, setFilter] = useState<Tag | null>(null);

  return (
    <section className="max-w-4xl mx-auto">
      <SectionHeader id="blog" heading="Blog" count={posts.length} />
      <ul
        aria-label="Filter by tag"
        className="flex flex-wrap gap-2 p-0 m-0 mb-6 -mt-4 list-none"
      >
        {tags.map((tag) => {
          const isSelected = filter === tag;
          return (
            <li key={tag}>
              <button
                type="button"
                aria-pressed={isSelected}
                onClick={() => setFilter(isSelected ? null : tag)}
                className={classNames(
                  "px-3 py-0.5 text-sm rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 dark:focus-visible:outline-neutral-100",
                  isSelected
                    ? "bg-neutral-900 border-neutral-900 text-neutral-50 dark:bg-neutral-100 dark:border-neutral-100 dark:text-neutral-900"
                    : "border-neutral-200 text-neutral-600 hover:bg-neutral-100 dark:border-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-800",
                )}
              >
                {tag}{" "}
                <span className="opacity-60">
                  {posts.filter((post) => post.tags.includes(tag)).length}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <ul className="grid gap-4 p-0 m-0 list-none sm:grid-cols-2">
        {posts
          .filter((post) => !filter || post.tags.includes(filter))
          .map((post) => (
            <li key={post.url} className="flex">
              <PostCard post={post} />
            </li>
          ))}
      </ul>
    </section>
  );
};

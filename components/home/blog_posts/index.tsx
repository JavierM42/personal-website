import { FC } from "react";
import { Section } from "../Section";
import { SeeAllLink } from "../SeeAllLink";
import { PostList } from "./PostList";
import { posts } from "./posts";

/** The latest posts; the rest are on /blog */
export const BlogPosts: FC = () => (
  <Section id="blog" heading="Blog" count={posts.length}>
    <PostList posts={posts.slice(0, 2)} />
    <SeeAllLink href="/blog">{`All ${posts.length} posts`}</SeeAllLink>
  </Section>
);

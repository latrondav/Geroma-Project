import { getCollection } from "astro:content";

let cache;
/** Published posts, newest first (memoised for the build). */
export function getPosts() {
  cache ??= getCollection("blog", ({ data }) => !data.draft).then((posts) =>
    posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf()),
  );
  return cache;
}

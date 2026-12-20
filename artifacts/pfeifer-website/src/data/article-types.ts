import type { Tag } from "@/data/tags";

export type ArticlePhoto = {
  label: string;
  reference: string;
};

export type ArticleBlock =
  | { type: "heading"; level: 2 | 3 | 4 | 5; text: string; eyebrow?: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; items: Array<{ lead?: string; text: string }> }
  | { type: "photo"; label: string; reference: string }
  | { type: "gallery"; photos: ArticlePhoto[] };

export type Article = {
  href: string;
  title: string;
  titleTag: string;
  date: string;
  excerpt: string;
  description: string;
  image: string;
  imageAlt: string;
  h1: string;
  lede: string;
  sections: { heading: string; paragraphs: string[] }[];
  blocks?: ArticleBlock[];
  related: { href: string; label: string }[];
  publishedAt?: string;
  tags?: Tag[];
  inBlog?: boolean;
};

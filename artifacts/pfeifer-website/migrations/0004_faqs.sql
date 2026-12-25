create table if not exists faqs (
  id serial primary key,
  faq_group text not null,
  question text not null,
  answer text not null,
  link_href text not null default '',
  link_label text not null default '',
  towns text not null default '',
  on_home boolean not null default false,
  published boolean not null default true,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now(),
  updated_by text not null default ''
);
create table if not exists faq_seed (
  id integer primary key,
  seeded_at timestamptz not null default now()
);

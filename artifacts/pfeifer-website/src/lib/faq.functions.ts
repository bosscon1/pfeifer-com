import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import seed from "@/data/faqs-seed.json";
import { assertStaffUser } from "@/lib/assert-staff";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";
import { FAQ_GROUPS, FAQ_TOWNS, type Faq } from "@/lib/faq";

type DbRow = {
  id: number;
  faq_group: string;
  question: string;
  answer: string;
  link_href: string;
  link_label: string;
  towns: string;
  on_home: boolean;
  show_all: boolean;
  published: boolean;
  sort_order: number;
};

async function readFaqs(): Promise<Faq[]> {
  const sql = await getSql();
  // Import the starting list once, so deleting every FAQ stays deleted.
  const first = await sql<{ id: number }>`
    insert into faq_seed (id) values (1) on conflict (id) do nothing returning id
  `;
  if (first.length > 0) {
    for (const f of seed as Faq[]) {
      await sql`
        insert into faqs (faq_group, question, answer, link_href, link_label, towns, on_home, published, sort_order)
        values (${f.group}, ${f.question}, ${f.answer}, ${f.linkHref}, ${f.linkLabel},
          ${f.towns.join(",")}, ${f.onHome}, ${f.published}, ${f.sortOrder})
      `;
    }
  }
  const rows = await sql<DbRow>`select * from faqs order by faq_group, sort_order, id`;
  return rows.map((r) => ({
    id: Number(r.id),
    group: r.faq_group,
    question: r.question,
    answer: r.answer,
    linkHref: r.link_href,
    linkLabel: r.link_label,
    towns: r.towns ? r.towns.split(",") : [],
    onHome: r.on_home,
    showAll: r.show_all,
    published: r.published,
    sortOrder: Number(r.sort_order),
  }));
}

export const listPublicFaqs = createServerFn({ method: "GET" }).handler(async () =>
  (await readFaqs()).filter((f) => f.published),
);

export const listAllFaqs = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await assertStaffUser(context.userId);
    return readFaqs();
  });

const groupKeys = FAQ_GROUPS.map((g) => g.key) as [string, ...string[]];
const townKeys = FAQ_TOWNS.map((t) => t.key) as [string, ...string[]];

const actionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("save"),
    faq: z.object({
      id: z.number().int().optional(),
      group: z.enum(groupKeys),
      question: z.string().trim().min(1).max(300),
      answer: z.string().trim().min(1).max(3000),
      linkHref: z.string().trim().max(300).regex(/^(\/(?!\/).*)?$/, "Links must start with /"),
      linkLabel: z.string().trim().max(120),
      towns: z.array(z.enum(townKeys)),
      onHome: z.boolean(),
      showAll: z.boolean(),
      published: z.boolean(),
    }),
  }),
  z.object({ action: z.literal("delete"), id: z.number().int() }),
  z.object({ action: z.literal("reorder"), ids: z.array(z.number().int()).max(500) }),
]);

export const changeFaqs = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(actionSchema)
  .handler(async ({ data, context }) => {
    await assertStaffUser(context.userId);
    await readFaqs();
    const sql = await getSql();
    if (data.action === "delete") {
      await sql`delete from faqs where id = ${data.id}`;
    } else if (data.action === "reorder") {
      for (const [index, id] of data.ids.entries()) {
        await sql`update faqs set sort_order = ${index + 1} where id = ${id}`;
      }
    } else {
      const f = data.faq;
      const next = await sql<{ n: number }>`
        select coalesce(max(sort_order), 0) + 1 as n from faqs where faq_group = ${f.group}
      `;
      const end = Number(next[0]?.n ?? 1);
      const towns = f.towns.join(",");
      if (f.id) {
        // A FAQ moved to another group goes to the end of it.
        await sql`
          update faqs set
            sort_order = case when faq_group = ${f.group} then sort_order else ${end} end,
            faq_group = ${f.group}, question = ${f.question}, answer = ${f.answer},
            link_href = ${f.linkHref}, link_label = ${f.linkLabel}, towns = ${towns},
            on_home = ${f.onHome}, show_all = ${f.showAll}, published = ${f.published},
            updated_at = now(), updated_by = ${context.userId}
          where id = ${f.id}
        `;
      } else {
        await sql`
          insert into faqs (faq_group, question, answer, link_href, link_label, towns, on_home, show_all, published, sort_order, updated_by)
          values (${f.group}, ${f.question}, ${f.answer}, ${f.linkHref}, ${f.linkLabel}, ${towns},
            ${f.onHome}, ${f.showAll}, ${f.published}, ${end}, ${context.userId})
        `;
      }
    }
    return readFaqs();
  });

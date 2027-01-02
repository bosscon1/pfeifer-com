import type { ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CtaBand } from "@/components/cta-band";
import { PageHero } from "@/components/page-hero";
import { canonical, SITE } from "@/data/site";
import { routeHead } from "@/lib/seo";
import { withBase } from "@/lib/preview-base";

const TITLE = "Home Remodeling Financing in Fayette & Coweta | Pfeifer";
const DESCRIPTION =
  "Planning a home addition or remodel in Fayette or Coweta County? Pfeifer Building Company offers third-party financing. Ask us about current options.";
const RENOFI = "https://pros.renofi.com/pros/pfeifer-building-company-llc";
const LYON = "https://www.lyonfinancial.net/apply/";

export const Route = createFileRoute("/financing/")({
  head: () => routeHead({ title: TITLE, description: DESCRIPTION, path: "/financing/" }),
  component: FinancingPage,
});

const H2 = "font-display text-3xl font-semibold text-ink sm:text-4xl";
const H3 = "font-display text-xl text-ink";
const P = "mt-4 max-w-3xl text-base leading-relaxed text-muted";
const CARD = "border border-line border-l-4 border-l-pfeifer bg-paper p-6";
const LINK = "text-pfeifer underline hover:text-pfeifer-dark";
const BUTTON =
  "inline-flex min-h-12 w-full items-center justify-center bg-pfeifer px-6 text-center font-sans text-sm font-bold uppercase tracking-wide text-paper no-underline hover:bg-pfeifer-dark md:w-auto";

function Section({ id, cream, children }: { id: string; cream?: boolean; children: ReactNode }) {
  return (
    <section id={id} className={`scroll-mt-24 py-16 sm:py-20 ${cream ? "bg-cream" : "bg-paper"}`}>
      <div className="mx-auto max-w-6xl px-5 sm:px-8">{children}</div>
    </section>
  );
}

const RENOFI_LINK = (
  <a href={RENOFI} className={LINK}>
    Pfeifer's RenoFi page
  </a>
);

const STEPS: Array<[string, ReactNode]> = [
  [
    "Tell us about your project",
    <>
      Share your project type, your town, and a few details about the work you have in mind. Photos
      are helpful. Let us know that you would like to ask about financing. You can use our{" "}
      <Link to="/contact/" className={LINK}>
        contact page
      </Link>{" "}
      or call{" "}
      <a href={SITE.phoneHref} className={LINK}>
        770-487-1380
      </a>
      .
    </>,
  ],
  [
    "Review your scope and contract options",
    "We will talk through the scope of the work and the difference between a fixed-price contract and a cost-plus contract. Having a clear scope makes it easier to compare ways to pay for the project.",
  ],
  [
    "Choose a financing option",
    <>
      Pfeifer refers customers to RenoFi and Lyon Financial. Start with RenoFi through {RENOFI_LINK},
      or apply online on the{" "}
      <a href={LYON} className={LINK}>
        Lyon Financial application page
      </a>
      . You apply directly with the provider.
    </>,
  ],
  [
    "Review the agreements before work begins",
    "Read the lender's written terms and your Pfeifer construction contract. Make sure you understand the cost of the financing and when payments for the project are due. Ask us how any deposit for your project should be paid.",
  ],
];

const COMPARE: Array<[string, ReactNode, ReactNode]> = [
  [
    "Best for",
    "Larger home renovations, such as additions and garages",
    "Outdoor and exterior home improvements, such as decks and patios",
  ],
  [
    "Loan type",
    "Renovation home equity loan or HELOC based on after-renovation value; secured by the home",
    "Fixed-rate home improvement loan; no home equity required",
  ],
  [
    "Amount",
    "From $25,000 to $750,000, depending on the program; Pfeifer's RenoFi page describes these loans for projects over $20,000",
    "From $5,000 up to $200,000",
  ],
  [
    "Terms",
    "Fixed-rate and variable-rate options; terms up to 20 years",
    "\u201cLow, fixed rates,\u201d according to Lyon Financial; terms up to 20 years",
  ],
  [
    "How to apply",
    <a href={RENOFI} className={LINK}>
      Start on Pfeifer's RenoFi page
    </a>,
    <a href={LYON} className={LINK}>
      Apply online with Lyon Financial
    </a>,
  ],
];

const PROJECTS = [
  ["/home-addition-contractor/", "Home additions", "Room additions, second stories, in-law suites, and sunrooms designed to match your home."],
  ["/detached-garages/", "Detached garages", "Custom detached garages, RV garages, and garages with bonus rooms."],
  ["/covered-porches-by-pfeifer/", "Covered porches", "Covered and screened porches, including porches with fireplaces."],
  ["/commercial-buildings/", "Commercial construction", "Commercial buildings, renovations, and tenant buildouts. Business owners can contact us to discuss payment for their project."],
  ["/decks-by-pfeifer/", "Decks", "Wood and composite decks, deck rebuilds, and deck repairs."],
  ["/kitchens/", "Kitchen remodels", "Cabinets, countertops, layouts, and full kitchen renovations."],
  ["/bathroom-remodels/", "Bathroom remodels", "Master baths, walk-in showers, and full bathroom updates."],
  ["/basement-remodels/", "Basement remodels", "Basement finishing for family rooms, offices, home gyms, and guest suites."],
] as const;

const PAY: Array<[string, string]> = [
  ["Cash or savings", "Paying with cash or savings avoids interest and loan fees. Consider how much savings you want to keep for unexpected repairs and other household expenses."],
  ["Home equity loan or HELOC", "A home equity loan usually provides a lump sum, often at a fixed rate. A home equity line of credit, or HELOC, lets you borrow as needed up to a limit, and its rate is often variable. Both generally use your home as collateral, which means your home could be at risk if you do not repay."],
  ["Cash-out refinance", "A cash-out refinance replaces your current mortgage with a larger one and gives you the difference in cash. It changes the terms of your mortgage, may involve closing costs, and uses your home as collateral."],
  ["Lender financing", "You can ask a bank, credit union, or another lender about financing for home improvements, including personal loans. You can also ask Pfeifer about RenoFi and Lyon Financial."],
];

const FAQS: Array<[string, ReactNode]> = [
  [
    "Does Pfeifer Building Company offer financing?",
    "Pfeifer Building Company refers homeowners to RenoFi and Lyon Financial for project financing. RenoFi arranges renovation loans based on the home's after-renovation value. Lyon Financial helps homeowners find fixed-rate home improvement loans, particularly for outdoor projects. All loans are made by third-party lenders and are subject to credit approval.",
  ],
  [
    "How do I get started with financing through Pfeifer?",
    <>
      You can start with RenoFi on {RENOFI_LINK}, or apply online through{" "}
      <a href={LYON} className={LINK}>
        Lyon Financial
      </a>
      . You can also contact Pfeifer Building Company first to discuss your project and receive a
      scope and estimate to share with the financing provider. Pfeifer does not make loans or decide
      loan approvals.
    </>,
  ],
  [
    "Does Pfeifer work with fixed-price and cost-plus contracts?",
    "Yes. Pfeifer Building Company offers both fixed-price and cost-plus contracts. A fixed-price contract sets the cost up front. A cost-plus contract bills the actual project costs plus Pfeifer's fee and gives you flexibility to make changes during the build. We can walk you through which option fits your project.",
  ],
  [
    "Does Pfeifer require a deposit?",
    "Pfeifer Building Company typically requires a deposit. The deposit starts the permitting process and allows us to set aside resources for your project, including design, ordering materials, and scheduling. If you plan to use financing, ask us and your lender how the deposit and later payments will be handled.",
  ],
  [
    "What other ways can I pay for a home renovation?",
    "Common ways to pay for a home renovation include cash or savings, a home equity loan, a home equity line of credit (HELOC), a cash-out refinance, or another type of lender financing. Some homeowners combine more than one. Compare the total cost, fees, and risks of each option before deciding.",
  ],
  [
    "Where can Pfeifer build my project?",
    "Pfeifer Building Company is a licensed general contractor based in Tyrone, Georgia, and has served homeowners since 1997. We work in Peachtree City, Tyrone, Newnan, Senoia, Fayetteville, Brooks, and nearby towns in Fayette and Coweta Counties. Contact our office to ask about your project and current financing options.",
  ],
  [
    "What should I ask a lender before signing a financing agreement?",
    "Ask the lender for the annual percentage rate, whether the rate can change, the repayment schedule, and all fees. Ask whether the loan is secured by your home or another asset, when the funds will be released, and what happens if your project cost changes. Read the written agreement before you sign.",
  ],
];

const TOWNS = [
  ["/peachtree-city-ga/", "Peachtree City"],
  ["/tyrone-ga/", "Tyrone"],
  ["/newnan-ga/", "Newnan"],
  ["/senoia-ga/", "Senoia"],
  ["/fayetteville-ga/", "Fayetteville"],
  ["/brooks-ga/", "Brooks"],
] as const;

const url = canonical("/financing/");
const JSON_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: TITLE,
      description: DESCRIPTION,
      inLanguage: "en-US",
      about: { "@id": `${SITE.canonicalOrigin}/#business` },
      publisher: { "@id": `${SITE.canonicalOrigin}/#business` },
      breadcrumb: { "@id": `${url}#breadcrumb` },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: canonical("/") },
        { "@type": "ListItem", position: 2, name: "Financing", item: url },
      ],
    },
  ],
}).replace(/</g, "\\u003c");

const disclosuresLink = (
  <a href="#disclosures" className={LINK}>
    financing disclosures
  </a>
);

function FinancingPage() {
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON_LD }} />
      <PageHero
        compact
        image="/images/full-home.jpg"
        alt="Remodeled home in Fayette County, Georgia"
        eyebrow="Plan your project"
        title="Financing for Home Additions and Remodeling in Fayette and Coweta"
        lede="Pfeifer Building Company refers homeowners in Fayette and Coweta Counties to RenoFi and Lyon Financial for financing on additions, renovations, and outdoor projects."
        showCtas
        primaryCtaLabel="Ask about financing"
      />

      <Section id="how-it-works">
        <h2 className={H2}>How financing works with Pfeifer</h2>
        <p className={P}>
          Start with the project itself. Once we know what you want to build, we can talk through
          the financing options available to you.
        </p>
        <ol className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([title, body], i) => (
            <li key={title} className={CARD}>
              <span className="font-mono text-sm font-bold text-pfeifer" aria-hidden="true">
                {i + 1}
              </span>
              <h3 className={`mt-2 ${H3}`}>{title}</h3>
              <p className="mt-3 text-base leading-relaxed text-muted">{body}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="financing-options" cream>
        <h2 className={H2}>Compare financing through RenoFi and Lyon Financial</h2>
        <p className={P}>
          We refer homeowners to two financing providers. RenoFi arranges renovation loans based on
          what your home is expected to be worth after the work. Lyon Financial helps homeowners
          find fixed-rate loans, with a focus on decks and other outdoor projects.
        </p>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div className={`flex flex-col ${CARD}`}>
            <h3 className={H3}>RenoFi renovation loans</h3>
            <p className="mt-4 text-base leading-relaxed text-muted">
              RenoFi Loans are a good fit for larger home renovations, such as a home addition or a
              detached garage. RenoFi uses your home's after-renovation value, the estimated value
              of your home once the work is complete, rather than only its current value.
            </p>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-relaxed text-muted">
              <li>RenoFi arranges home equity loan and HELOC options, with fixed-rate and variable-rate choices.</li>
              <li>Some options let you keep your existing mortgage without refinancing.</li>
              <li>After approval and closing, the loan funds are fully available to the homeowner, with no draws.</li>
              <li>RenoFi home equity loans are secured by a lien on your home.</li>
            </ul>
            <p className="my-4 text-base leading-relaxed text-muted">
              RenoFi is a broker. Your loan is underwritten and funded by a third-party lender,
              subject to credit approval.
            </p>
            <div className="mt-auto">
              <a href={RENOFI} className={BUTTON}>
                Explore financing with RenoFi
              </a>
            </div>
          </div>
          <div className={`flex flex-col ${CARD}`}>
            <h3 className={H3}>Lyon Financial fixed-rate home improvement loans</h3>
            <img
              src={withBase("/images/financing/lyon-financial-logo-wide.png")}
              alt="Lyon Financial logo"
              width={800}
              height={261}
              loading="lazy"
              decoding="async"
              className="mt-4 h-auto w-[200px] max-w-full object-contain md:w-[230px]"
            />
            <p className="mt-4 text-base leading-relaxed text-muted">
              According to Lyon Financial, it offers loans up to $200,000, “low, fixed rates,” and
              terms up to 20 years. Lyon Financial is veteran founded and has helped homeowners with
              financing since 1979.
            </p>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-relaxed text-muted">
              <li>Lyon Financial specializes in outdoor and exterior home improvements, including decks, patios, and outdoor living areas.</li>
              <li>Lyon Financial says these loans do not require home equity or an appraisal and do not place a lien on your home.</li>
              <li>Loan funds are paid in stages as work is completed and verified.</li>
            </ul>
            <p className="my-4 text-base leading-relaxed text-muted">
              Loans through Lyon Financial are provided by third-party lenders and are subject to
              credit approval. See the {disclosuresLink}.
            </p>
            <div className="mt-auto">
              <a href={LYON} className={BUTTON}>
                Apply with Lyon Financial
              </a>
            </div>
          </div>
        </div>

        <h3 className={`mt-12 ${H3}`} id="compare-heading">
          RenoFi and Lyon Financial at a glance
        </h3>
        <div
          className="mt-4 overflow-x-auto border border-line bg-paper"
          role="region"
          aria-labelledby="compare-heading"
          tabIndex={0}
        >
          <table className="w-full border-collapse text-left text-xs sm:text-sm leading-relaxed text-muted">
            <caption className="sr-only">RenoFi and Lyon Financial compared</caption>
            <thead>
              <tr className="border-b border-line bg-pfeifer-light text-ink">
                <td className="p-2 sm:p-3" />
                <th scope="col" className="p-2 sm:p-3">RenoFi</th>
                <th scope="col" className="p-2 sm:p-3">Lyon Financial</th>
              </tr>
            </thead>
            <tbody>
              {COMPARE.map(([label, renofi, lyon]) => (
                <tr key={label} className="border-b border-line align-top last:border-0">
                  <th scope="row" className="p-2 sm:p-3 text-ink">{label}</th>
                  <td className="p-2 sm:p-3">{renofi}</td>
                  <td className="p-2 sm:p-3">{lyon}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={P}>
          Financing is provided by third-party lenders, not by Pfeifer, and is subject to credit
          approval. Loan options and terms depend on the lender and your project. See the{" "}
          {disclosuresLink} below.
        </p>
      </Section>

      <Section id="projects">
        <h2 className={H2}>Plan financing for your addition, remodel, or outdoor project</h2>
        <p className={P}>
          Whether you are adding space to your home or updating the rooms you already use, it helps
          to settle on a budget before choosing every detail. RenoFi arranges loans for home
          renovations, including additions and garages. Lyon Financial focuses on decks, patios, and
          other exterior home improvements. Ask us about your project, or talk with us about paying
          another way.
        </p>
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PROJECTS.map(([href, title, body]) => (
            <li key={href} className={CARD}>
              <h3 className={H3}>
                <Link to={href} className={LINK}>
                  {title}
                </Link>
              </h3>
              <p className="mt-3 text-base leading-relaxed text-muted">{body}</p>
            </li>
          ))}
        </ul>
        <p className={P}>
          The financing options on this page are for homeowners. Eligibility depends on the project
          and the lender.
        </p>
      </Section>

      <Section id="contracts" cream>
        <h2 className={H2}>Financing a fixed-price or cost-plus project</h2>
        <p className={P}>
          Pfeifer Building Company offers both fixed-price and cost-plus contracts. The contract you
          choose affects how the cost of your project is set, so discuss it with both us and your
          lender before you borrow.
        </p>
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          <div className={CARD}>
            <h3 className={H3}>Fixed-price contracts</h3>
            <p className="mt-3 text-base leading-relaxed text-muted">
              A fixed-price contract sets the cost up front for the agreed scope of work. That gives
              you a defined project cost to use when you plan your budget or talk with a lender. If
              you decide to make a change, we agree on the change and its cost before that work is
              done. If a change adds to the cost, check whether your budget or financing covers it.
            </p>
          </div>
          <div className={CARD}>
            <h3 className={H3}>Cost-plus contracts</h3>
            <p className="mt-3 text-base leading-relaxed text-muted">
              A cost-plus contract bills the actual project costs plus Pfeifer's fee. It gives you
              flexibility to make changes during the build, but the final cost depends on the actual
              costs. Ask your lender whether the amount available can change if the project changes,
              and plan how you would cover costs above the amount you borrow.
            </p>
          </div>
        </div>
        <p className={P}>
          Financing can typically be used with either our fixed-price or cost-plus contracts — ask
          us how it works for your project.
        </p>
        <p className={P}>
          The two providers release funds differently. With a RenoFi Loan, the homeowner receives
          the loan funds at closing. Lyon Financial pays in stages after Pfeifer submits photos of
          completed work. Lyon sends both the customer and Pfeifer a “Clear to Start Construction”
          email after the loan documents are signed.
        </p>
        <p className={P}>
          Read more about{" "}
          <Link to="/transparent-pricing/" className={LINK}>
            fixed-price and cost-plus pricing
          </Link>
          .
        </p>
      </Section>

      <Section id="budgeting">
        <h2 className={H2}>Ways to pay for a home project</h2>
        <p className={P}>
          Homeowners pay for home improvements in several ways. Some use one source, and others
          combine savings with borrowed money. These are general descriptions of common options.
        </p>
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {PAY.map(([title, body]) => (
            <div key={title} className={CARD}>
              <h3 className={H3}>{title}</h3>
              <p className="mt-3 text-base leading-relaxed text-muted">{body}</p>
            </div>
          ))}
        </div>
        <h3 className={`mt-10 ${H3}`}>Before you set your budget</h3>
        <ul className="mt-4 max-w-3xl list-disc space-y-2 pl-5 text-base leading-relaxed text-muted">
          <li>Separate the work you need from the upgrades you would like to have.</li>
          <li>When comparing loans, look at the APR, fees, repayment schedule, and total cost, not only the monthly payment.</li>
          <li>Ask the lender when funds become available and compare that with the payment schedule in your construction contract.</li>
          <li>Leave room in your budget for changes or conditions discovered after work begins.</li>
        </ul>
      </Section>

      <Section id="financing-faq" cream>
        <h2 className={H2}>Financing questions homeowners ask</h2>
        <div className="mt-8 max-w-3xl space-y-8">
          {FAQS.map(([q, a]) => (
            <div key={q}>
              <h3 className={H3}>{q}</h3>
              <p className="mt-3 text-base leading-relaxed text-muted">{a}</p>
            </div>
          ))}
        </div>
        <p className={P}>
          For more answers, visit our{" "}
          <Link to="/frequently-asked-questions/" className={LINK}>
            frequently asked questions
          </Link>
          .
        </p>
      </Section>

      <Section id="local">
        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <h2 className={H2}>A local general contractor since 1997</h2>
            <p className={P}>
              Pfeifer Building Company LLC is a licensed general contractor that has been building
              since 1997. Our office is in Tyrone, Georgia, and we serve homeowners and businesses
              in Fayette County and Coweta County.
            </p>
            <p className={P}>
              We serve{" "}
              {TOWNS.map(([href, name]) => (
                <span key={href}>
                  <Link to={href} className={LINK}>
                    {name}
                  </Link>
                  ,{" "}
                </span>
              ))}
              and nearby towns in Fayette and Coweta Counties. See our{" "}
              <Link to="/service-area/" className={LINK}>
                full service area
              </Link>{" "}
              or{" "}
              <Link to="/about/" className={LINK}>
                learn more about Pfeifer
              </Link>
              .
            </p>
          </div>
          <div className={CARD}>
            <p className="font-display text-xl text-ink">Office details:</p>
            <ul className="mt-4 space-y-2 text-base leading-relaxed text-muted">
              <li>Pfeifer Building Company LLC</li>
              <li>1415 Senoia Rd Suite B, Tyrone GA 30290</li>
              <li>
                Phone:{" "}
                <a href="tel:7704871380" className={LINK}>
                  770-487-1380
                </a>
              </li>
              <li>
                Email:{" "}
                <a href="mailto:office@pfeiferbuild.com" className={LINK}>
                  office@pfeiferbuild.com
                </a>
              </li>
              <li>Hours: Mon–Fri 9am–4pm ET</li>
            </ul>
          </div>
        </div>
      </Section>

      <Section id="disclosures" cream>
        <div className="max-w-4xl space-y-4 text-sm leading-relaxed text-muted">
          <p>
            This page provides general information about ways to pay for a construction project. It
            is not financial, tax, or legal advice, and it is not an offer of credit. Pfeifer
            Building Company LLC refers homeowners to RenoFi and Lyon Financial. Pfeifer does not
            lend money, make credit decisions, or guarantee approval. All financing is provided by
            third-party lenders, not by Pfeifer, and is subject to credit approval.
          </p>
          <p>
            <strong>RenoFi disclosure:</strong> Loan terms and conditions apply, including
            acceptable membership requirements stipulated by third-party credit union lenders. Not
            all borrowers or property types qualify. RenoFi is a broker, not a lender, and does not
            make credit decisions. Loans underwritten and funded by third party lenders. NMLS #
            1802847 / # 2412747 (www.nmlsconsumeraccess.org). In CA: Renovation Technologies
            Holdings Inc., CA Department of Real Estate Broker License # 02195161. Renofi and
            contractor are not affiliated with nor compensated by each other.
          </p>
          <p>
            <strong>Lyon Financial disclosure:</strong> Loan terms, including APR, may vary based on
            loan purpose, amount, term length, credit profile, and other factors. The lowest
            advertised rates are available to the most creditworthy applicants and may require
            specific loan conditions. All loans are subject to credit approval; not all applicants
            will qualify. Additional terms, conditions, and state restrictions may apply. Rates and
            terms are subject to change without notice. Availability of rates and terms varies by
            Lender. Lyon Financial acts as a Facilitator and is not a lender or a broker. The
            information you provide to Lyon Financial is not an application for a loan from Lyon
            Financial.
          </p>
        </div>
      </Section>

      <CtaBand
        stacked
        title="Let's talk about your project"
        body="Tell us what you would like to build and whether you are interested in financing. We will walk you through the next steps."
        contactLabel="Contact Pfeifer"
      />
    </main>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHero } from "@/components/page-hero";
import { SITE } from "@/data/site";
import { routeHead } from "@/lib/seo";

export const Route = createFileRoute("/terms-of-service/")({
  head: () =>
    routeHead({
      title: "Terms of Service | Pfeifer Building Company LLC",
      description:
        "Terms of Service governing use of pfeiferbuild.com, website services, and SMS messaging programs offered by Pfeifer Building Company LLC.",
      path: "/terms-of-service/",
    }),
  component: TermsOfServicePage,
});

function TermsOfServicePage() {
  return (
    <main>
      <PageHero
        image="/images/full-home.jpg"
        alt="Pfeifer Building Company office and residential projects"
        eyebrow="Legal"
        title="Terms of Service"
        lede="Effective Date: October 28, 2025"
      />
      <article className="mx-auto max-w-3xl space-y-8 px-4 py-14 text-muted leading-relaxed">
        <p>
          Welcome to pfeiferbuild.com (“we,” “our,” or “us”). These Terms of Service (“Terms”)
          govern your use of our website, mobile app, or other services (collectively referred to as
          the “Services”), including any SMS messaging programs offered by{" "}
          <strong className="text-ink">Pfeifer Building Company LLC</strong> (doing business as
          “Pfeifer Building Company”). By accessing or using our Services, you agree to be bound by
          these Terms. If you do not agree to these Terms, you should not use our Services.
        </p>

        <section>
          <h2 className="font-display text-2xl text-ink">1. Acceptance of Terms</h2>
          <p className="mt-3">
            By accessing or using our Services, you agree to comply with and be bound by these
            Terms, along with our{" "}
            <Link to="/privacy-policy/" className="text-pfeifer no-underline hover:underline">
              Privacy Policy
            </Link>
            , which is incorporated by reference. We reserve the right to update or modify these
            Terms at any time without prior notice. You are responsible for reviewing these Terms
            periodically, and continued use of the Services constitutes your acceptance of any
            changes.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">2. Eligibility</h2>
          <p className="mt-3">
            You must be at least 18 years old to use our Services. By using our Services, you
            represent and warrant that you are of legal age to form a binding contract or have
            received consent from a parent or guardian to use the Services.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">3. Account Registration</h2>
          <p className="mt-3">
            In order to use certain features of our Services, you may need to create an account. You
            agree to provide accurate, current, and complete information when registering for an
            account, and to update that information as necessary. You are responsible for maintaining
            the confidentiality of your account credentials and for all activities that occur under
            your account.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">4. Use of the Services</h2>
          <p className="mt-3">
            You agree to use our Services only for lawful purposes and in accordance with these
            Terms. You agree not to:
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-6">
            <li>Violate any applicable laws or regulations.</li>
            <li>
              Engage in any activity that disrupts or interferes with the proper functioning of our
              Services.
            </li>
            <li>
              Attempt to gain unauthorized access to any part of our Services, other user accounts,
              or our systems.
            </li>
            <li>
              Use our Services to transmit or distribute harmful or malicious content, including
              viruses or malware.
            </li>
          </ul>
          <p className="mt-3">
            We reserve the right to suspend or terminate your account or access to our Services if
            you violate these Terms.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">
            5. SMS Messaging Program Disclosures and Terms
          </h2>
          <p className="mt-3">
            If you opt in to receive SMS messages from{" "}
            <strong className="text-ink">Pfeifer Building Company LLC</strong> (e.g., by texting a
            keyword to our short code or providing your phone number through our website or forms),
            you consent to receive recurring automated promotional and informational text messages.
            Message frequency varies (e.g., up to 4 messages per month for promotional campaigns).
            Message and data rates may apply depending on your mobile carrier. By opting in, you
            agree that these messages are not sponsored, endorsed, or administered by any third
            party.
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-6">
            <li>
              <strong className="text-ink">Opt-In Consent:</strong> Your opt-in constitutes express
              written consent under applicable laws (e.g., TCPA). You must be 18 years or older and
              the account holder of the mobile device. Consent is not a condition of purchasing any
              goods or services.
            </li>
            <li>
              <strong className="text-ink">Opt-Out:</strong> Reply <strong className="text-ink">STOP</strong> to any SMS message
              to cancel and opt out of future messages. After opting out, you will receive one
              confirmation message. You may opt back in by texting a valid opt-in keyword (e.g.,
              “JOIN”) to our short code.
            </li>
            <li>
              <strong className="text-ink">Help:</strong> Reply <strong className="text-ink">HELP</strong> to any SMS message for
              assistance or contact us at{" "}
              <a
                href="mailto:contact@pfeiferbuild.com"
                className="text-pfeifer no-underline hover:underline"
              >
                contact@pfeiferbuild.com
              </a>{" "}
              or <strong className="text-ink">770.487.1380</strong>.
            </li>
            <li>
              <strong className="text-ink">Carrier Support:</strong> For support with
              carrier-specific issues (e.g., T-Mobile or Verizon), contact your carrier directly. We
              are not responsible for undelivered messages due to carrier issues.
            </li>
            <li>
              <strong className="text-ink">Terms &amp; Conditions:</strong> These terms apply to all
              SMS communications. See our{" "}
              <Link to="/privacy-policy/" className="text-pfeifer no-underline hover:underline">
                Privacy Policy
              </Link>{" "}
              for details on data handling. Consent is revocable at any time.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">6. Intellectual Property</h2>
          <p className="mt-3">
            All content and materials on our Services, including but not limited to text, graphics,
            logos, images, videos, software, and trademarks, are the property of Pfeifer Building
            Company LLC or its licensors and are protected by copyright, trademark, and other
            intellectual property laws. You may not use, copy, reproduce, distribute, or create
            derivative works of any content without our express permission.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">7. Payment and Fees</h2>
          <p className="mt-3">
            Some of our Services may require payment. By using paid features, you agree to pay all
            applicable fees and charges associated with your use of the Services. We may update our
            pricing and payment terms at any time, and we will notify you of any significant
            changes. Payments may be processed by third-party payment providers, and you agree to
            comply with their terms and conditions.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">8. Termination</h2>
          <p className="mt-3">
            We reserve the right to suspend or terminate your access to our Services, in whole or in
            part, at our sole discretion and without prior notice, if you violate these Terms or
            engage in activities that we believe are harmful to our Services, users, or the
            community. You may terminate your account at any time by contacting us.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">
            9. Disclaimers and Limitation of Liability
          </h2>
          <p className="mt-3">
            Our Services are provided “as is” and “as available,” without any warranties of any
            kind, either express or implied. We do not warrant that the Services will be error-free,
            uninterrupted, or secure. To the fullest extent permitted by law, we disclaim all
            warranties, including implied warranties of merchantability or fitness for a particular
            purpose.
          </p>
          <p className="mt-3">
            In no event will Pfeifer Building Company LLC be liable for any indirect, incidental,
            special, consequential, or punitive damages, or any loss of profits or data, arising out
            of or in connection with your use of the Services.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">10. Indemnification</h2>
          <p className="mt-3">
            You agree to indemnify, defend, and hold harmless Pfeifer Building Company LLC, its
            affiliates, and its employees, agents, and partners from any claims, damages, or
            expenses (including reasonable attorneys’ fees) arising out of your use of our Services,
            violation of these Terms, or infringement of any rights of a third party.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">11. Governing Law</h2>
          <p className="mt-3">
            These Terms will be governed by and construed in accordance with the laws of the State
            of Georgia, without regard to its conflict of law principles. Any disputes arising from
            these Terms will be resolved in the courts located in Fayette County, Georgia.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">12. Severability</h2>
          <p className="mt-3">
            If any provision of these Terms is found to be invalid, illegal, or unenforceable, the
            remaining provisions will remain in full force and effect.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">13. Entire Agreement</h2>
          <p className="mt-3">
            These Terms, together with our{" "}
            <Link to="/privacy-policy/" className="text-pfeifer no-underline hover:underline">
              Privacy Policy
            </Link>
            , constitute the entire agreement between you and Pfeifer Building Company LLC regarding
            the use of our Services. Any previous agreements, whether written or oral, are
            superseded by these Terms.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">14. Contact Us</h2>
          <p className="mt-3">
            <strong className="text-ink">{SITE.legal}</strong>
            <br />
            {SITE.addressLine}
            <br />
            {SITE.cityLine}
            <br />
            <a
              href="mailto:contact@pfeiferbuild.com"
              className="text-pfeifer no-underline hover:underline"
            >
              contact@pfeiferbuild.com
            </a>
            <br />
            <a href={SITE.phoneHref} className="text-pfeifer no-underline hover:underline">
              {SITE.phone}
            </a>
          </p>
        </section>
      </article>
    </main>
  );
}

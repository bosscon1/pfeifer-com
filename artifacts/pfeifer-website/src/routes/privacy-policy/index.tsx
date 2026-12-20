import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "@/components/page-hero";
import { SITE } from "@/data/site";
import { routeHead } from "@/lib/seo";

export const Route = createFileRoute("/privacy-policy/")({
  head: () =>
    routeHead({
      title: "Privacy Policy | Pfeifer Building Company LLC",
      description:
        "Privacy Policy explaining how Pfeifer Building Company LLC collects, uses, and protects your personal information and SMS opt-in data.",
      path: "/privacy-policy/",
    }),
  component: PrivacyPolicyPage,
});

function PrivacyPolicyPage() {
  return (
    <main>
      <PageHero
        image="/images/full-home.jpg"
        alt="Pfeifer Building Company office and residential projects"
        eyebrow="Legal"
        title="Privacy Policy"
        lede="Effective Date: October 28, 2025"
      />
      <article className="mx-auto max-w-3xl space-y-8 px-4 py-14 text-muted leading-relaxed">
        <p>
          At <strong className="text-ink">Pfeifer Building Company LLC</strong> (doing business as
          “Pfeifer Building Company”), we are committed to protecting your privacy. This Privacy
          Policy explains how we collect, use, and share your personal information when you use our
          website, mobile app, or services (collectively referred to as “Services”), including any
          SMS messaging programs. By using our Services, you agree to the terms outlined in this
          Privacy Policy.
        </p>

        <section>
          <h2 className="font-display text-2xl text-ink">1. Information We Collect</h2>
          <p className="mt-3">We may collect the following types of information:</p>
          <ul className="mt-3 list-disc space-y-2 pl-6">
            <li>
              <strong className="text-ink">Personal Information:</strong> This includes information
              that identifies you personally, such as your name, email address, phone number,
              mailing address, and payment details.
            </li>
            <li>
              <strong className="text-ink">Non-Personal Information:</strong> This includes data
              that does not directly identify you, such as browsing activity, device type, IP
              address, and cookies.
            </li>
            <li>
              <strong className="text-ink">Usage Data:</strong> We may collect data about how you
              use our Services, including pages visited, features used, and time spent.
            </li>
            <li>
              <strong className="text-ink">Mobile Opt-In Data:</strong> For SMS messaging programs,
              this includes your phone number and consent to receive messages, collected only with
              your explicit permission.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">2. How We Use Your Information</h2>
          <p className="mt-3">We use the information we collect to:</p>
          <ul className="mt-3 list-disc space-y-2 pl-6">
            <li>Provide and improve our Services.</li>
            <li>
              Communicate with you, including customer support and marketing communications (with
              your consent).
            </li>
            <li>Process payments and fulfill transactions.</li>
            <li>Comply with legal obligations.</li>
            <li>Prevent fraud and ensure security.</li>
            <li>Customize and enhance your user experience.</li>
            <li>
              Send SMS messages as part of our messaging programs, including notifications, updates,
              and promotional content, only after obtaining your express consent.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">3. How We Share Your Information</h2>
          <p className="mt-3">
            We may share your information in the following circumstances:
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-6">
            <li>
              <strong className="text-ink">Service Providers:</strong> We may share your information
              with third-party vendors who help us operate our Services (e.g., payment processors,
              hosting providers, analytics services). These service providers are contractually
              obligated to protect your information and use it only for the purposes we specify.
            </li>
            <li>
              <strong className="text-ink">Legal Requirements:</strong> We may disclose your
              information if required by law or to protect the rights, property, or safety of our
              company, users, or others.
            </li>
            <li>
              <strong className="text-ink">Business Transfers:</strong> In the event of a merger,
              acquisition, or sale of assets, your information may be transferred as part of the
              transaction.
            </li>
            <li>
              <strong className="text-ink">No Sharing of Mobile Opt-In Data:</strong> Pfeifer
              Building Company LLC does not share mobile opt-in data (such as phone numbers or SMS
              consent records) with third parties or affiliates for their own marketing or other
              purposes. We only share such data with trusted service providers as necessary to
              deliver the Services, and only under strict confidentiality agreements that prohibit
              further sharing or use.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">
            4. Cookies and Tracking Technologies
          </h2>
          <p className="mt-3">
            We use cookies and similar technologies to collect information about how you interact
            with our Services. You can control cookies through your browser settings, but disabling
            cookies may affect your experience with our Services.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">5. Data Security</h2>
          <p className="mt-3">
            We take reasonable measures to protect your personal information from unauthorized
            access, alteration, or destruction. However, no method of transmission over the internet
            is 100% secure, and we cannot guarantee absolute security.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">6. Your Rights and Choices</h2>
          <p className="mt-3">You have the right to:</p>
          <ul className="mt-3 list-disc space-y-2 pl-6">
            <li>Access, update, or delete your personal information.</li>
            <li>Opt out of receiving marketing communications.</li>
            <li>Object to the processing of your personal information in certain circumstances.</li>
            <li>
              Revoke consent for SMS messaging at any time by replying{" "}
              <strong className="text-ink">“STOP”</strong> to any SMS message or contacting us
              directly.
            </li>
          </ul>
          <p className="mt-3">
            If you wish to exercise any of these rights, please contact us at{" "}
            <a
              href="mailto:contact@pfeiferbuild.com"
              className="text-pfeifer no-underline hover:underline"
            >
              contact@pfeiferbuild.com
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">7. Children’s Privacy</h2>
          <p className="mt-3">
            Our Services are not intended for children under the age of 13, and we do not knowingly
            collect personal information from children. If you believe we have collected information
            from a child, please contact us immediately.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">8. Changes to This Privacy Policy</h2>
          <p className="mt-3">
            We may update this Privacy Policy from time to time. When we do, we will post the
            updated version on our website and update the “Effective Date” above. We encourage you to
            review this Privacy Policy periodically to stay informed about our data practices.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">9. Contact Us</h2>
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

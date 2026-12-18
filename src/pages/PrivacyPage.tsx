import React from 'react';
import { useApp } from '../context/AppContext';

export const PrivacyPage: React.FC = () => {
  const { t, settings } = useApp();

  return (
    <div className="bg-canvas min-h-screen">
      <section className="bg-band-deep text-[#FAF7F0] border-b border-transparent dark:border-line py-7 md:py-16">
        <div className="max-w-4xl mx-auto px-4 md:px-6">
          <h1 className="font-display text-2xl md:text-5xl font-semibold tracking-tight">
            {t.privacy.heading}
          </h1>
          <p className="mt-1.5 md:mt-2 text-xs md:text-sm text-[#D7E2E0]">{t.privacy.updated}</p>
        </div>
      </section>

      <article className="max-w-4xl mx-auto px-4 md:px-6 py-8 md:py-16 space-y-7 md:space-y-10 text-ink leading-relaxed">
        <section>
          <h2 className="font-display text-2xl font-semibold text-ink-strong mb-2">
            1. Data We Collect &amp; How We Use It
          </h2>
          <p className="text-ink-muted">
            Maza Wok – Chinese &amp; Thai Café collects only the information needed to prepare and
            deliver your order, respond to your enquiry, or confirm a table or event booking: your
            name, phone number, optional email address, delivery address, and order notes. Order,
            booking, and enquiry records are stored securely and are visible only to authorised Maza
            Wok owners and staff. We never sell or share your personal details with third-party
            advertisers.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-semibold text-ink-strong mb-2">
            2. Delivery, Pricing &amp; Refunds
          </h2>
          <p className="text-ink-muted">
            All menu prices are listed in Pakistani Rupees (PKR). Single portions serve one guest
            and Family portions serve three to four guests. Delivery charges, minimum order values,
            and estimated delivery times vary by sector (such as G-15, G-14, G-13, F-15, and Gulberg
            Greens) and are confirmed on the Order Online page before you send your WhatsApp
            message. Orders are paid in cash on delivery or at the café counter unless confirmed
            otherwise. If an item is missing, incorrect, or arrives damaged, please contact us by
            phone or WhatsApp within 60 minutes of delivery on{' '}
            <span className="font-latin tabular-nums">{settings.phonePrimary}</span> or email{' '}
            <span className="font-latin">{settings.emailPrimary}</span> so we can arrange a
            replacement or fair resolution.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-semibold text-ink-strong mb-2">
            3. Food Allergen Notice
          </h2>
          <p className="text-ink-muted">
            Dishes are prepared in a shared kitchen handling seafood (prawns and fish), tree nuts
            (cashews and almonds), soy, wheat and gluten, eggs, sesame, and dairy. Please state any
            food allergies clearly in your order notes or inform our staff before dining.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-semibold text-ink-strong mb-2">
            4. Local Storage &amp; Cookies
          </h2>
          <p className="text-ink-muted">
            We use essential browser storage solely to remember your basket items and chosen display
            language (English or Urdu), plus standard authentication cookies when authorised staff
            sign in to manage the menu. We do not load third-party advertising trackers on this
            website.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-semibold text-ink-strong mb-2">
            5. Google Maps Integration
          </h2>
          <p className="text-ink-muted">
            This website integrates Google Maps features and content to display our café location
            and provide directions. Use of Google Maps features is subject to the current{' '}
            <a
              href="https://maps.google.com/help/terms_maps/?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-ink font-medium underline"
            >
              Google Maps/Google Earth Additional Terms of Service
            </a>{' '}
            and{' '}
            <a
              href="https://policies.google.com/privacy?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-ink font-medium underline"
            >
              Google Privacy Policy
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-semibold text-ink-strong mb-2">
            6. Contact &amp; Data Requests
          </h2>
          <p className="text-ink-muted">
            To ask about your stored order or request deletion of your contact details, email{' '}
            <span className="font-latin">{settings.emailPrimary}</span> (or{' '}
            <span className="font-latin">{settings.emailSecondary}</span>) or call{' '}
            <span className="font-latin tabular-nums">{settings.phonePrimary}</span> /{' '}
            <span className="font-latin tabular-nums">{settings.phoneSecondary}</span>.
          </p>
        </section>
      </article>
    </div>
  );
};

import { Layout } from "@/components/layout/Layout";
import { SEOHead } from "@/components/shared/SEOHead";
import { motion } from "framer-motion";
import { Link } from "@/lib/router-compat";
import {
  ArrowRight,
  Check,
  Download,
  UserCheck,
  FileText,
  Play,
  Shield,
  Heart,
  Car,
  Plane,
  Home,
  Users,
  BarChart3,
  BadgeCheck,
  Handshake,
  Star,
  Phone,
  Clock,
  Award,
  HeadphonesIcon,
  CalendarCheck,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ProductOnboardingBlock } from "@/components/shared/ProductOnboardingBlock";
import { GradientRing } from "@/components/ui/GradientRing";
import { TUSHIL_LINKS } from "@/lib/appLinks";
import choicefinxShowcase from "@/assets/choicefinx-showcase.webp";

const stats = [
  { icon: Shield, value: "1,000+", label: "Policyholders" },
  { icon: Handshake, value: "10+", label: "Insurers via partner" },
  { icon: BadgeCheck, value: "IRDAI", label: "Registered broker partner" },
];

const features = [
  {
    icon: HeadphonesIcon,
    title: "Dedicated Claims Support",
    description:
      "End-to-end assistance from filing to settlement — we act as your advocate when it matters most.",
  },
  {
    icon: Shield,
    title: "IRDAI-Registered Broker Partner",
    description:
      "Policies are placed through Shrigoda Insurance Brokers, an IRDAI-registered insurance broker; SERNET acts as a referrer.",
  },
  {
    icon: Handshake,
    title: "10+ Insurers via Partner",
    description:
      "Access to life, health, motor and general insurance policies from 10+ insurers through our broker partner.",
  },
  {
    icon: Award,
    title: "Needs-Based Comparison",
    description:
      "Policy options compared by the broker partner against your stated needs; the final choice is yours.",
  },
  {
    icon: Clock,
    title: "Digital Policy Issuance",
    description:
      "Policy documents are issued by the insurer, often digitally, once underwriting is complete.",
  },
  {
    icon: Phone,
    title: "Always Available",
    description:
      "Reach our experts via call, WhatsApp, or in-person — especially during claims.",
  },
];

const products = [
  {
    icon: Shield,
    name: "Life Insurance",
    description:
      "Term plans, endowment policies, and ULIPs to secure your family's financial future.",
  },
  {
    icon: Heart,
    name: "Health Insurance",
    description:
      "Individual, family floater, and senior citizen plans with cashless hospitalisation.",
  },
  {
    icon: Car,
    name: "Motor Insurance",
    description:
      "Comprehensive and third-party car & bike insurance with instant issuance.",
  },
  {
    icon: Plane,
    name: "Travel Insurance",
    description:
      "Domestic and international coverage for medical emergencies, cancellations, and more.",
  },
  {
    icon: Home,
    name: "Home Insurance",
    description:
      "Protect your property against natural disasters, theft, fire, and unforeseen events.",
  },
  {
    icon: Users,
    name: "Employee Benefits",
    description:
      "Group health, group term life, and key-man insurance solutions for businesses.",
  },
];

const testimonials = [
  {
    name: "Arun D.",
    role: "Policyholder, Mumbai",
    text: "When my father was hospitalised, Tushil's claims team handled everything. We didn't have to chase the insurer even once.",
  },
  {
    name: "Meena R.",
    role: "Business Owner, Ahmedabad",
    text: "They set up group health insurance for my 50-person team. The process was smooth and the coverage is excellent.",
  },
  {
    name: "Sanjay V.",
    role: "Family Man, Jaipur",
    text: "The free portfolio review revealed I was over-insured on motor but under-insured on health. Saved me money and gave me peace of mind.",
  },
];

const Tushil = () => (
  <Layout>
    <SEOHead
      title="Tushil Insurance Platform"
      description="Compare and buy life, health, motor and travel insurance through Tushil by SERNET, placed by our IRDAI-registered broker partner — no charge to you."
      path="/tushil"
    />
    {/* Hero */}
    <section className="section-padding bg-background">
      <div className="container-sernet">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold tracking-wide uppercase mb-4">
              Insurance Distribution
            </span>
            <h1 className="heading-xl mb-4">
              Insurance with{" "}
              <span className="text-primary font-normal">claims support</span>{" "}
              that matters
            </h1>
            <p className="text-body text-muted-foreground mb-8 max-w-lg">
              Through our IRDAI-registered broker partner, we help you access
              policies from 10+ insurers — with claims assistance coordinated
              with the broker when you need it most.
            </p>
            <ul className="space-y-2 mb-8">
              {[
                "Insurance through an IRDAI-registered broker partner",
                "Claims Assistance Coordinated with the Broker",
                "Policies from 10+ Insurers via Partner",
                "Needs-Based Policy Comparison",
                "End-to-End Service",
              ].map((hook) => (
                <li
                  key={hook}
                  className="flex items-center gap-2 text-sm text-foreground"
                >
                  <Check className="w-4 h-4 text-primary shrink-0" />
                  {hook}
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center gap-3 mb-10">
              <GradientRing>
                <a
                  href={TUSHIL_LINKS.LOGIN}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary text-sm"
                >
                  Go to Tushil <ArrowRight className="w-4 h-4 ml-2" />
                </a>
              </GradientRing>
              <Link to="/schedule-call" className="btn-secondary text-sm">
                <CalendarCheck className="w-4 h-4 mr-2" /> Book a Consultation
              </Link>
            </div>
            <div className="flex flex-wrap gap-6 lg:gap-8">
              {stats.map((stat, i) => (
                <div key={i} className="flex items-center gap-2.5">
                  <div className="flex items-center justify-center w-9 h-9 rounded-full bg-primary/10">
                    <stat.icon className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground leading-tight">
                      {stat.value}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {stat.label}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="flex items-center justify-center"
          >
            <img
              src={choicefinxShowcase}
              alt="Tushil insurance comparison platform – life, health, motor and travel insurance solutions for families"
              width={1280}
              height={720}
              className="rounded-xl w-full max-w-[540px] object-contain dark:bg-white dark:p-3"
            />
          </motion.div>
        </div>
      </div>
    </section>

    <ProductOnboardingBlock
      tab="insure"
      restrictOnline={false}
      showKyc={false}
    />

    {/* Why Tushil */}
    <section className="section-padding bg-section-alt">
      <div className="container-sernet">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="heading-lg text-foreground mb-3 text-center"
        >
          Why Tushil?
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="text-body text-center mb-12 max-w-2xl mx-auto"
        >
          Insurance is only as good as the support you get when you need it.
        </motion.p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.06 }}
              className="feature-card group"
            >
              <div className="w-11 h-11 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <f.icon className="w-5 h-5 text-primary" />
              </div>
              <h3 className="heading-md text-foreground mb-2">{f.title}</h3>
              <p className="text-small leading-relaxed">{f.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>

    {/* Products */}
    <section className="section-padding">
      <div className="container-sernet">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="heading-lg text-foreground mb-3 text-center"
        >
          Insurance products we cover
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="text-body text-center mb-12 max-w-2xl mx-auto"
        >
          Comprehensive coverage across every insurance category you need.
        </motion.p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((p, i) => (
            <motion.div
              key={p.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.06 }}
              className="feature-card group"
            >
              <div className="w-11 h-11 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <p.icon className="w-5 h-5 text-primary" />
              </div>
              <h3 className="heading-md text-foreground mb-2">{p.name}</h3>
              <p className="text-small leading-relaxed">{p.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>

    {/* Free Review CTA */}
    <section className="section-padding bg-section-alt">
      <div className="container-sernet">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="rounded-2xl border border-primary/10 p-8 md:p-12 lg:p-16 flex flex-col lg:flex-row items-center gap-8 lg:gap-16"
        >
          <div className="flex-1 text-center lg:text-left">
            <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold tracking-wide uppercase mb-4">
              Free Service
            </span>
            <h2 className="heading-lg text-foreground mb-3">
              Free Insurance Portfolio Review
            </h2>
            <p className="text-body text-muted-foreground mb-6 max-w-xl">
              We'll evaluate your coverage, identify gaps, and recommend the
              right products — completely free. Our claims expertise means we
              know what matters when it counts.
            </p>
            <ul className="space-y-2 mb-8">
              {[
                "Coverage adequacy and gap analysis",
                "Premium optimisation across policies",
                "Claim settlement ratio comparison",
                "No obligation — 100% free",
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2 text-sm text-foreground justify-center lg:justify-start"
                >
                  <Check className="w-4 h-4 text-primary shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-3 justify-center lg:justify-start">
              <Link to="/open-account?tab=insure" className="btn-primary">
                Get Free Review <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
              <Link to="/schedule-call" className="btn-secondary">
                <CalendarCheck className="w-4 h-4 mr-2" /> Book Consultation
              </Link>
            </div>
          </div>
          <div className="flex-shrink-0 w-full max-w-[280px] lg:max-w-[320px]">
            <div className="rounded-xl bg-background border border-border p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    Insurance Score
                  </p>
                  <p className="text-xs text-muted-foreground">Sample Report</p>
                </div>
              </div>
              <div className="space-y-3">
                {[
                  { label: "Coverage Adequacy", value: "72%", width: "72%" },
                  {
                    label: "Premium Efficiency",
                    value: "Good",
                    width: "65%",
                    accent: true,
                  },
                  { label: "Claims Readiness", value: "85%", width: "85%" },
                ].map((bar) => (
                  <div key={bar.label}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-muted-foreground">{bar.label}</span>
                      <span className="text-foreground font-medium">
                        {bar.value}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-muted">
                      <div
                        className={`h-2 rounded-full ${bar.accent ? "bg-accent" : "bg-primary"}`}
                        style={{ width: bar.width }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>

    {/* Testimonials */}
    <section className="section-padding">
      <div className="container-sernet">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="heading-lg text-foreground mb-3 text-center"
        >
          What our policyholders say
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="text-body text-center mb-12 max-w-2xl mx-auto"
        >
          Claims support that makes the difference.
        </motion.p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="feature-card"
            >
              <div className="flex gap-1 mb-4">
                {[...Array(5)].map((_, j) => (
                  <Star key={j} className="w-4 h-4 fill-primary text-primary" />
                ))}
              </div>
              <p className="text-sm text-foreground mb-4 leading-relaxed">
                "{t.text}"
              </p>
              <div>
                <p className="text-sm font-medium text-foreground">{t.name}</p>
                <p className="text-xs text-muted-foreground">{t.role}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>

    {/* How to Get Started */}
    <section className="section-padding bg-section-alt">
      <div className="container-sernet">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="heading-lg text-foreground mb-3 text-center"
        >
          Get the right coverage in 4 steps
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="text-body text-center mb-12 max-w-2xl mx-auto"
        >
          Simple, guided, and hassle-free.
        </motion.p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: Download,
              step: "01",
              title: "Get Started",
              description:
                "Sign up on the Tushil web platform or express interest for a call back.",
            },
            {
              icon: UserCheck,
              step: "02",
              title: "Share Your Needs",
              description:
                "Tell us about your requirements, existing policies, and budget.",
            },
            {
              icon: FileText,
              step: "03",
              title: "Get Recommendations",
              description:
                "Receive policy options compared by our broker partner across 10+ insurers.",
            },
            {
              icon: Play,
              step: "04",
              title: "Buy & Relax",
              description:
                "Purchase seamlessly and enjoy dedicated claims support.",
            },
          ].map((card, i) => (
            <motion.div
              key={card.step}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="feature-card relative"
            >
              <span className="text-4xl font-bold text-primary/10 absolute top-4 right-4">
                {card.step}
              </span>
              <div className="w-11 h-11 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <card.icon className="w-5 h-5 text-primary" />
              </div>
              <h3 className="heading-md text-foreground mb-2">{card.title}</h3>
              <p className="text-small leading-relaxed">{card.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>

    {/* Claims support */}
    <section className="section-padding">
      <div className="container-sernet max-w-4xl">
        <h2 className="heading-lg text-foreground mb-3 text-center">
          If you need to make a claim
        </h2>
        <p className="text-body text-center mb-10 max-w-2xl mx-auto">
          We coordinate with Shrigoda Insurance Brokers; the insurer assesses
          and decides every claim.
        </p>
        <ol className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            [
              "Inform us and the insurer early",
              "Call us or raise a request on the Support Portal, and intimate the claim to the insurer as your policy requires.",
            ],
            [
              "Keep documents ready",
              "Policy number, ID, bills, reports and any forms the insurer asks for.",
            ],
            [
              "Broker follows up",
              "Shrigoda Insurance Brokers liaises with the insurer on queries and status.",
            ],
            [
              "Insurer decides",
              "The insurer assesses and settles the claim under your policy terms.",
            ],
          ].map(([t, d], i) => (
            <li key={t} className="feature-card">
              <p className="text-xs font-semibold text-primary mb-1">
                Step {i + 1}
              </p>
              <h3 className="heading-md text-foreground mb-1">{t}</h3>
              <p className="text-small leading-relaxed">{d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>

    {/* FAQs */}
    <section className="section-padding">
      <div className="container-sernet max-w-3xl">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="heading-lg text-foreground mb-3 text-center"
        >
          Frequently Asked Questions
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="text-body text-center mb-12"
        >
          Everything you need to know about Tushil
        </motion.p>
        <Accordion type="single" collapsible className="w-full">
          {[
            {
              q: "How does Tushil earn its revenue?",
              a: "SERNET may receive a referral fee from its IRDAI-registered broker partner. You pay no fee to SERNET; the premium is set by the insurer.",
            },
            {
              q: "What makes your claims support different?",
              a: "We help you coordinate with the broker partner on claim intimation, documents and follow-ups. Claims are assessed and settled by the insurer.",
            },
            {
              q: "How do I choose the right health insurance?",
              a: "We evaluate your needs based on age, family size, medical history, and budget, then our broker partner compares plans across 10+ insurers on coverage, claim settlement ratios, network hospitals, and exclusions.",
            },
            {
              q: "Can you help with corporate insurance?",
              a: "Yes, we offer group health, group term life, and key-man insurance solutions for businesses of all sizes.",
            },
            {
              q: "Is the portfolio review really free?",
              a: "Yes, completely free with no obligation. We'll review your existing policies, identify gaps, and suggest improvements at zero cost.",
            },
          ].map((faq, i) => (
            <AccordionItem key={i} value={`faq-${i}`}>
              <AccordionTrigger className="text-left">{faq.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {faq.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>

    {/* Final CTA */}
    <section className="py-16 md:py-20 bg-section-alt">
      <div className="container-sernet text-center">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="heading-lg text-foreground mb-4"
        >
          Get insured with confidence
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="text-body text-muted-foreground mb-8 max-w-xl mx-auto"
        >
          Join 1,000+ policyholders who access insurance through Tushil and our
          broker partner.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="flex flex-wrap justify-center gap-4"
        >
          <Link to="/open-account?tab=insure" className="btn-primary">
            Open Account <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
          <Link to="/schedule-call" className="btn-secondary">
            <CalendarCheck className="w-4 h-4 mr-2" /> Book Consultation
          </Link>
        </motion.div>
      </div>
    </section>

    {/* Disclaimer */}
    <section className="py-6 bg-muted/30">
      <div className="container-sernet">
        <p className="text-xs text-muted-foreground text-center max-w-4xl mx-auto leading-relaxed">
          <strong>Disclaimer:</strong> Insurance is the subject matter of
          solicitation. SERNET is not an insurer, insurance broker or corporate
          agent; it refers clients to Shrigoda Insurance Brokers, an
          IRDAI-registered insurance broker, under a referral agreement and may
          receive a referral fee from the broker. Policies are sold, issued and
          serviced by the broker and insurer; claims are decided by the insurer.
          IRDAI does not endorse or guarantee any product or marketing material.
          Read the policy document, terms, conditions and exclusions carefully
          before buying.
        </p>
      </div>
    </section>
  </Layout>
);

export default Tushil;

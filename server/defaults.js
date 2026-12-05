// Starting content for the editable website cards. Loaded once into MongoDB (see utils/ensureDefaults.js
// and seed.js). After that, everything is edited or deleted from the admin dashboard.
module.exports = {
  stats: [
    { value: 120, suffix: "+", label: "Projects delivered", order: 1 },
    { value: 60, suffix: "+", label: "Happy clients", order: 2 },
    { value: 5, suffix: "+", label: "Years of experience", order: 3 },
    { value: 24, suffix: "h", label: "Quote turnaround", order: 4 },
  ],
  packages: [
    { name: "Starter", price: "Landing page", description: "A sharp one-page site to get you online fast.", features: ["Custom responsive design", "Contact form", "Basic SEO setup", "1 round of revisions"], popular: false, buttonText: "Get a quote", order: 1 },
    { name: "Business", price: "Full website", description: "Everything a growing business needs to win customers.", features: ["Up to 10 pages", "CMS or admin panel", "SEO and speed tuning", "Analytics and lead forms", "30 days of support"], popular: true, buttonText: "Get a quote", order: 2 },
    { name: "Custom", price: "Web or mobile app", description: "Tailor-made products built around your idea.", features: ["Product design and prototype", "Web and mobile apps", "Integrations and payments", "Ongoing maintenance"], popular: false, buttonText: "Get a quote", order: 3 },
  ],
  faqs: [
    { question: "How much does a project cost?", answer: "Every project gets a fixed quote after a short call, so you know the price before we start.", order: 1 },
    { question: "How long does it take?", answer: "A landing page usually takes 1 to 2 weeks, a full website 3 to 6 weeks and an app 2 to 4 months.", order: 2 },
    { question: "Do I own the code and designs?", answer: "Yes. Once the project is paid for, the code, designs and accounts are yours.", order: 3 },
    { question: "Do you offer support after launch?", answer: "Yes. Every project includes a support window, and monthly maintenance plans are available.", order: 4 },
    { question: "How do we stay in touch?", answer: "One point of contact, a weekly update and a shared board you can check any time.", order: 5 },
  ],
  steps: [
    { title: "Brief", description: "A short call to agree goals, scope and budget.", order: 1 },
    { title: "Design", description: "Wireframes and visuals, reviewed with you each week.", order: 2 },
    { title: "Build", description: "Development in small milestones with live previews.", order: 3 },
    { title: "Launch and support", description: "Testing, go-live and help after release.", order: 4 },
  ],
  features: [
    { title: "One point of contact", description: "You talk to one person, not five freelancers.", icon: "MessageSquare", order: 1 },
    { title: "Design and code together", description: "Designers and developers work side by side from day one.", icon: "Layers", order: 2 },
    { title: "Fixed quotes", description: "You know the price before we start.", icon: "Receipt", order: 3 },
    { title: "Support after launch", description: "We stay around for fixes and improvements.", icon: "LifeBuoy", order: 4 },
  ],
  tools: ["React", "Node.js", "MongoDB", "Flutter", "Figma", "Tailwind CSS", "Shopify", "Firebase"].map((name, i) => ({ name, order: i + 1 })),
  aboutCards: [
    { section: "story", title: "What we do", description: "Websites, web apps, mobile apps, UI/UX design and brand identities.", order: 1 },
    { section: "story", title: "How we work", description: "Remote-first, with a weekly call and a shared board you can follow anytime.", order: 2 },
    { section: "values", title: "Clear communication", description: "Weekly updates and plain language, no jargon.", order: 1 },
    { section: "values", title: "Honest scoping", description: "We tell you what fits the budget and what does not.", order: 2 },
    { section: "values", title: "Quality you can hand over", description: "Clean code, organised design files and documentation.", order: 3 },
    { section: "values", title: "Ownership", description: "Your code, your designs, your accounts.", order: 4 },
  ],
  contactInfo: [
    { label: "Email", value: "hello@qubix.studio", link: "mailto:hello@qubix.studio", icon: "Mail", order: 1 },
    { label: "Response time", value: "We reply within 24 hours", link: "", icon: "Clock", order: 2 },
  ],
  socials: [
    { name: "WhatsApp", handle: "+1 234 567 890", url: "https://wa.me/1234567890", icon: "MessageCircle", color: "#25D366", order: 1 },
    { name: "Instagram", handle: "@qubix", url: "https://instagram.com/qubix", icon: "Instagram", color: "#E4405F", order: 2 },
    { name: "Facebook", handle: "Qubix", url: "https://facebook.com/qubix", icon: "Facebook", color: "#1877F2", order: 3 },
    { name: "LinkedIn", handle: "Qubix", url: "https://linkedin.com/company/qubix", icon: "Linkedin", color: "#0A66C2", order: 4 },
    { name: "X (Twitter)", handle: "@qubix", url: "https://x.com/qubix", icon: "Twitter", color: "#14171A", order: 5 },
    { name: "YouTube", handle: "Qubix", url: "https://youtube.com/@qubix", icon: "Youtube", color: "#FF0000", order: 6 },
    { name: "GitHub", handle: "qubix", url: "https://github.com/qubix", icon: "Github", color: "#24292F", order: 7 },
    { name: "Dribbble", handle: "qubix", url: "https://dribbble.com/qubix", icon: "Dribbble", color: "#EA4C89", order: 8 },
    { name: "Telegram", handle: "@qubix", url: "https://t.me/qubix", icon: "Send", color: "#26A5E4", order: 9 },
  ],
  formOptions: [
    ...["Under $500", "$500 - $2,000", "$2,000 - $5,000", "$5,000+", "Not sure yet"].map((label, i) => ({ type: "budget", label, order: i + 1 })),
    ...["As soon as possible", "Within 1 month", "2 to 3 months", "Flexible"].map((label, i) => ({ type: "timeline", label, order: i + 1 })),
  ],
  footerLinks: [
    ...[["About", "/about"], ["Portfolio", "/portfolio"], ["Team", "/team"], ["Blog", "/insights"], ["Contact", "/contact"]].map(([label, url], i) => ({ group: "quick", label, url, order: i + 1 })),
    ...["Web Development", "Mobile Apps", "UI/UX Design", "Brand Identity"].map((label, i) => ({ group: "services", label, url: "/services", order: i + 1 })),
  ],
  nextSteps: [
    { text: "We read your request and may ask a few questions.", order: 1 },
    { text: "We send a fixed quote and timeline.", order: 2 },
    { text: "We start once you approve and pay the deposit.", order: 3 },
  ],
};

// Konten halaman login per aplikasi (diterjemahkan dari mockup). `id` sama dengan id di
// app switcher; paletnya ada di features/authentication/login/components/login-page.css.
export const loginApps = [
  {
    id: "lens",
    name: "Lahans Lens",
    logo: "/assets/logo-lahans-lens.webp",
    scene: "/assets/login/lens/scene.webp",
    headline: "Analytics\n& Insight",
    lead: "See the whole business and make decisions based on data.",
    features: [
      { label: "Overview", image: "/assets/login/lens/chart.webp" },
      { label: "Performance", image: "/assets/login/lens/trend.webp" },
      { label: "Insight", image: "/assets/login/lens/bulb.webp" },
    ],
  },
  {
    id: "impact",
    name: "Lahans Impact",
    logo: "/assets/logo-lahans-impact.webp",
    scene: "/assets/login/impact/scene.webp",
    headline: "Sales Force Automation",
    lead: "Manage call plans, visits, sales orders, invoices, returns, and salesman deposits.",
    features: [
      { label: "SFA & Product", image: "/assets/login/impact/box.webp" },
      { label: "Credit & A&P", image: "/assets/login/impact/credit.webp" },
      { label: "Incentive & Report", image: "/assets/login/impact/report.webp" },
    ],
  },
  {
    id: "builder",
    name: "Lahans Builder",
    logo: "/assets/logo-lahans-builder.webp",
    scene: "/assets/login/builder/scene.webp",
    headline: "One door for work, learning, and career.",
    lead: "Access HRIS, training materials, and company information from one place.",
    features: [
      { label: "Profile & Administration", image: "/assets/login/builder/user.webp" },
      { label: "Learning & Training", image: "/assets/login/builder/book.webp" },
      { label: "KPI & Career Progress", image: "/assets/login/builder/target.webp" },
    ],
  },
  {
    id: "connect",
    name: "Lahans Connect",
    logo: "/assets/logo-lahans-connect.webp",
    scene: "/assets/login/connect/scene.webp",
    headline: "Payroll, Attendance, and Requests",
    lead: "Manage payroll, attendance, and employee approvals in one place.",
    features: [
      { label: "Auto Calculation", image: "/assets/login/connect/calculator.webp" },
      { label: "Dashboard", image: "/assets/login/connect/grid.webp" },
      { label: "Approval", image: "/assets/login/connect/flow.webp" },
    ],
  },
  {
    id: "gate",
    name: "Lahans Gate",
    logo: "/assets/logo-lahans-gate.webp",
    scene: "/assets/login/gate/scene.webp",
    headline: "One door to Lahans",
    lead: "Sign in with your Lahans account to access the apps you use.",
    features: [
      { label: "App Portal", image: "/assets/login/gate/gate-portal.webp" },
      { label: "Lahans Account", image: "/assets/login/gate/gate-account.webp" },
      { label: "Access Control", image: "/assets/login/gate/gate-lock.webp" },
    ],
  },
] satisfies {
  id: string;
  name: string;
  logo: string;
  scene: string;
  headline: string;
  lead: string;
  features: { label: string; image: string }[];
}[];

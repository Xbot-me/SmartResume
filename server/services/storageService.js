/**
 * Persistent Data Storage Service (In-Memory with JSON Storage)
 */

let resumeVersions = [
  {
    id: 'res-mustafizur-rahman',
    title: 'MUSTAFIZUR RAHMAN - Full-Stack Developer',
    candidateName: 'MUSTAFIZUR RAHMAN',
    candidateSubTitle: 'Full-Stack Developer — Web & Mobile App Development (Flutter, Next.js, WooCommerce)',
    targetRole: 'Full-Stack Web & Mobile Engineer',
    contact: {
      email: 'mustafizur.dev101@gmail.com',
      phone: '+8801886769509',
      github: 'github.com/Xbot-me',
      linkedin: 'linkedin.com/in/mustafizur-rahman',
      website: 'mustafizur.dev'
    },
    skills: [
      'PHP', 'JavaScript', 'TypeScript', 'Go', 'Python', 'Dart', 'Bash', 'SQL', 'HTML5/CSS3',
      'Flutter', 'Riverpod', 'Expo', 'React Native', 'Next.js', 'React', 'Vite', 'Tailwind',
      'Node.js', 'WordPress', 'WooCommerce', 'REST API', 'WebSocket', 'LiveKit', 'WebRTC',
      'MySQL', 'SQLite', 'Docker', 'Docker Compose', 'Nginx', 'Apache', 'Linux', 'GitHub Actions', 'CI/CD',
      'Stripe', 'Authorize.Net', 'Git', 'GitHub', 'VS Code', 'SSH', 'Postman'
    ],
    summary: 'Full-stack developer based in Dhaka with 6+ years building and shipping production web and mobile applications end to end. Sole webmaster for a large-scale WooCommerce platform (236,000+ orders), and currently building cross-platform mobile apps in Flutter alongside Next.js and Go web/backend systems.',
    experience: [
      'Sole developer and infrastructure owner for a high-traffic K-pop merchandise e-commerce platform processing 236,000+ orders — covering web app features, backend performance, and security.',
      'Built K-LUXE, a companion Flutter mobile app for the store with Riverpod state management, a custom Next.js BFF, and a full cart-to-checkout payment flow.',
      'Diagnosed and resolved major production incidents (502/500 errors, PHP-FPM/Apache saturation, 5,660+ slow queries/hour) through query audits, code refactoring, and architecture changes.',
      'Investigated and mitigated multiple security incidents including DDoS attacks (~100k requests/hour) and unauthenticated API scraping with custom rate-limiting plugins.',
      'Built and maintained custom WooCommerce plugins (loyalty/rewards system, live visitor tracker, search fixes) optimized for shared-hosting resource constraints.',
      'Led database optimization across a 7-8GB production database, safely resolving migration artifacts and legacy bloat.',
      'Delivered 200+ freelance client projects spanning WordPress/WooCommerce development, custom PHP solutions, bug fixes, and performance optimization on Fiverr.'
    ],
    projects: [
      'K-LUXE (Flutter) — K-pop merchandise mobile app with Riverpod state management, Next.js BFF, and checkout integration.',
      'PashuCare (Next.js) — Bilingual vet-finder and appointment-booking platform with SQLite backend and Leaflet maps.',
      'Video Visitation System (Go + React/Vite) — Correctional facility platform with Go backend, LiveKit SFU, and WebSocket chat.',
      'PulseDeploy — Open-source modular Bash toolkit for VPS/EC2 server setup with ShellCheck CI.',
      'PerfKit — Web performance analysis tool combining Lighthouse audits with AI insights (React/Vite + Node.js + Groq/Llama).'
    ],
    education: 'BSc in Computer Science & Engineering — Daffodil International University (Graduated 2020)',
    certifications: 'Advanced Web Application Development — CoderTrust',
    originalFormat: {
      layoutType: 'Original Standard ATS Format',
      sectionHeaders: ['PROFESSIONAL SUMMARY', 'CORE FOCUS', 'TECHNICAL SKILLS', 'PROFESSIONAL EXPERIENCE', 'NOTABLE PROJECTS', 'EDUCATION', 'CERTIFICATIONS']
    },
    updatedAt: new Date().toISOString()
  }
];

let targetApplications = [
  {
    id: 'app-1',
    company: 'Stripe',
    jobTitle: 'Senior Infrastructure Engineer',
    status: 'Interview',
    matchScore: 92,
    resumeVersionId: 'res-mustafizur-rahman',
    jobUrl: 'https://stripe.com/jobs/infra-engineer',
    notes: 'Recruiter screen passed. Technical system design scheduled for Tuesday.',
    appliedDate: '2026-07-24',
    missingKeywords: ['Kubernetes', 'RabbitMQ']
  }
];

export function getResumes() {
  return resumeVersions;
}

export function saveResume(resume) {
  const existingIdx = resumeVersions.findIndex(r => r.id === resume.id);
  if (existingIdx >= 0) {
    resumeVersions[existingIdx] = { ...resume, updatedAt: new Date().toISOString() };
  } else {
    resume.id = resume.id || `res-${Date.now()}`;
    resume.updatedAt = new Date().toISOString();
    resumeVersions.unshift(resume);
  }
  return resume;
}

export function deleteResume(id) {
  resumeVersions = resumeVersions.filter(r => r.id !== id);
}

export function getApplications() {
  return targetApplications;
}

export function saveApplication(app) {
  const existingIdx = targetApplications.findIndex(a => a.id === app.id);
  if (existingIdx >= 0) {
    targetApplications[existingIdx] = { ...targetApplications[existingIdx], ...app };
  } else {
    app.id = app.id || `app-${Date.now()}`;
    app.appliedDate = app.appliedDate || new Date().toISOString().split('T')[0];
    targetApplications.unshift(app);
  }
  return app;
}

export function deleteApplication(id) {
  targetApplications = targetApplications.filter(a => a.id !== id);
}

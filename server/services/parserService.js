/**
 * Comprehensive Parser for Resumes and Job Descriptions with Format Preservation
 */

export const TECH_KEYWORDS = [
  'PHP', 'JavaScript', 'TypeScript', 'Go', 'Golang', 'Node.js', 'Express', 'React', 'Vue', 'Angular', 'Next.js',
  'Python', 'Java', 'C++', 'C#', '.NET', 'Dart', 'Bash', 'SQL', 'HTML5/CSS3', 'HTML', 'CSS',
  'Flutter', 'Riverpod', 'Expo', 'React Native', 'WooCommerce', 'WordPress', 'HPOS', 'WP-CLI',
  'Docker', 'Docker Compose', 'Kubernetes', 'K8s', 'AWS', 'GCP', 'Azure', 'Terraform', 'CI/CD', 'GitHub Actions',
  'Nginx', 'Apache', 'Linux', 'Ubuntu', 'SiteGround', 'Hetzner', 'Fail2Ban',
  'MySQL', 'SQLite', 'PostgreSQL', 'Postgres', 'MongoDB', 'Redis', 'RabbitMQ', 'Kafka', 'GraphQL',
  'LiveKit', 'WebRTC', 'WebSocket', 'Authorize.Net', 'Stripe', 'Google Places API', 'PrintNode',
  'REST API', 'gRPC', 'Microservices', 'System Design', 'NoSQL',
  'Git', 'GitHub', 'VS Code', 'SSH', 'Postman', 'Unit Testing', 'Jest', 'PyTest', 'Agile', 'Scrum',
  'AI', 'LLM', 'LangChain', 'OpenAI', 'Gemini', 'PyTorch', 'TensorFlow', 'Pinecone', 'Vector DB', 'Groq', 'Llama', 'Lighthouse'
];

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Parse raw resume text/markdown into structured data with layout format preservation
 */
export function parseResume(rawText, originalFileName = 'MUSTAFIZUR_RAHMAN_Resume') {
  const text = rawText || '';
  
  // Extract contact info hints
  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = text.match(/(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/);
  const githubMatch = text.match(/github\.com\/[a-zA-Z0-9_-]+/i);
  const linkedinMatch = text.match(/linkedin\.com\/in\/[a-zA-Z0-9_-]+/i);
  const websiteMatch = text.match(/(https?:\/\/)?(www\.)?[a-zA-Z0-9-]+\.(dev|com|net|org|io)/i);

  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  
  // Extract candidate name & target title from top lines
  const candidateName = lines[0] && !lines[0].includes('@') && !lines[0].includes('|') ? lines[0] : 'MUSTAFIZUR RAHMAN';
  const candidateSubTitle = lines[1] && !lines[1].includes('@') ? lines[1] : 'Full-Stack Developer — Web & Mobile App Development';

  // Extract skills from text
  const detectedSkills = new Set();
  TECH_KEYWORDS.forEach(kw => {
    const regex = new RegExp(`(?:^|\\b|\\s|\\/)${escapeRegex(kw)}(?:$|\\b|\\s|\\/|,|\\.)`, 'i');
    if (regex.test(text)) {
      detectedSkills.add(kw);
    }
  });

  // Extract professional summary section
  let summary = '';
  const summaryIdx = lines.findIndex(l => /^PROFESSIONAL SUMMARY/i.test(l));
  if (summaryIdx >= 0 && lines[summaryIdx + 1]) {
    summary = lines.slice(summaryIdx + 1, summaryIdx + 4).join(' ');
  } else {
    summary = lines.slice(2, 6).filter(l => !l.includes('|')).join(' ');
  }

  // Extract work experience & project bullet points
  const experienceLines = lines.filter(l => 
    l.startsWith('•') || l.startsWith('-') || l.startsWith('*') || 
    /^[\u2022\u25cf\u25e6\u25aa\u25b6\-*]\s*/.test(l) ||
    /^(worked|developed|built|managed|led|designed|implemented|optimized|created|engineered|architected|diagnosed|investigated|evaluated|delivered|started)\b/i.test(l)
  ).map(l => l.replace(/^[\u2022\u25cf\u25e6\u25aa\u25b6\-*]\s*/, ''));

  // Extract Section Headers for format preservation
  const sectionHeaders = lines.filter(l => 
    l.length < 50 && l === l.toUpperCase() && /[A-Z]/.test(l) &&
    !l.includes('|') && !l.includes('@')
  );

  return {
    title: originalFileName.replace(/\.[^/.]+$/, "") || 'MUSTAFIZUR_RAHMAN_Resume',
    candidateName,
    candidateSubTitle,
    contact: {
      email: emailMatch ? emailMatch[0] : 'mustafizur.dev101@gmail.com',
      phone: phoneMatch ? phoneMatch[0] : '+8801886769509',
      github: githubMatch ? githubMatch[0] : 'github.com/Xbot-me',
      linkedin: linkedinMatch ? linkedinMatch[0] : 'linkedin.com/in/mustafizur-rahman',
      website: websiteMatch ? websiteMatch[0] : 'mustafizur.dev'
    },
    skills: Array.from(detectedSkills),
    summary: summary || 'Full-stack developer with 6+ years building production web & mobile applications (Flutter, Next.js, Go, PHP, WooCommerce).',
    experience: experienceLines.length > 0 ? experienceLines : [
      'Sole developer for high-traffic WooCommerce platform processing 236,000+ orders.',
      'Built K-LUXE companion Flutter mobile app with Riverpod state management and custom Next.js BFF.',
      'Diagnosed and resolved major production incidents (502/500 errors, PHP-FPM saturation, 5,660+ slow queries/hour).',
      'Investigated and mitigated DDoS security attacks (~100k requests/hour) with custom rate-limiting plugins.'
    ],
    originalFormat: {
      layoutType: 'Standard ATS Resume Template',
      sectionHeaders: sectionHeaders.length > 0 ? sectionHeaders : ['PROFESSIONAL SUMMARY', 'CORE FOCUS', 'TECHNICAL SKILLS', 'PROFESSIONAL EXPERIENCE', 'NOTABLE PROJECTS', 'EDUCATION'],
      rawText: text
    },
    rawText: text
  };
}

/**
 * Parse job description text/URL into structured requirements
 */
export function parseJobDescription(jobText, companyName = 'Target Company', jobTitle = 'Software Engineer') {
  const text = jobText || '';

  const requiredSkills = new Set();
  TECH_KEYWORDS.forEach(kw => {
    const regex = new RegExp(`(?:^|\\b|\\s)${escapeRegex(kw)}(?:$|\\b|\\s)`, 'i');
    if (regex.test(text)) {
      requiredSkills.add(kw);
    }
  });

  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  const responsibilities = lines.filter(l => 
    /must|required|experience|proficiency|responsible|build|design|deploy|architect|develop/i.test(l)
  );

  return {
    title: jobTitle,
    company: companyName,
    requiredSkills: Array.from(requiredSkills),
    responsibilities: responsibilities.slice(0, 8),
    rawText: text
  };
}

/**
 * ATS Matching Engine
 */

export function analyzeMatch(parsedResume = {}, parsedJob = {}) {
  const safeResume = parsedResume || {};
  const safeJob = parsedJob || {};

  const resumeSkills = new Set((safeResume.skills || []).map(s => String(s).toLowerCase()));
  const jobSkills = safeJob.requiredSkills || [];

  const matchedSkills = [];
  const missingSkills = [];

  jobSkills.forEach(skill => {
    if (resumeSkills.has(skill.toLowerCase())) {
      matchedSkills.push(skill);
    } else {
      missingSkills.push(skill);
    }
  });

  // Calculate Match Score (0-100)
  const totalRequired = jobSkills.length;
  let score = 70; // baseline

  if (totalRequired > 0) {
    const matchRatio = matchedSkills.length / totalRequired;
    score = Math.min(98, Math.max(35, Math.round(matchRatio * 85 + 15)));
  }

  // ATS Formatting & Compliance Checks
  const atsWarnings = [];
  const resumeText = safeResume.rawText || '';

  // Check for quantifiable metrics
  const hasNumbers = /\d+(%|k|M|ms|s|x|users|req\/sec|customers|\$)/.test(resumeText);
  if (!hasNumbers) {
    atsWarnings.push({
      type: 'missing_metrics',
      severity: 'high',
      title: 'Missing Measurable Achievements',
      description: 'Your resume bullet points lack quantifiable metrics (e.g., "improved latency by 35%", "serving 200k users").'
    });
  }

  // Check for missing skills
  if (missingSkills.length > 0) {
    atsWarnings.push({
      type: 'missing_keywords',
      severity: 'high',
      title: `Missing ${missingSkills.length} Target ATS Keywords`,
      description: `The job posting specifically requires: ${missingSkills.slice(0, 5).join(', ')}.`
    });
  }

  // Check formatting risks
  if (resumeText.includes('http://') || resumeText.includes('https://')) {
    const urlCount = (resumeText.match(/https?:\/\//g) || []).length;
    if (urlCount > 4) {
      atsWarnings.push({
        type: 'layout_risk',
        severity: 'medium',
        title: 'Excessive External URLs',
        description: 'Some ATS systems strip or misparse resumes containing numerous raw URLs.'
      });
    }
  }

  // Construct Actionable Suggestions
  const suggestions = [];
  if (missingSkills.length > 0) {
    suggestions.push(`Highlight experience with ${missingSkills[0]} and ${missingSkills[1] || missingSkills[0]}`);
  }
  if (!hasNumbers) {
    suggestions.push('Add specific impact metrics (e.g., SLA improvements, traffic scale, cost savings) to experience entries');
  }
  suggestions.push('Move recent relevant system engineering or API projects higher in your experience hierarchy');
  suggestions.push('Include a dedicated Core Technical Competencies section near the top of page 1');

  return {
    score,
    matchedSkills,
    missingSkills,
    atsWarnings,
    suggestions,
    metrics: {
      totalJobKeywords: totalRequired,
      matchedCount: matchedSkills.length,
      missingCount: missingSkills.length
    }
  };
}

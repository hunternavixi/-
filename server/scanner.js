/**
 * server/scanner.js
 * Contains the Naive Bayes NLP Classifier and Regex pattern matching engine.
 * Used to analyze text for PII and corporate sensitivity levels.
 */
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const natural = require('natural');

const classifier = new natural.BayesClassifier();

classifier.addDocument('Hey team, lets meet at 5 PM for the design review.', 'Public');
classifier.addDocument('The new marketing website looks great.', 'Public');
classifier.addDocument('I will be out of office tomorrow.', 'Public');
classifier.addDocument('Please review the attached public press release.', 'Public');

classifier.addDocument('Here is the employee salary spreadsheet.', 'Confidential');
classifier.addDocument('My TCKN is 12345678901 and my phone number is attached.', 'Confidential');
classifier.addDocument('The Q3 internal financial projections are ready.', 'Confidential');

classifier.addDocument('Can you pay for this? The corporate credit card is 4111222233334444', 'Restricted');
classifier.addDocument('The master database password is admin123', 'Restricted');
classifier.addDocument('Here is the API token key for production access.', 'Restricted');
classifier.addDocument('Please process this payment using card number', 'Restricted');

classifier.train();
console.log('[Scanner] NLP Naive Bayes Classifier trained successfully.');

const POLICIES = [
  {
    id: 'DLP-001',
    name: 'Turkish ID Number (TCKN)',
    regex: /\b[1-9]\d{10}\b/g,
    description: '11-digit Turkish Identity Number',
    severity: 'High'
  },
  {
    id: 'DLP-002',
    name: 'Credit Card (PAN)',
    regex: /\b(?:\d[ -]*?){13,16}\b/g,
    description: 'Credit Card Primary Account Number',
    severity: 'Critical'
  },
  {
    id: 'DLP-003',
    name: 'IBAN (Turkey)',
    regex: /\bTR\d{2}[A-Z0-9]{22}\b/gi,
    description: 'Turkish International Bank Account Number',
    severity: 'Medium'
  },
  {
    id: 'DLP-004',
    name: 'Exposed Credentials / Keys',
    regex: /(password|passwd|pwd|api_key|secret|token)\s*[:=]\s*['"]?([a-zA-Z0-9!@#$%^&*()-_=+]+)/gi,
    description: 'Hardcoded passwords or API tokens',
    severity: 'Critical'
  }
];

async function scanDocument(buffer, mimetype, engine = 'Regex') {
  let text = '';
  
  if (mimetype === 'application/pdf') {
    try {
      const pdfData = await pdfParse(buffer);
      text = pdfData.text;
    } catch (e) {
      console.error('PDF Parse Error:', e);
      throw new Error('Failed to extract text from PDF');
    }
  } else if (mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    try {
      const docxData = await mammoth.extractRawText({ buffer });
      text = docxData.value;
    } catch (e) {
      console.error('DOCX Parse Error:', e);
      throw new Error('Failed to extract text from DOCX');
    }
  } else if (mimetype === 'text/plain') {
    text = buffer.toString('utf-8');
  } else {
    throw new Error('Unsupported file type. Only PDF, DOCX, and TXT are allowed.');
  }

  if (engine === 'NLP') {
    return scanTextML(text);
  }
  return scanText(text);
}

function scanText(text) {
  const violations = [];
  POLICIES.forEach(policy => {
    policy.regex.lastIndex = 0;
    let match;
    let count = 0;
    while ((match = policy.regex.exec(text)) !== null) {
      count++;
    }
    if (count > 0) {
      violations.push({
        policyId: policy.id,
        policyName: policy.name,
        severity: policy.severity,
        matchCount: count
      });
    }
  });

  let classification = 'Public';
  let hasCritical = violations.some(v => v.severity === 'Critical');
  let hasHigh = violations.some(v => v.severity === 'High');
  
  if (hasCritical) {
    classification = 'Restricted';
  } else if (hasHigh) {
    classification = 'Confidential';
  } else if (violations.length > 0) {
    classification = 'Internal';
  }

  let riskScore = 0;
  let riskReason = '';
  
  if (hasCritical) {
    const criticalCount = violations.filter(v=>v.severity==='Critical').reduce((sum, v) => sum + v.matchCount, 0);
    riskScore = Math.min(10, 7 + criticalCount);
    riskReason = `Critical DLP Violations: Found ${criticalCount} instances of exposed credentials or credit cards.`;
  } else if (hasHigh) {
    const highCount = violations.filter(v=>v.severity==='High').reduce((sum, v) => sum + v.matchCount, 0);
    riskScore = Math.min(8, 5 + highCount);
    riskReason = `High DLP Violations: Found ${highCount} instances of sensitive PII (TCKN).`;
  } else if (violations.length > 0) {
    riskScore = 4;
    riskReason = 'Medium DLP Violations detected.';
  }

  return {
    classification,
    violations,
    riskScore,
    riskReason,
    wordCount: (text || '').split(/\s+/).length,
    extractedText: text
  };
}

function scanTextML(text) {
  const classifications = classifier.getClassifications(text);
  
  const topMatch = classifications[0];
  const classification = topMatch.label;
  const confidencePercent = Math.round(topMatch.value * 100);

  let riskScore = 0;
  let riskReason = '';
  
  if (classification === 'Restricted') {
    riskScore = 8;
    riskReason = `NLP Engine detected Restricted semantics with ${confidencePercent}% confidence (e.g., payment info or passwords).`;
  } else if (classification === 'Confidential') {
    riskScore = 5;
    riskReason = `NLP Engine detected Confidential semantics with ${confidencePercent}% confidence (e.g., internal IDs or financials).`;
  } else {
    riskScore = 1;
    riskReason = `NLP Engine identified this as safe Public chatter with ${confidencePercent}% confidence.`;
  }

  return {
    classification,
    violations: [],
    riskScore,
    riskReason,
    wordCount: (text || '').split(/\s+/).length,
    mlConfidence: confidencePercent,
    extractedText: text
  };
}

module.exports = { scanDocument, scanText, scanTextML };

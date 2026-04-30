const db = require('../models');

class CaseSummaryService {
  /**
   * Generate a structured legal case summary from chat history
   * STRICT GUIDELINES:
   * - Do NOT hallucinate missing details
   * - Use "Not Provided" for unclear/missing information
   * - Keep language formal and lawyer-friendly
   * - Output plain text (no markdown symbols)
   * @param {Array} messages - Array of chat messages
   * @param {Object} userData - User data
   * @returns {Object} - Generated case summary with formatted text
   */
  static async generateCaseSummary(messages, userData) {
    try {
      // Extract user messages (exclude AI responses to focus on client facts)
      const userMessages = messages
        .filter(msg => msg.sender === 'user')
        .map(msg => msg.messageText)
        .join('\n');

      // Analyze and extract information
      const summary = this.analyzeMessages(userMessages, userData);

      // Generate formatted text output for lawyers
      const formattedSummary = this.generateFormattedSummary(summary);

      return {
        ...summary,
        formattedSummary: formattedSummary,
      };
    } catch (error) {
      throw new Error(`Failed to generate case summary: ${error.message}`);
    }
  }

  /**
   * Generate strictly formatted case summary for lawyer visibility
   */
  static generateFormattedSummary(summary) {
    let output = '--- CASE SUMMARY ---\n\n';

    // Client Details
    output += 'Client Details:\n';
    output += `Name: ${summary.clientDetails.name}\n`;
    output += `Contact Info: ${summary.clientDetails.email || 'Not Provided'}\n`;
    output += `Location: ${summary.clientDetails.location || 'Not Provided'}\n\n`;

    // Case Type
    output += 'Case Type:\n';
    output += `${summary.caseType}\n\n`;

    // Facts of the Case
    output += 'Facts of the Case:\n';
    if (Array.isArray(summary.factsOfCase) && summary.factsOfCase.length > 0) {
      summary.factsOfCase.forEach(fact => {
        if (fact.trim()) {
          output += `- ${fact}\n`;
        }
      });
    } else if (summary.factsOfCase && summary.factsOfCase !== 'Not Provided') {
      output += `${summary.factsOfCase}\n`;
    } else {
      output += 'Not Provided\n';
    }
    output += '\n';

    // Legal Issues Identified
    output += 'Legal Issues Identified:\n';
    if (Array.isArray(summary.legalIssues) && summary.legalIssues.length > 0) {
      const validIssues = summary.legalIssues.filter(issue =>
        issue && issue !== 'Not Provided' && issue.trim()
      );
      if (validIssues.length > 0) {
        validIssues.forEach(issue => {
          output += `- ${issue}\n`;
        });
      } else {
        output += 'Not Provided\n';
      }
    } else {
      output += 'Not Provided\n';
    }
    output += '\n';

    // Actions Already Taken
    output += 'Actions Already Taken:\n';
    if (summary.actionsTaken && summary.actionsTaken !== 'Not Provided' && summary.actionsTaken.trim()) {
      output += `${summary.actionsTaken}\n\n`;
    } else {
      output += 'Not Provided\n\n';
    }

    // Relief Sought
    output += 'Relief Sought:\n';
    if (summary.reliefSought && summary.reliefSought !== 'Not Provided' && summary.reliefSought.trim()) {
      output += `${summary.reliefSought}\n\n`;
    } else {
      output += 'Not Provided\n\n';
    }

    // Urgency Level
    output += 'Urgency Level:\n';
    output += `${this.formatUrgency(summary.urgencyLevel)}\n\n`;

    // Suggested Next Steps
    output += 'Suggested Next Steps:\n';
    if (Array.isArray(summary.suggestedNextSteps) && summary.suggestedNextSteps.length > 0) {
      const validSteps = summary.suggestedNextSteps.filter(step =>
        step && step.trim() && step !== 'Not Provided'
      );
      if (validSteps.length > 0) {
        validSteps.forEach(step => {
          output += `- ${step}\n`;
        });
      } else {
        output += 'Not Provided\n';
      }
    } else {
      output += 'Not Provided\n';
    }

    output += '\n--- END ---';
    return output;
  }

  /**
   * Analyze messages to extract legal information WITHOUT hallucination
   */
  static analyzeMessages(userContent, userData) {
    const contentLower = userContent.toLowerCase();

    // Case type keywords (only assign if explicitly mentioned)
    const caseTypeMap = {
      'Divorce': ['divorce', 'custody', 'child support', 'alimony', 'spouse', 'marriage', 'separation'],
      'Criminal Law': ['criminal', 'arrest', 'charge', 'prosecution', 'guilty', 'sentence', 'crime', 'accused'],
      'Employment Law': ['employment', 'terminated', 'fired', 'discrimination', 'workplace', 'boss', 'manager', 'salary', 'wage'],
      'Contract Law': ['contract', 'agreement', 'breach', 'terms', 'clause', 'signed', 'binding'],
      'Property Law': ['property', 'lease', 'tenant', 'landlord', 'ownership', 'eviction', 'deed', 'real estate'],
      'Civil Law': ['lawsuit', 'damages', 'liability', 'negligence', 'tort', 'dispute'],
    };

    let caseType = 'General Legal Issue';
    for (const [type, keywords] of Object.entries(caseTypeMap)) {
      if (keywords.some(kw => contentLower.includes(kw))) {
        caseType = type;
        break;
      }
    }

    // Determine urgency based on explicit mentions only
    let urgencyLevel = 'Low';
    if (contentLower.includes('urgent') || contentLower.includes('emergency') ||
      contentLower.includes('immediately') || contentLower.includes('critical')) {
      urgencyLevel = 'High';
    } else if (contentLower.includes('soon') || contentLower.includes('quickly') ||
      contentLower.includes('asap')) {
      urgencyLevel = 'Medium';
    }

    return {
      clientDetails: {
        name: userData.name || 'Not Provided',
        email: userData.email || 'Not Provided',
        phone: userData.phone || 'Not Provided',
        location: userData.address || 'Not Provided',
      },
      caseType: caseType,
      factsOfCase: this.extractFactsChronologically(userContent),
      legalIssues: this.extractLegalIssues(userContent),
      actionsTaken: this.extractActions(userContent),
      reliefSought: this.extractRelief(userContent),
      urgencyLevel: urgencyLevel,
      suggestedNextSteps: this.suggestNextSteps(caseType, urgencyLevel),
    };
  }

  /**
   * Extract facts chronologically - only include what was explicitly stated
   */
  static extractFactsChronologically(content) {
    const sentences = content.split(/[.!?]+/).map(s => s.trim()).filter(s => s.length > 0);
    const facts = [];

    // Look for chronological indicators and explicit statements
    const relevantSentences = sentences.filter(sentence => {
      const lower = sentence.toLowerCase();
      return (lower.includes('happened') || lower.includes('occurred') ||
        lower.includes('was') || lower.includes('when') ||
        lower.includes('date') || lower.includes('then') ||
        lower.includes('after') || lower.includes('before') ||
        lower.includes('since')) && sentence.length > 10;
    });

    if (relevantSentences.length > 0) {
      return relevantSentences.slice(0, 5);
    }

    // If no explicit chronological facts, note this
    return ['Not Provided'];
  }

  /**
   * Extract legal issues - only list issues actually mentioned, not assumed
   */
  static extractLegalIssues(content) {
    const contentLower = content.toLowerCase();
    const issues = [];

    const issueKeywords = {
      'Breach of Contract': ['breach', 'breached', 'violated', 'non-compliance'],
      'Wrongful Termination': ['terminated without cause', 'wrongful termination', 'unfair firing'],
      'Discrimination': ['discrimination', 'discriminated', 'bias', 'prejudice'],
      'Harassment': ['harassment', 'harassed', 'hostile', 'abuse'],
      'Custody Dispute': ['custody', 'child custody', 'parental rights'],
      'Property Dispute': ['property dispute', 'property rights', 'ownership'],
      'Debt Collection': ['debt', 'owe', 'payment', 'unpaid'],
      'Personal Injury': ['injury', 'accident', 'hurt', 'damaged', 'harm'],
    };

    for (const [issue, keywords] of Object.entries(issueKeywords)) {
      if (keywords.some(kw => contentLower.includes(kw))) {
        issues.push(issue);
      }
    }

    return issues.length > 0 ? issues : ['Not Provided'];
  }

  /**
   * Extract actions already taken - only explicit mentions
   */
  static extractActions(content) {
    const contentLower = content.toLowerCase();
    const actions = [];

    const actionIndicators = [
      { keyword: 'filed', action: 'Legal proceeding filed' },
      { keyword: 'reported', action: 'Incident reported' },
      { keyword: 'documented', action: 'Evidence documented' },
      { keyword: 'contacted', action: 'Contacted relevant parties' },
      { keyword: 'sent letter', action: 'Demand letter or notice sent' },
      { keyword: 'mediation', action: 'Attempted mediation' },
      { keyword: 'negotiated', action: 'Negotiations conducted' },
    ];

    for (const indicator of actionIndicators) {
      if (contentLower.includes(indicator.keyword)) {
        actions.push(indicator.action);
      }
    }

    if (actions.length > 0) {
      return actions.join('; ');
    }
    return 'Not Provided';
  }

  /**
   * Extract relief sought - only explicit requests
   */
  static extractRelief(content) {
    const contentLower = content.toLowerCase();

    if (contentLower.includes('damages') || contentLower.includes('compensation') ||
      contentLower.includes('money') || contentLower.includes('payment')) {
      return 'Monetary damages and/or compensation';
    } else if (contentLower.includes('custody') || contentLower.includes('visitation')) {
      return 'Custody or visitation rights modification';
    } else if (contentLower.includes('injunction') || contentLower.includes('stop')) {
      return 'Injunctive relief and restraining order';
    } else if (contentLower.includes('return') || contentLower.includes('restitution')) {
      return 'Restitution and return of property';
    }

    return 'Not Provided';
  }

  /**
   * Suggest next steps based on case type and urgency
   */
  static suggestNextSteps(caseType, urgencyLevel) {
    const steps = [
      'Gather and organize all relevant documents and evidence',
      'Prepare detailed timeline of events',
      'Consult with assigned legal counsel',
    ];

    if (urgencyLevel === 'High') {
      steps.unshift('Review timeline for filing deadlines');
    }

    return steps;
  }

  /**
   * Format urgency for display
   */
  static formatUrgency(level) {
    const map = {
      'Low': 'Low',
      'Medium': 'Medium',
      'High': 'High',
      'critical': 'High',
    };
    return map[level] || 'Medium';
  }
}

module.exports = CaseSummaryService;

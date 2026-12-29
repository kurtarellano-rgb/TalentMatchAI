
# TalentMatchAI - AI Module

## Overview

The AI module extracts job-related requirements
from HR documents and identifies relevant resume
evidence for human review.

## Technology Stack

- Java 21
- Spring Boot
- Google Gemini Java SDK
- Jackson
- JUnit
- Mockito

## Main Components

| Class | Responsibility |
|---|---|
| GeminiConfig | Configures the AI client |
| GeminiService | Handles external AI communication |
| PromptBuilder | Constructs analysis prompts |
| AiResponseParser | Converts JSON into Java DTOs |
| RequirementAnalyzer | Extracts job requirements |
| ResumeAnalyzer | Extracts resume evidence |

## Integration Methods

### Requirement Analysis

Class: RequirementAnalyzer

Method:
analyzeRequirements(RequirementAnalysisRequest request)

Input:
Extracted HR requirement document text.

Output:
RequirementAnalysisResponse

Extracted requirements must be reviewed and
approved by HR before resume analysis.

### Resume Evidence Analysis

Class: ResumeAnalyzer

Method:
analyzeResume(ResumeAnalysisRequest request)

Input:
Extracted resume text and HR-approved requirements.

Output:
ResumeAnalysisResponse

Qualification statuses remain null pending
human review.

## Error Handling

IllegalArgumentException:
Invalid or incomplete input.

AiServiceException:
External AI service failure.

AiResponseException:
Invalid or incomplete AI-generated response.

Handle AiResponseException before
IllegalArgumentException.

## Backend Responsibilities

- Authentication and authorization
- PDF and DOCX uploads
- Document text extraction
- Database storage
- HR requirement approval
- Document ownership validation
- Applicant data protection
- Human qualification assessment
- API endpoint implementation

## Testing

Run the AI module tests:

.\mvnw.cmd "-Dtest=RequirementAnalyzerTest,ResumeAnalyzerTest,AiWorkflowTest" test

Verified results:

Tests run: 13
Failures: 0
Errors: 0
Skipped: 0

## Security and Privacy

- Never commit API keys to version control.
- Use fictional documents during development.
- Exclude unrelated personal information.
- Validate evidence against original documents.
- Do not automatically rank or reject applicants.
- Require human review of AI-generated information.

## Current Limitations

Live API connectivity remains unverified.

The automated tests use simulated AI responses.

Backend integration, actual approval enforcement,
privacy safeguards, and production reliability
require further testing.

/**
 * @module app/models/alfred/constants
 * @description Ported Alfred accounts constants.
 * @summary Only the pieces the ported models reference; the remaining upstream constants
 * (TierValues, SSOProviders, Api) are ported on demand when a model needs them.
 */

/**
 * @description Subscription tiers an account can belong to.
 */
export enum Tiers {
  FREE = 'free',
  CUSTOM = 'custom',
  PERSONAL = 'personal',
  FAMILY = 'family',
  PRO = 'pro',
  BUSINESS = 'business',
  ENTERPRISE = 'enterprise',
}

/**
 * @description AI vendors known to the platform.
 */
export enum AIVendors {
  GOOGLE = 'google',
  OPEN_AI = 'openai',
  ANTHROPIC = 'anthropic',
  PERPLEXITY = 'perplexity',
  MIDJOURNEY = 'midjourney',
  RUNWAY = 'runway',
  OLLAMA = 'ollama',
  MISTRAL = 'mistralai',
  DEEPSEEK = 'deepseek',
}

/**
 * @description AI capabilities a model can declare.
 */
export enum AIFeatures {
  TEXT = 'text',
  IMAGE = 'image',
  AUDIO = 'audio',
  SPEECH = 'speech',
  VIDEO = 'video',
  CODE = 'code',
  EVALUATION = 'evaluate',
  CONVERSION = 'to',
  REASONING = 'reasoning',
  PLANNING = 'planning',
  RESEARCH = 'research',
  DEEP_RESEARCH = `${AIFeatures.RESEARCH}.deep`,
  PERSONAL_IDENTIFIERS = 'personal-identifiers',
  SUMMARIZATION = `${AIFeatures.TEXT}.summarization`,
  CONTEXTUALIZATION = `${AIFeatures.TEXT}.contextualization`,
  KEYWORDS = `${AIFeatures.TEXT}.keywords`,
  RERANKING = `${AIFeatures.EVALUATION}.reraking`,
  TEXT_TO_SPEECH = `${AIFeatures.TEXT}.${AIFeatures.CONVERSION}.${AIFeatures.SPEECH}`,
  SPEECH_TO_TEXT = `${AIFeatures.SPEECH}.${AIFeatures.CONVERSION}.${AIFeatures.TEXT}`,
  IMAGE_TO_TEXT = `${AIFeatures.IMAGE}.${AIFeatures.CONVERSION}.${AIFeatures.TEXT}`,
  TEXT_TO_IMAGE = `${AIFeatures.TEXT}.${AIFeatures.CONVERSION}.${AIFeatures.IMAGE}`,
  TEXT_TO_VIDEO = `${AIFeatures.TEXT}.${AIFeatures.CONVERSION}.video`,
  VISION_TO_TEXT = 'vision-to-text',
  OBJECT_RECOGNITION = 'object-recognition',
  QUESTION_ANSWERING = 'question-answering',
  CHAT = 'chat',
  TRANSLATION = `${AIFeatures.TEXT}.translation`,
  TOOL_USAGE = 'tool-usage',
  CODING = `${AIFeatures.CODE}.create`,
  CODE_DOCUMENTATION = `${AIFeatures.CODE}.documentation`,
  CODE_REFACTORING = `${AIFeatures.CODE}.refactoring`,
  CODE_DEBUGGING = `${AIFeatures.CODE}.debugging`,
  INTERNAL_STATE = 'internal-state',
  LIGHTWEIGHT = 'lightweight',
  HEAVYWEIGHT = 'heavyweight',
  EMBEDDING = 'embedding',
}

/**
 * @description High-level focus groups an AI model can target.
 */
export enum AIFocus {
  GENERAL = 'general',
  RERANKING = `${AIFeatures.RERANKING}`,
  IMAGE = `${AIFeatures.IMAGE}`,
  SPEECH = `${AIFeatures.SPEECH}`,
  EMBEDDING = `${AIFeatures.EMBEDDING}`,
}

const fs = require('fs')

function stripImportsAndExports(src) {
  return src
    .replace(/^import\s[\s\S]*?from\s+['"][^'"]+['"]\s*;?\s*\n/gm, '')
    .replace(/^export /gm, '')
}

const math = stripImportsAndExports(fs.readFileSync('shared/estimate-math.ts', 'utf8'))
  .replace(/^\/\*[\s\S]*?\*\/\s*/, '')
  .replace(/^type LineItemType[^\n]*\n/m, '')
  .replace(/^interface EstimateLineItemInput[\s\S]*?\n\}\n*/m, '')
  .replace(
    /lineItems: EstimateLineItemInput\[\]/g,
    'lineItems: { qty: number; unit_price: number; total: number }[]',
  )

const estSchema = stripImportsAndExports(
  fs.readFileSync('supabase/functions/_shared/estimate-schema.ts', 'utf8'),
)
const invSchema = stripImportsAndExports(
  fs.readFileSync('supabase/functions/_shared/invoice-schema.ts', 'utf8'),
)
const estPrompt = stripImportsAndExports(
  fs.readFileSync('supabase/functions/generate-document/prompts/estimate.v1.ts', 'utf8'),
)
const invPrompt = stripImportsAndExports(
  fs.readFileSync('supabase/functions/generate-document/prompts/invoice.v1.ts', 'utf8'),
)
const indexBody = stripImportsAndExports(
  fs.readFileSync('supabase/functions/generate-document/index.ts', 'utf8'),
)

const out = `/**
 * SINGLE-FILE deploy bundle for Supabase Dashboard / MCP deploy.
 * Secret required: ANTHROPIC_API_KEY
 */
import { createClient } from 'npm:@supabase/supabase-js@2.49.1'
import { z } from 'npm:zod@3.23.8'

// ── estimate-math ──────────────────────────────────────────────────────────
${math}

// ── estimate-schema ────────────────────────────────────────────────────────
${estSchema}

// ── invoice-schema ─────────────────────────────────────────────────────────
${invSchema}

// ── estimate.v1 prompt ───────────────────────────────────────────────────
${estPrompt}

// ── invoice.v1 prompt ────────────────────────────────────────────────────
${invPrompt}

// ── handler ────────────────────────────────────────────────────────────────
${indexBody}
`

fs.writeFileSync('supabase/functions/generate-document/dashboard-index.ts', out)
console.log('wrote dashboard-index.ts', out.length, 'chars')

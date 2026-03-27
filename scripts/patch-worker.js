#!/usr/bin/env node
// Patch _worker.js: replace catch{} with catch(e){} for Cloudflare compatibility
import { readFileSync, writeFileSync } from 'fs'

const file = 'dist/_worker.js'
let code = readFileSync(file, 'utf8')

const before = (code.match(/catch\s*\{/g) || []).length
code = code.replace(/catch\s*\{/g, 'catch(e){')
const after = (code.match(/catch\s*\{/g) || []).length

writeFileSync(file, code)
console.log(`✅ Patched ${file}: replaced ${before - after} catch{} → catch(e){}`)

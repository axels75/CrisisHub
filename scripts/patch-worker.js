#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'fs'

const file = 'dist/_worker.js'
let content = readFileSync(file, 'utf8')
const before = (content.match(/catch\{/g) || []).length
content = content.replace(/catch\{/g, 'catch(e){')
writeFileSync(file, content)
console.log(`✅ Patched ${before} catch{} → catch(e){} in ${file}`)

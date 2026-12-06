import { initializeApp, cert } from 'firebase-admin/app'
import { readFileSync } from 'node:fs'
initializeApp({ credential: cert(JSON.parse(readFileSync('service-account.json', 'utf8'))) })

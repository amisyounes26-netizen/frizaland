import './admin-init'
import { getAuth } from 'firebase-admin/auth'

const email = process.argv[2]
if (!email) throw new Error('usage: npm run make-admin -- you@example.com')
const user = await getAuth().getUserByEmail(email)
await getAuth().setCustomUserClaims(user.uid, { admin: true })
console.log('admin set. Log out and log in again.')

import { initializeApp, applicationDefault, getApps } from 'firebase-admin/app'
import { getFirestore, FieldValue } from 'firebase-admin/firestore'
import 'dotenv/config'

// Firebase Admin runs on the server only. It finds the service account file through
// GOOGLE_APPLICATION_CREDENTIALS in Backend/.env. Never send that file to the frontend.
if (getApps().length === 0) {
  if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    console.warn('GOOGLE_APPLICATION_CREDENTIALS is not set: Firestore and login checks will fail')
  }
  initializeApp({ credential: applicationDefault() })
}

export const db = getFirestore()
export { FieldValue }

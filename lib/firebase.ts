import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import * as firebaseConfig from '../firebase-applet-config.json';

const config = { ...firebaseConfig, firestoreDatabaseId: "ai-studio-64d10161-c751-403b-9b01-9fa25b2d80f2" };
export const app = !getApps().length ? initializeApp(config) : getApps()[0];
export const db = getFirestore(app, "ai-studio-64d10161-c751-403b-9b01-9fa25b2d80f2");
export const auth = getAuth(app);

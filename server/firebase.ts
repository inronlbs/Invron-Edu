import admin from 'firebase-admin';
import { getAuth } from 'firebase-admin/auth';
import { getStorage } from 'firebase-admin/storage';
import serviceAccount from '../serviceAccountKey.json' assert { type: 'json' };

const app = admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  storageBucket: serviceAccount.project_id + '.appspot.com'
});

export const auth = getAuth(app);
export const storage = getStorage(app);
export default app;

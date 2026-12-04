import type {User} from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {getDeviceById} from '../data/phones';
import {generateSensitivityResult} from '../engines/sensitivityEngine';
import {OperationType, db, handleFirestoreError} from '../firebase';
import type {GameEdition, PhoneDevice, SavedProfile, SensitivityResult} from '../types/sensitivity';

const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

export function sanitizeFirestoreProfileId(deviceId: string, gameEdition: GameEdition): string {
  const safeDevice = deviceId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 90);
  const safeGame = gameEdition
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 30);
  const combined = `${safeDevice}__${safeGame}`.slice(0, 128);
  return ID_PATTERN.test(combined) ? combined : `profile-${Date.now()}`;
}

export async function syncGoogleUserProfile(user: User): Promise<void> {
  if (!user.uid || !ID_PATTERN.test(user.uid)) {
    return;
  }

  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);

  const safeDisplayName = (user.displayName ?? 'Player').trim().slice(0, 100);
  const safeEmail = (user.email ?? '').trim().slice(0, 200);
  const rawPhoto = (user.photoURL ?? '').trim();
  const safePhotoUrl =
    rawPhoto.startsWith('https://') || rawPhoto.startsWith('http://')
      ? rawPhoto.slice(0, 500)
      : '';

  if (safeEmail.length < 3) {
    return;
  }

  try {
    const existingSnap = await getDoc(userRef);
    if (!existingSnap.exists()) {
      await setDoc(userRef, {
        uid: user.uid.slice(0, 128),
        displayName: safeDisplayName,
        email: safeEmail,
        photoUrl: safePhotoUrl,
        createdAt: serverTimestamp(),
        lastLoginAt: serverTimestamp(),
      });
    } else {
      await updateDoc(userRef, {
        displayName: safeDisplayName,
        email: safeEmail,
        photoUrl: safePhotoUrl,
        lastLoginAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, existingSnapOperation(error), userPath);
  }
}

function existingSnapOperation(error: unknown): OperationType {
  if (error instanceof Error && error.message.toLowerCase().includes('get')) {
    return OperationType.GET;
  }
  return OperationType.WRITE;
}

export async function saveProfileToFirestore(
  userId: string,
  result: SensitivityResult
): Promise<void> {
  if (!userId || !ID_PATTERN.test(userId)) return;

  const profileId = sanitizeFirestoreProfileId(result.device.id, result.gameEdition);
  const docPath = `users/${userId}/savedProfiles/${profileId}`;
  const ref = doc(db, 'users', userId, 'savedProfiles', profileId);

  const safeDeviceId = result.device.id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
  const safeBrand = result.device.brand.trim().slice(0, 60);
  const safeModel = result.device.model.trim().slice(0, 120);

  const payload = {
    userId: userId.slice(0, 128),
    deviceId: safeDeviceId,
    brand: safeBrand,
    model: safeModel,
    gameEdition: result.gameEdition,
    savedAt: serverTimestamp(),
  };

  try {
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, payload);
    } else {
      await updateDoc(ref, {
        deviceId: payload.deviceId,
        brand: payload.brand,
        model: payload.model,
        gameEdition: payload.gameEdition,
        savedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

export function subscribeUserSavedProfiles(
  userId: string,
  catalog: PhoneDevice[],
  onProfiles: (profiles: SavedProfile[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const collectionPath = `users/${userId}/savedProfiles`;
  const q = query(
    collection(db, 'users', userId, 'savedProfiles'),
    where('userId', '==', userId),
    orderBy('savedAt', 'desc'),
    limit(15)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const profiles: SavedProfile[] = [];
      for (const docSnap of snapshot.docs) {
        const data = docSnap.data() as {
          deviceId?: string;
          brand?: string;
          model?: string;
          gameEdition?: GameEdition;
          savedAt?: Timestamp | null;
        };
        if (
          typeof data.deviceId !== 'string' ||
          (data.gameEdition !== 'Free Fire India' && data.gameEdition !== 'Free Fire MAX')
        ) {
          continue;
        }
        const device = getDeviceById(data.deviceId, catalog);
        if (!device) continue;

        const result = generateSensitivityResult({
          device,
          gameEdition: data.gameEdition,
          calibrationPass: 0,
        });

        profiles.push({
          id: docSnap.id,
          deviceId: device.id,
          brand: device.brand,
          model: device.model,
          gameEdition: data.gameEdition,
          result,
          savedAt:
            data.savedAt && typeof data.savedAt.toDate === 'function'
              ? data.savedAt.toDate().toISOString()
              : new Date().toISOString(),
        });
      }
      onProfiles(profiles);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, collectionPath);
      } catch (wrappedErr) {
        onError?.(wrappedErr);
      }
    }
  );
}

export async function deleteProfileFromFirestore(
  userId: string,
  profileId: string
): Promise<void> {
  if (!userId || !ID_PATTERN.test(userId) || !profileId || !ID_PATTERN.test(profileId)) {
    return;
  }
  const docPath = `users/${userId}/savedProfiles/${profileId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'savedProfiles', profileId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

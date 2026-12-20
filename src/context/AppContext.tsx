import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isFirebaseConfigured,
  OperationType,
  storage,
} from '../lib/firebase';
import {
  DEMO_CARBON_RECORDS,
  DEMO_ECO_ACTIVITIES,
  DEMO_GOALS,
  DEMO_PROFILE,
  DEMO_TREE_LOGS,
} from '../lib/seedData';
import { clampNum, clampStr, FIELD_LIMITS, generateSafeId } from '../lib/validation';
import type {
  CarbonBreakdown,
  CarbonInputs,
  CarbonRecord,
  CustomEmissionFactor,
  EcoActivity,
  EmissionFactorItem,
  PageId,
  TreeLog,
  UserGoal,
  UserProfile,
} from '../types';

const DEMO_STORAGE_KEY = 'greenpulse_demo_state_v1';

interface DemoStoreState {
  profile: UserProfile;
  carbonRecords: CarbonRecord[];
  customFactors: CustomEmissionFactor[];
  ecoActivities: EcoActivity[];
  userGoals: UserGoal[];
  treeLogs: TreeLog[];
}

function loadDemoState(): DemoStoreState {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DemoStoreState>;
      if (parsed.profile && Array.isArray(parsed.carbonRecords)) {
        return {
          profile: parsed.profile,
          carbonRecords: parsed.carbonRecords,
          customFactors: Array.isArray(parsed.customFactors) ? parsed.customFactors : [],
          ecoActivities: Array.isArray(parsed.ecoActivities) ? parsed.ecoActivities : [],
          userGoals: Array.isArray(parsed.userGoals) ? parsed.userGoals : [],
          treeLogs: Array.isArray(parsed.treeLogs) ? parsed.treeLogs : [],
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  return {
    profile: DEMO_PROFILE,
    carbonRecords: DEMO_CARBON_RECORDS,
    customFactors: [],
    ecoActivities: DEMO_ECO_ACTIVITIES,
    userGoals: DEMO_GOALS,
    treeLogs: DEMO_TREE_LOGS,
  };
}

function saveDemoState(state: DemoStoreState): void {
  try {
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

function formatFirestoreErrorMessage(err: unknown): string {
  if (!err) return 'An unexpected error occurred.';
  if (typeof err === 'object' && 'code' in err) {
    const code = String((err as { code: string }).code);
    switch (code) {
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'Invalid email or password. Please double-check and try again.';
      case 'auth/email-already-in-use':
        return 'An account with this email already exists. Try signing in instead.';
      case 'auth/weak-password':
        return 'Password must be at least 6 characters long.';
      case 'auth/invalid-email':
        return 'Please enter a valid email address.';
      case 'auth/operation-not-allowed':
        return 'Email/Password sign-in is not yet enabled in the Firebase Console. Use Google Sign-In below, or enable Email/Password under Firebase Console → Authentication → Sign-in method.';
      case 'auth/popup-closed-by-user':
        return 'Sign-in window was closed before completing.';
      case 'auth/popup-blocked':
        return 'Your browser blocked the sign-in popup. Please allow popups for this site and try again.';
      case 'auth/too-many-requests':
        return 'Too many attempts. Please wait a few minutes and try again.';
      default:
        break;
    }
  }
  return err instanceof Error ? err.message : String(err);
}

interface AppContextValue {
  page: PageId;
  navigate: (p: PageId) => void;
  authReady: boolean;
  user: User | null;
  isDemoMode: boolean;
  isEmailVerified: boolean;
  dataLoading: boolean;
  toast: { type: 'success' | 'error' | 'info'; message: string } | null;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  clearToast: () => void;

  // Data
  profile: UserProfile | null;
  carbonRecords: CarbonRecord[];
  customFactors: CustomEmissionFactor[];
  ecoActivities: EcoActivity[];
  userGoals: UserGoal[];
  treeLogs: TreeLog[];

  // Auth actions
  signInWithGoogle: () => Promise<boolean>;
  signInWithEmail: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  registerWithEmail: (
    name: string,
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string; needsVerification?: boolean }>;
  sendResetEmail: (email: string) => Promise<{ ok: boolean; error?: string }>;
  resendVerification: () => Promise<{ ok: boolean; error?: string }>;
  refreshVerificationStatus: () => Promise<boolean>;
  enterDemoMode: () => void;
  resetDemoData: () => void;
  logout: () => Promise<void>;

  // Mutations
  saveProfile: (updates: Partial<UserProfile>) => Promise<boolean>;
  saveCarbonRecord: (inputs: CarbonInputs, breakdown: CarbonBreakdown, existingId?: string) => Promise<boolean>;
  deleteCarbonRecord: (id: string) => Promise<boolean>;
  addCustomFactor: (factor: Omit<EmissionFactorItem, 'id' | 'isCustom'>) => Promise<boolean>;
  deleteCustomFactor: (id: string) => Promise<boolean>;
  completeEcoActivity: (activity: Omit<EcoActivity, 'id' | 'userId' | 'createdAt'>) => Promise<boolean>;
  removeEcoActivity: (id: string) => Promise<boolean>;
  addGoal: (goal: Omit<UserGoal, 'id' | 'userId' | 'status' | 'createdAt' | 'updatedAt'>) => Promise<boolean>;
  updateGoal: (
    id: string,
    updates: Partial<Pick<UserGoal, 'goalName' | 'currentProgress' | 'targetValue' | 'deadline' | 'status'>>
  ) => Promise<boolean>;
  deleteGoal: (id: string) => Promise<boolean>;
  addTreeLog: (log: Omit<TreeLog, 'id' | 'userId' | 'createdAt' | 'updatedAt'>, photoFile?: File | null) => Promise<boolean>;
  updateTreeLog: (
    id: string,
    updates: Partial<Pick<TreeLog, 'survivalStatus' | 'growthNotes' | 'count' | 'organization' | 'location' | 'photoUrl'>>,
    photoFile?: File | null
  ) => Promise<boolean>;
  deleteTreeLog: (id: string) => Promise<boolean>;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [page, setPage] = useState<PageId>('home');
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [carbonRecords, setCarbonRecords] = useState<CarbonRecord[]>([]);
  const [customFactors, setCustomFactors] = useState<CustomEmissionFactor[]>([]);
  const [ecoActivities, setEcoActivities] = useState<EcoActivity[]>([]);
  const [userGoals, setUserGoals] = useState<UserGoal[]>([]);
  const [treeLogs, setTreeLogs] = useState<TreeLog[]>([]);

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ type, message });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 4500);
  }, []);

  const clearToast = useCallback(() => setToast(null), []);

  const navigate = useCallback((next: PageId) => {
    setPage(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const isEmailVerified = useMemo(() => {
    if (isDemoMode) return true;
    return Boolean(user?.emailVerified);
  }, [isDemoMode, user]);

  // Persist demo state whenever changed in demo mode
  const syncDemoState = useCallback((partial: Partial<DemoStoreState>) => {
    const current = loadDemoState();
    const next: DemoStoreState = { ...current, ...partial };
    saveDemoState(next);
  }, []);

  const loadAuthenticatedUserData = useCallback(async (u: User) => {
    if (!db) return;
    setDataLoading(true);
    try {
      // Profile
      const profileRef = doc(db, 'users', u.uid);
      let loadedProfile: UserProfile | null = null;
      try {
        const snap = await getDoc(profileRef);
        if (snap.exists()) {
          const d = snap.data();
          loadedProfile = {
            userId: d.userId,
            name: d.name,
            email: d.email,
            location: d.location || '',
            organization: d.organization || '',
            householdSize: Number(d.householdSize || 1),
            sustainabilityTargetPct: Number(d.sustainabilityTargetPct || 15),
          };
        } else {
          loadedProfile = {
            userId: u.uid,
            name: u.displayName || u.email?.split('@')[0] || 'GreenPulse Member',
            email: u.email || '',
            location: '',
            organization: '',
            householdSize: 2,
            sustainabilityTargetPct: 15,
          };
          if (u.emailVerified) {
            try {
              await setDoc(profileRef, {
                userId: u.uid,
                name: clampStr(loadedProfile.name, FIELD_LIMITS.nameMax),
                email: clampStr(loadedProfile.email, FIELD_LIMITS.emailMax),
                location: '',
                organization: '',
                householdSize: 2,
                sustainabilityTargetPct: 15,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              });
            } catch (e) {
              console.warn('Could not initialize user profile:', e);
            }
          }
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `users/${u.uid}`);
      }
      setProfile(loadedProfile);

      // Load user-scoped collections with bounded limit
      const toIso = (val: unknown): string => {
        if (val && typeof val === 'object' && 'toDate' in val && typeof (val as { toDate: () => Date }).toDate === 'function') {
          return (val as { toDate: () => Date }).toDate().toISOString();
        }
        return typeof val === 'string' ? val : new Date().toISOString();
      };

      const [cSnap, fSnap, aSnap, gSnap, tSnap] = await Promise.all([
        getDocs(query(collection(db, 'carbonRecords'), where('userId', '==', u.uid), limit(60))),
        getDocs(query(collection(db, 'customEmissionFactors'), where('userId', '==', u.uid), limit(40))),
        getDocs(query(collection(db, 'ecoActivities'), where('userId', '==', u.uid), limit(150))),
        getDocs(query(collection(db, 'userGoals'), where('userId', '==', u.uid), limit(50))),
        getDocs(query(collection(db, 'treeLogs'), where('userId', '==', u.uid), limit(100))),
      ]);

      const records: CarbonRecord[] = cSnap.docs
        .map((ds) => {
          const d = ds.data();
          return {
            ...(d as Omit<CarbonRecord, 'id' | 'createdAt' | 'updatedAt'>),
            id: ds.id,
            createdAt: toIso(d.createdAt),
            updatedAt: toIso(d.updatedAt),
          };
        })
        .sort((a, b) => a.reportingPeriod.localeCompare(b.reportingPeriod));

      const factors: CustomEmissionFactor[] = fSnap.docs.map((ds) => {
        const d = ds.data();
        return {
          id: ds.id,
          userId: d.userId,
          category: d.category,
          activity: d.activity,
          unit: d.unit,
          emissionFactor: Number(d.emissionFactor),
          geographicalRegion: d.geographicalRegion,
          source: d.source,
          reportingYear: Number(d.reportingYear),
          scope: 'Scope 3',
          methodology: 'User-entered custom emission factor.',
          limitations: 'Verify against authoritative national or sectoral registries before external reporting.',
          doubleCountingNote: 'Ensure no overlap with pre-built categories.',
          isCustom: true,
          createdAt: toIso(d.createdAt),
        };
      });

      const activities: EcoActivity[] = aSnap.docs
        .map((ds) => {
          const d = ds.data();
          return {
            id: ds.id,
            userId: d.userId,
            tipId: d.tipId,
            activityName: d.activityName,
            category: d.category,
            challengeType: d.challengeType,
            points: Number(d.points),
            completedDate: d.completedDate,
            createdAt: toIso(d.createdAt),
          };
        })
        .sort((a, b) => b.completedDate.localeCompare(a.completedDate));

      const goals: UserGoal[] = gSnap.docs.map((ds) => {
        const d = ds.data();
        return {
          id: ds.id,
          userId: d.userId,
          goalName: d.goalName,
          category: d.category,
          targetValue: Number(d.targetValue),
          currentProgress: Number(d.currentProgress),
          unit: d.unit,
          deadline: d.deadline,
          status: d.status,
          createdAt: toIso(d.createdAt),
          updatedAt: toIso(d.updatedAt),
        };
      });

      const trees: TreeLog[] = tSnap.docs
        .map((ds) => {
          const d = ds.data();
          return {
            id: ds.id,
            userId: d.userId,
            species: d.species,
            count: Number(d.count),
            plantationDate: d.plantationDate,
            location: d.location,
            classification: d.classification,
            organization: d.organization || '',
            survivalStatus: d.survivalStatus,
            growthNotes: d.growthNotes || '',
            photoUrl: d.photoUrl || '',
            createdAt: toIso(d.createdAt),
            updatedAt: toIso(d.updatedAt),
          };
        })
        .sort((a, b) => b.plantationDate.localeCompare(a.plantationDate));

      setCarbonRecords(records);
      setCustomFactors(factors);
      setEcoActivities(activities);
      setUserGoals(goals);
      setTreeLogs(trees);
    } catch (err) {
      console.error('Failed loading user data:', err);
      showToast('Some saved records could not be loaded. Check your connection or verification status.', 'error');
    } finally {
      setDataLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (!auth) {
      setAuthReady(true);
      return;
    }
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
      if (u) {
        setIsDemoMode(false);
        void loadAuthenticatedUserData(u);
      } else {
        // Keep demo mode state untouched if active
      }
    });
    return unsub;
  }, [loadAuthenticatedUserData]);

  const enterDemoMode = useCallback(() => {
    const state = loadDemoState();
    setIsDemoMode(true);
    setProfile(state.profile);
    setCarbonRecords(state.carbonRecords);
    setCustomFactors(state.customFactors);
    setEcoActivities(state.ecoActivities);
    setUserGoals(state.userGoals);
    setTreeLogs(state.treeLogs);
    showToast('Exploring GreenPulse in Guest Demo Mode (saved locally in your browser).', 'info');
    navigate('dashboard');
  }, [navigate, showToast]);

  const resetDemoData = useCallback(() => {
    if (!isDemoMode) return;
    localStorage.removeItem(DEMO_STORAGE_KEY);
    const fresh: DemoStoreState = {
      profile: DEMO_PROFILE,
      carbonRecords: DEMO_CARBON_RECORDS,
      customFactors: [],
      ecoActivities: DEMO_ECO_ACTIVITIES,
      userGoals: DEMO_GOALS,
      treeLogs: DEMO_TREE_LOGS,
    };
    saveDemoState(fresh);
    setProfile(fresh.profile);
    setCarbonRecords(fresh.carbonRecords);
    setCustomFactors(fresh.customFactors);
    setEcoActivities(fresh.ecoActivities);
    setUserGoals(fresh.userGoals);
    setTreeLogs(fresh.treeLogs);
    showToast('Demo data reset to default sample records.', 'info');
  }, [isDemoMode, showToast]);

  const signInWithGoogle = useCallback(async (): Promise<boolean> => {
    if (!auth) {
      showToast('Firebase Authentication is not configured. Use Guest Demo Mode.', 'error');
      return false;
    }
    try {
      await signInWithPopup(auth, googleProvider);
      setIsDemoMode(false);
      showToast('Signed in with Google successfully.');
      navigate('dashboard');
      return true;
    } catch (err) {
      showToast(formatFirestoreErrorMessage(err), 'error');
      return false;
    }
  }, [navigate, showToast]);

  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      if (!auth) return { ok: false, error: 'Firebase Authentication is not configured.' };
      try {
        await signInWithEmailAndPassword(auth, email.trim(), password);
        setIsDemoMode(false);
        showToast('Welcome back to GreenPulse.');
        navigate('dashboard');
        return { ok: true };
      } catch (err) {
        return { ok: false, error: formatFirestoreErrorMessage(err) };
      }
    },
    [navigate, showToast]
  );

  const registerWithEmail = useCallback(
    async (name: string, email: string, password: string) => {
      if (!auth) return { ok: false, error: 'Firebase Authentication is not configured.' };
      try {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await updateProfile(cred.user, { displayName: clampStr(name, FIELD_LIMITS.nameMax) });
        try {
          await sendEmailVerification(cred.user);
        } catch {
          // non-fatal
        }
        setIsDemoMode(false);
        showToast('Account created! Please verify your email to enable cloud saving.', 'info');
        navigate('dashboard');
        return { ok: true, needsVerification: true };
      } catch (err) {
        return { ok: false, error: formatFirestoreErrorMessage(err) };
      }
    },
    [navigate, showToast]
  );

  const sendResetEmail = useCallback(async (email: string) => {
    if (!auth) return { ok: false, error: 'Firebase Authentication is not configured.' };
    try {
      await sendPasswordResetEmail(auth, email.trim());
      return { ok: true };
    } catch (err) {
      return { ok: false, error: formatFirestoreErrorMessage(err) };
    }
  }, []);

  const resendVerification = useCallback(async () => {
    if (!auth?.currentUser) return { ok: false, error: 'No signed-in user.' };
    try {
      await sendEmailVerification(auth.currentUser);
      showToast('Verification email sent. Check your inbox and spam folder.', 'info');
      return { ok: true };
    } catch (err) {
      return { ok: false, error: formatFirestoreErrorMessage(err) };
    }
  }, [showToast]);

  const refreshVerificationStatus = useCallback(async () => {
    if (!auth?.currentUser) return false;
    try {
      await reload(auth.currentUser);
      const updated = auth.currentUser;
      setUser(updated);
      if (updated.emailVerified) {
        showToast('Email verified! Cloud saving is now active.');
        await loadAuthenticatedUserData(updated);
        return true;
      }
      showToast('Email is not verified yet. Click the link in your inbox first.', 'info');
      return false;
    } catch (err) {
      showToast(formatFirestoreErrorMessage(err), 'error');
      return false;
    }
  }, [loadAuthenticatedUserData, showToast]);

  const logout = useCallback(async () => {
    if (isDemoMode) {
      setIsDemoMode(false);
    } else if (auth) {
      try {
        await signOut(auth);
      } catch (err) {
        console.error('Sign out error:', err);
      }
    }
    setUser(null);
    setProfile(null);
    setCarbonRecords([]);
    setCustomFactors([]);
    setEcoActivities([]);
    setUserGoals([]);
    setTreeLogs([]);
    navigate('home');
    showToast('Signed out cleanly.', 'info');
  }, [isDemoMode, navigate, showToast]);

  const ensureCanWrite = (): boolean => {
    if (isDemoMode) return true;
    if (!user) {
      showToast('Please sign in or try Demo Mode to save records.', 'info');
      navigate('auth');
      return false;
    }
    if (!user.emailVerified) {
      showToast('Please verify your email address first to save records to the cloud.', 'error');
      return false;
    }
    return true;
  };

  const uploadTreePhoto = async (uid: string, file: File): Promise<string> => {
    if (!storage || isDemoMode) return '';
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 60);
    const storageRef = ref(storage, `tree-photos/${uid}/${Date.now()}_${safeName}`);
    await uploadBytes(storageRef, file);
    return getDownloadURL(storageRef);
  };

  const saveProfile = useCallback(
    async (updates: Partial<UserProfile>): Promise<boolean> => {
      if (!ensureCanWrite() || !profile) return false;
      const merged: UserProfile = {
        ...profile,
        name: clampStr(updates.name ?? profile.name, FIELD_LIMITS.nameMax) || profile.name,
        location: clampStr(updates.location ?? profile.location, FIELD_LIMITS.locationMax),
        organization: clampStr(updates.organization ?? profile.organization, FIELD_LIMITS.organizationMax),
        householdSize: Math.round(clampNum(updates.householdSize ?? profile.householdSize, 1, 50)),
        sustainabilityTargetPct: Math.round(clampNum(updates.sustainabilityTargetPct ?? profile.sustainabilityTargetPct, 1, 90)),
        updatedAt: new Date().toISOString(),
      };
      if (isDemoMode) {
        setProfile(merged);
        syncDemoState({ profile: merged });
        showToast('Profile updated in Demo Mode.');
        return true;
      }
      if (!db || !user) return false;
      const path = `users/${user.uid}`;
      try {
        const docRef = doc(db, 'users', user.uid);
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          await updateDoc(docRef, {
            name: merged.name,
            location: merged.location,
            organization: merged.organization,
            householdSize: merged.householdSize,
            sustainabilityTargetPct: merged.sustainabilityTargetPct,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(docRef, {
            userId: user.uid,
            name: merged.name,
            email: merged.email,
            location: merged.location,
            organization: merged.organization,
            householdSize: merged.householdSize,
            sustainabilityTargetPct: merged.sustainabilityTargetPct,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        setProfile(merged);
        showToast('Profile saved to your account.');
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
        return false;
      }
    },
    [isDemoMode, profile, showToast, syncDemoState, user]
  );

  const saveCarbonRecord = useCallback(
    async (inputs: CarbonInputs, breakdown: CarbonBreakdown, existingId?: string): Promise<boolean> => {
      if (!ensureCanWrite()) return false;
      const id = existingId || generateSafeId('rec');
      const nowIso = new Date().toISOString();
      const uid = isDemoMode ? DEMO_PROFILE.userId : user!.uid;
      const payloadBase = {
        userId: uid,
        reportingPeriod: FIELD_LIMITS.periodPattern.test(inputs.reportingPeriod)
          ? inputs.reportingPeriod
          : nowIso.slice(0, 7),
        electricityKwh: clampNum(inputs.electricityKwh, 0, 100000),
        electricityBillInr: clampNum(inputs.electricityBillInr, 0, 5000000),
        gridFactor: clampNum(inputs.gridFactor, 0, 5),
        petrolLitres: clampNum(inputs.petrolLitres, 0, 20000),
        dieselLitres: clampNum(inputs.dieselLitres, 0, 20000),
        cngKg: clampNum(inputs.cngKg, 0, 20000),
        twoWheelerKm: clampNum(inputs.twoWheelerKm, 0, 50000),
        carKm: clampNum(inputs.carKm, 0, 100000),
        busKm: clampNum(inputs.busKm, 0, 50000),
        metroTrainKm: clampNum(inputs.metroTrainKm, 0, 100000),
        airShortKm: clampNum(inputs.airShortKm, 0, 200000),
        airLongKm: clampNum(inputs.airLongKm, 0, 500000),
        evKwh: clampNum(inputs.evKwh, 0, 50000),
        vegMeals: clampNum(inputs.vegMeals, 0, 1000),
        nonVegMeals: clampNum(inputs.nonVegMeals, 0, 1000),
        dairyLitres: clampNum(inputs.dairyLitres, 0, 2000),
        foodWasteKg: clampNum(inputs.foodWasteKg, 0, 5000),
        dietType: inputs.dietType,
        waterLitres: clampNum(inputs.waterLitres, 0, 5000000),
        generalWasteKg: clampNum(inputs.generalWasteKg, 0, 50000),
        recycledWasteKg: clampNum(inputs.recycledWasteKg, 0, 50000),
        organicWasteKg: clampNum(inputs.organicWasteKg, 0, 50000),
        plasticWasteKg: clampNum(inputs.plasticWasteKg, 0, 50000),
        segregatesWaste: Boolean(inputs.segregatesWaste),
        electricityKg: clampNum(breakdown.electricityKg, 0, 500000),
        transportKg: clampNum(breakdown.transportKg, 0, 500000),
        foodKg: clampNum(breakdown.foodKg, 0, 500000),
        waterKg: clampNum(breakdown.waterKg, 0, 500000),
        wasteKg: clampNum(breakdown.wasteKg, 0, 500000),
        totalKg: clampNum(breakdown.totalKg, 0, 2000000),
        annualEstKg: clampNum(breakdown.annualEstKg, 0, 24000000),
        notes: clampStr(inputs.notes || '', FIELD_LIMITS.notesMax),
      };

      const fullLocal: CarbonRecord = {
        ...payloadBase,
        id,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      if (isDemoMode) {
        const next = existingId
          ? carbonRecords.map((r) => (r.id === existingId ? { ...fullLocal, createdAt: r.createdAt } : r))
          : [...carbonRecords.filter((r) => r.reportingPeriod !== payloadBase.reportingPeriod), fullLocal];
        const sorted = next.sort((a, b) => a.reportingPeriod.localeCompare(b.reportingPeriod));
        setCarbonRecords(sorted);
        syncDemoState({ carbonRecords: sorted });
        showToast(`Saved ${payloadBase.reportingPeriod} carbon record locally.`);
        return true;
      }

      if (!db || !user) return false;
      const path = `carbonRecords/${id}`;
      try {
        if (existingId) {
          const { userId: _omit, ...updatePayload } = payloadBase;
          void _omit;
          await updateDoc(doc(db, 'carbonRecords', id), {
            ...updatePayload,
            updatedAt: serverTimestamp(),
          });
          setCarbonRecords((prev) =>
            prev.map((r) => (r.id === id ? { ...r, ...updatePayload, updatedAt: nowIso } : r))
          );
        } else {
          await setDoc(doc(db, 'carbonRecords', id), {
            ...payloadBase,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setCarbonRecords((prev) =>
            [...prev, fullLocal].sort((a, b) => a.reportingPeriod.localeCompare(b.reportingPeriod))
          );
        }
        showToast(`Saved ${payloadBase.reportingPeriod} carbon record to your account.`);
        return true;
      } catch (err) {
        handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
        return false;
      }
    },
    [carbonRecords, isDemoMode, showToast, syncDemoState, user]
  );

  const deleteCarbonRecord = useCallback(
    async (id: string): Promise<boolean> => {
      if (!ensureCanWrite()) return false;
      if (isDemoMode) {
        const next = carbonRecords.filter((r) => r.id !== id);
        setCarbonRecords(next);
        syncDemoState({ carbonRecords: next });
        showToast('Carbon record removed.', 'info');
        return true;
      }
      if (!db) return false;
      try {
        await deleteDoc(doc(db, 'carbonRecords', id));
        setCarbonRecords((prev) => prev.filter((r) => r.id !== id));
        showToast('Carbon record removed.', 'info');
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `carbonRecords/${id}`);
        return false;
      }
    },
    [carbonRecords, isDemoMode, showToast, syncDemoState]
  );

  const addCustomFactor = useCallback(
    async (factor: Omit<EmissionFactorItem, 'id' | 'isCustom'>): Promise<boolean> => {
      if (!ensureCanWrite()) return false;
      const id = generateSafeId('cf');
      const nowIso = new Date().toISOString();
      const uid = isDemoMode ? DEMO_PROFILE.userId : user!.uid;
      const item: CustomEmissionFactor = {
        ...factor,
        id,
        userId: uid,
        activity: clampStr(factor.activity, 120),
        unit: clampStr(factor.unit, FIELD_LIMITS.unitMax),
        emissionFactor: clampNum(factor.emissionFactor, 0, 100000),
        geographicalRegion: clampStr(factor.geographicalRegion, 64),
        source: clampStr(factor.source, FIELD_LIMITS.sourceMax),
        reportingYear: Math.round(clampNum(factor.reportingYear, 1990, 2100)),
        isCustom: true,
        createdAt: nowIso,
      };
      if (isDemoMode) {
        const next = [item, ...customFactors];
        setCustomFactors(next);
        syncDemoState({ customFactors: next });
        showToast('Custom emission factor saved locally.');
        return true;
      }
      if (!db) return false;
      try {
        await setDoc(doc(db, 'customEmissionFactors', id), {
          userId: uid,
          category: clampStr(factor.category, 48),
          activity: item.activity,
          unit: item.unit,
          emissionFactor: item.emissionFactor,
          geographicalRegion: item.geographicalRegion,
          source: item.source,
          reportingYear: item.reportingYear,
          createdAt: serverTimestamp(),
        });
        setCustomFactors((prev) => [item, ...prev]);
        showToast('Custom emission factor saved.');
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `customEmissionFactors/${id}`);
        return false;
      }
    },
    [customFactors, isDemoMode, showToast, syncDemoState, user]
  );

  const deleteCustomFactor = useCallback(
    async (id: string): Promise<boolean> => {
      if (!ensureCanWrite()) return false;
      if (isDemoMode) {
        const next = customFactors.filter((f) => f.id !== id);
        setCustomFactors(next);
        syncDemoState({ customFactors: next });
        showToast('Custom factor deleted.', 'info');
        return true;
      }
      if (!db) return false;
      try {
        await deleteDoc(doc(db, 'customEmissionFactors', id));
        setCustomFactors((prev) => prev.filter((f) => f.id !== id));
        showToast('Custom factor deleted.', 'info');
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `customEmissionFactors/${id}`);
        return false;
      }
    },
    [customFactors, isDemoMode, showToast, syncDemoState]
  );

  const completeEcoActivity = useCallback(
    async (activity: Omit<EcoActivity, 'id' | 'userId' | 'createdAt'>): Promise<boolean> => {
      if (!ensureCanWrite()) return false;
      const id = generateSafeId('act');
      const nowIso = new Date().toISOString();
      const uid = isDemoMode ? DEMO_PROFILE.userId : user!.uid;
      const payload: EcoActivity = {
        ...activity,
        id,
        userId: uid,
        tipId: activity.tipId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80),
        activityName: clampStr(activity.activityName, FIELD_LIMITS.activityMax),
        points: Math.round(clampNum(activity.points, 0, 500)),
        completedDate: FIELD_LIMITS.datePattern.test(activity.completedDate)
          ? activity.completedDate
          : nowIso.slice(0, 10),
        createdAt: nowIso,
      };
      if (isDemoMode) {
        const next = [payload, ...ecoActivities];
        setEcoActivities(next);
        syncDemoState({ ecoActivities: next });
        showToast(`Logged eco action (+${payload.points} points).`);
        return true;
      }
      if (!db) return false;
      try {
        await setDoc(doc(db, 'ecoActivities', id), {
          userId: uid,
          tipId: payload.tipId,
          activityName: payload.activityName,
          category: clampStr(payload.category, 48),
          challengeType: payload.challengeType,
          points: payload.points,
          completedDate: payload.completedDate,
          createdAt: serverTimestamp(),
        });
        setEcoActivities((prev) => [payload, ...prev]);
        showToast(`Logged eco action (+${payload.points} points).`);
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `ecoActivities/${id}`);
        return false;
      }
    },
    [ecoActivities, isDemoMode, showToast, syncDemoState, user]
  );

  const removeEcoActivity = useCallback(
    async (id: string): Promise<boolean> => {
      if (!ensureCanWrite()) return false;
      if (isDemoMode) {
        const next = ecoActivities.filter((a) => a.id !== id);
        setEcoActivities(next);
        syncDemoState({ ecoActivities: next });
        showToast('Eco action removed.', 'info');
        return true;
      }
      if (!db) return false;
      try {
        await deleteDoc(doc(db, 'ecoActivities', id));
        setEcoActivities((prev) => prev.filter((a) => a.id !== id));
        showToast('Eco action removed.', 'info');
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `ecoActivities/${id}`);
        return false;
      }
    },
    [ecoActivities, isDemoMode, showToast, syncDemoState]
  );

  const addGoal = useCallback(
    async (goal: Omit<UserGoal, 'id' | 'userId' | 'status' | 'createdAt' | 'updatedAt'>): Promise<boolean> => {
      if (!ensureCanWrite()) return false;
      const id = generateSafeId('goal');
      const nowIso = new Date().toISOString();
      const uid = isDemoMode ? DEMO_PROFILE.userId : user!.uid;
      const payload: UserGoal = {
        ...goal,
        id,
        userId: uid,
        goalName: clampStr(goal.goalName, FIELD_LIMITS.goalNameMax),
        category: clampStr(goal.category, 48),
        targetValue: clampNum(goal.targetValue, 1, 1000000),
        currentProgress: clampNum(goal.currentProgress, 0, 1000000),
        unit: clampStr(goal.unit, 24),
        deadline: FIELD_LIMITS.datePattern.test(goal.deadline) ? goal.deadline : nowIso.slice(0, 10),
        status: 'active',
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      if (isDemoMode) {
        const next = [payload, ...userGoals];
        setUserGoals(next);
        syncDemoState({ userGoals: next });
        showToast('Sustainability goal added.');
        return true;
      }
      if (!db) return false;
      try {
        await setDoc(doc(db, 'userGoals', id), {
          userId: uid,
          goalName: payload.goalName,
          category: payload.category,
          targetValue: payload.targetValue,
          currentProgress: payload.currentProgress,
          unit: payload.unit,
          deadline: payload.deadline,
          status: 'active',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setUserGoals((prev) => [payload, ...prev]);
        showToast('Sustainability goal added.');
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `userGoals/${id}`);
        return false;
      }
    },
    [isDemoMode, showToast, syncDemoState, user, userGoals]
  );

  const updateGoal = useCallback(
    async (
      id: string,
      updates: Partial<Pick<UserGoal, 'goalName' | 'currentProgress' | 'targetValue' | 'deadline' | 'status'>>
    ): Promise<boolean> => {
      if (!ensureCanWrite()) return false;
      const target = userGoals.find((g) => g.id === id);
      if (!target) return false;
      if (target.status === 'completed') {
        showToast('Completed goals are locked as milestones. Create a new goal to continue tracking.', 'info');
        return false;
      }
      const nextTarget = updates.targetValue !== undefined ? clampNum(updates.targetValue, 1, 1000000) : target.targetValue;
      const nextProgress =
        updates.currentProgress !== undefined ? clampNum(updates.currentProgress, 0, 1000000) : target.currentProgress;
      const nextStatus = updates.status ?? (nextProgress >= nextTarget ? 'completed' : 'active');
      const nowIso = new Date().toISOString();
      const cleanUpdates = {
        goalName: updates.goalName !== undefined ? clampStr(updates.goalName, FIELD_LIMITS.goalNameMax) : target.goalName,
        currentProgress: nextProgress,
        targetValue: nextTarget,
        deadline: updates.deadline !== undefined ? updates.deadline : target.deadline,
        status: nextStatus,
      };
      if (isDemoMode) {
        const next = userGoals.map((g) => (g.id === id ? { ...g, ...cleanUpdates, updatedAt: nowIso } : g));
        setUserGoals(next);
        syncDemoState({ userGoals: next });
        showToast(nextStatus === 'completed' ? 'Goal achieved! Badge unlocked.' : 'Goal progress updated.');
        return true;
      }
      if (!db) return false;
      try {
        await updateDoc(doc(db, 'userGoals', id), {
          ...cleanUpdates,
          updatedAt: serverTimestamp(),
        });
        setUserGoals((prev) => prev.map((g) => (g.id === id ? { ...g, ...cleanUpdates, updatedAt: nowIso } : g)));
        showToast(nextStatus === 'completed' ? 'Goal achieved! Badge unlocked.' : 'Goal progress updated.');
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `userGoals/${id}`);
        return false;
      }
    },
    [isDemoMode, showToast, syncDemoState, userGoals]
  );

  const deleteGoal = useCallback(
    async (id: string): Promise<boolean> => {
      if (!ensureCanWrite()) return false;
      if (isDemoMode) {
        const next = userGoals.filter((g) => g.id !== id);
        setUserGoals(next);
        syncDemoState({ userGoals: next });
        showToast('Goal deleted.', 'info');
        return true;
      }
      if (!db) return false;
      try {
        await deleteDoc(doc(db, 'userGoals', id));
        setUserGoals((prev) => prev.filter((g) => g.id !== id));
        showToast('Goal deleted.', 'info');
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `userGoals/${id}`);
        return false;
      }
    },
    [isDemoMode, showToast, syncDemoState, userGoals]
  );

  const addTreeLog = useCallback(
    async (
      log: Omit<TreeLog, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
      photoFile?: File | null
    ): Promise<boolean> => {
      if (!ensureCanWrite()) return false;
      const id = generateSafeId('tree');
      const nowIso = new Date().toISOString();
      const uid = isDemoMode ? DEMO_PROFILE.userId : user!.uid;
      let photoUrl = log.photoUrl || '';
      if (photoFile && !isDemoMode) {
        try {
          photoUrl = await uploadTreePhoto(uid, photoFile);
        } catch (err) {
          console.warn('Photo upload skipped/failed (verify Firebase Storage rules):', err);
          showToast('Tree log saved without photo (Storage bucket may need rules enabled).', 'info');
          photoUrl = '';
        }
      }
      const payload: TreeLog = {
        ...log,
        id,
        userId: uid,
        species: clampStr(log.species, FIELD_LIMITS.speciesMax),
        count: Math.round(clampNum(log.count, 1, 100000)),
        plantationDate: FIELD_LIMITS.datePattern.test(log.plantationDate) ? log.plantationDate : nowIso.slice(0, 10),
        location: clampStr(log.location, FIELD_LIMITS.treeLocationMax),
        organization: clampStr(log.organization || '', FIELD_LIMITS.organizationMax),
        growthNotes: clampStr(log.growthNotes || '', FIELD_LIMITS.growthNotesMax),
        photoUrl: photoUrl.startsWith('https://') ? photoUrl.slice(0, FIELD_LIMITS.photoUrlMax) : '',
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      if (isDemoMode) {
        const next = [payload, ...treeLogs].sort((a, b) => b.plantationDate.localeCompare(a.plantationDate));
        setTreeLogs(next);
        syncDemoState({ treeLogs: next });
        showToast(`Logged ${payload.count} ${payload.species} tree(s).`);
        return true;
      }
      if (!db) return false;
      try {
        await setDoc(doc(db, 'treeLogs', id), {
          userId: uid,
          species: payload.species,
          count: payload.count,
          plantationDate: payload.plantationDate,
          location: payload.location,
          classification: payload.classification,
          organization: payload.organization,
          survivalStatus: payload.survivalStatus,
          growthNotes: payload.growthNotes,
          photoUrl: payload.photoUrl,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setTreeLogs((prev) =>
          [payload, ...prev].sort((a, b) => b.plantationDate.localeCompare(a.plantationDate))
        );
        showToast(`Logged ${payload.count} ${payload.species} tree(s).`);
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `treeLogs/${id}`);
        return false;
      }
    },
    [isDemoMode, showToast, syncDemoState, treeLogs, user]
  );

  const updateTreeLog = useCallback(
    async (
      id: string,
      updates: Partial<Pick<TreeLog, 'survivalStatus' | 'growthNotes' | 'count' | 'organization' | 'location' | 'photoUrl'>>,
      photoFile?: File | null
    ): Promise<boolean> => {
      if (!ensureCanWrite()) return false;
      const target = treeLogs.find((t) => t.id === id);
      if (!target) return false;
      let photoUrl = updates.photoUrl ?? target.photoUrl;
      if (photoFile && !isDemoMode && user) {
        try {
          photoUrl = await uploadTreePhoto(user.uid, photoFile);
        } catch {
          showToast('Could not upload new photo; saving text updates.', 'info');
        }
      }
      const nowIso = new Date().toISOString();
      const clean = {
        survivalStatus: updates.survivalStatus ?? target.survivalStatus,
        growthNotes: clampStr(updates.growthNotes ?? target.growthNotes, FIELD_LIMITS.growthNotesMax),
        count: Math.round(clampNum(updates.count ?? target.count, 1, 100000)),
        organization: clampStr(updates.organization ?? target.organization, FIELD_LIMITS.organizationMax),
        location: clampStr(updates.location ?? target.location, FIELD_LIMITS.treeLocationMax),
        photoUrl: photoUrl && photoUrl.startsWith('https://') ? photoUrl.slice(0, FIELD_LIMITS.photoUrlMax) : target.photoUrl,
      };
      if (isDemoMode) {
        const next = treeLogs.map((t) => (t.id === id ? { ...t, ...clean, updatedAt: nowIso } : t));
        setTreeLogs(next);
        syncDemoState({ treeLogs: next });
        showToast('Tree maintenance record updated.');
        return true;
      }
      if (!db) return false;
      try {
        await updateDoc(doc(db, 'treeLogs', id), {
          ...clean,
          updatedAt: serverTimestamp(),
        });
        setTreeLogs((prev) => prev.map((t) => (t.id === id ? { ...t, ...clean, updatedAt: nowIso } : t)));
        showToast('Tree maintenance record updated.');
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `treeLogs/${id}`);
        return false;
      }
    },
    [isDemoMode, showToast, syncDemoState, treeLogs, user]
  );

  const deleteTreeLog = useCallback(
    async (id: string): Promise<boolean> => {
      if (!ensureCanWrite()) return false;
      if (isDemoMode) {
        const next = treeLogs.filter((t) => t.id !== id);
        setTreeLogs(next);
        syncDemoState({ treeLogs: next });
        showToast('Tree entry deleted.', 'info');
        return true;
      }
      if (!db) return false;
      try {
        await deleteDoc(doc(db, 'treeLogs', id));
        setTreeLogs((prev) => prev.filter((t) => t.id !== id));
        showToast('Tree entry deleted.', 'info');
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `treeLogs/${id}`);
        return false;
      }
    },
    [isDemoMode, showToast, syncDemoState, treeLogs]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      page,
      navigate,
      authReady,
      user,
      isDemoMode,
      isEmailVerified,
      dataLoading,
      toast,
      showToast,
      clearToast,
      profile,
      carbonRecords,
      customFactors,
      ecoActivities,
      userGoals,
      treeLogs,
      signInWithGoogle,
      signInWithEmail,
      registerWithEmail,
      sendResetEmail,
      resendVerification,
      refreshVerificationStatus,
      enterDemoMode,
      resetDemoData,
      logout,
      saveProfile,
      saveCarbonRecord,
      deleteCarbonRecord,
      addCustomFactor,
      deleteCustomFactor,
      completeEcoActivity,
      removeEcoActivity,
      addGoal,
      updateGoal,
      deleteGoal,
      addTreeLog,
      updateTreeLog,
      deleteTreeLog,
    }),
    [
      addCustomFactor,
      addGoal,
      addTreeLog,
      authReady,
      carbonRecords,
      clearToast,
      completeEcoActivity,
      customFactors,
      dataLoading,
      deleteCarbonRecord,
      deleteCustomFactor,
      deleteGoal,
      deleteTreeLog,
      ecoActivities,
      enterDemoMode,
      isDemoMode,
      isEmailVerified,
      logout,
      navigate,
      page,
      profile,
      refreshVerificationStatus,
      registerWithEmail,
      removeEcoActivity,
      resendVerification,
      resetDemoData,
      saveCarbonRecord,
      saveProfile,
      sendResetEmail,
      showToast,
      signInWithEmail,
      signInWithGoogle,
      toast,
      treeLogs,
      updateGoal,
      updateTreeLog,
      user,
      userGoals,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

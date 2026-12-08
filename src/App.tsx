import {User, onAuthStateChanged, signOut} from 'firebase/auth';
import {Loader2} from 'lucide-react';
import {useCallback, useEffect, useMemo, useState} from 'react';
import {GeneratingLoadingPage} from './components/GeneratingLoadingPage';
import {GeneratorCard} from './components/GeneratorCard';
import {Header} from './components/Header';
import {LoginGatePage} from './components/LoginGatePage';
import {MenuDrawer} from './components/MenuDrawer';
import {ResultsPage} from './components/ResultsPage';
import {
  SocialChannelId,
  SocialUnlockPage,
  SocialUnlockState,
} from './components/SocialUnlockPage';
import {
  getAllPhones,
  getDeviceById,
  loadExpandablePhoneCatalog,
} from './data/phones';
import {generateSensitivityResult} from './engines/sensitivityEngine';
import {auth} from './firebase';
import {
  deleteProfileFromFirestore,
  sanitizeFirestoreProfileId,
  saveProfileToFirestore,
  subscribeUserSavedProfiles,
  syncGoogleUserProfile,
} from './services/firestoreProfileService';
import {
  clearAllStoredData,
  deleteSavedProfile,
  loadLastResult,
  loadLastSelection,
  loadSavedProfiles,
  saveLastResult,
  saveLastSelection,
  saveProfile,
} from './services/storageService';
import {
  BrandName,
  DevicePlatform,
  GameEdition,
  PhoneDevice,
  SavedProfile,
  SensitivityResult,
} from './types/sensitivity';

type PageView = 'generator' | 'unlock' | 'loading' | 'results';

export default function App() {
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);

  const [catalog, setCatalog] = useState<PhoneDevice[]>(() => getAllPhones());

  const initialSelection = useMemo(() => loadLastSelection(), []);
  const [platform, setPlatform] = useState<DevicePlatform>(initialSelection.platform);
  const [selectedBrand, setSelectedBrand] = useState<BrandName | null>(() => {
    if (initialSelection.platform === 'iPhone') return 'Apple / iPhone';
    return initialSelection.brand;
  });
  const [selectedDevice, setSelectedDevice] = useState<PhoneDevice | null>(() =>
    getDeviceById(initialSelection.deviceId, getAllPhones())
  );
  const [selectedGame, setSelectedGame] = useState<GameEdition | null>(
    initialSelection.gameEdition
  );

  const [pageView, setPageView] = useState<PageView>('generator');
  const [calibrationPass, setCalibrationPass] = useState(0);
  const [activeResult, setActiveResult] = useState<SensitivityResult | null>(() =>
    loadLastResult()
  );
  const [savedProfiles, setSavedProfiles] = useState<SavedProfile[]>(() => loadSavedProfiles());
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [socialUnlockState, setSocialUnlockState] = useState<SocialUnlockState>({
    youtube: false,
    instagram: false,
    telegram: false,
  });

  const performAutoLogout = useCallback(() => {
    setIsMenuOpen(false);
    setPageView('generator');
    setSocialUnlockState({youtube: false, instagram: false, telegram: false});
    setAuthUser(null);
    void signOut(auth).catch(() => {
      // Best-effort cleanup during unload/offline transitions
    });
  }, []);

  // Listen to Firebase Auth state (gates entire app behind Google Sign-In)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user && typeof navigator !== 'undefined' && !navigator.onLine) {
        performAutoLogout();
        setIsAuthReady(true);
        return;
      }
      setAuthUser(user);
      setIsAuthReady(true);
      if (user) {
        syncGoogleUserProfile(user).catch(() => {
          // Handled via handleFirestoreError logging
        });
      }
    });
    return () => unsubscribe();
  }, [performAutoLogout]);

  // Auto-logout when user goes offline, leaves the website (back/tab close), or restores from bfcache
  useEffect(() => {
    const handleOffline = () => {
      if (auth.currentUser) {
        performAutoLogout();
      }
    };

    const handlePageHide = () => {
      if (auth.currentUser) {
        performAutoLogout();
      }
    };

    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted && auth.currentUser) {
        performAutoLogout();
      }
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('pagehide', handlePageHide);
    window.addEventListener('beforeunload', handlePageHide);
    window.addEventListener('pageshow', handlePageShow);

    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('pagehide', handlePageHide);
      window.removeEventListener('beforeunload', handlePageHide);
      window.removeEventListener('pageshow', handlePageShow);
    };
  }, [performAutoLogout]);

  // Subscribe to user's Firestore saved profiles only when authenticated
  useEffect(() => {
    if (!isAuthReady || !authUser) {
      return;
    }

    const unsubscribe = subscribeUserSavedProfiles(
      authUser.uid,
      catalog,
      (cloudProfiles) => {
        if (cloudProfiles.length > 0) {
          setSavedProfiles(cloudProfiles);
        }
      },
      () => {
        // Ignore transient offline errors; localStorage cache still available
      }
    );

    return () => unsubscribe();
  }, [isAuthReady, authUser, catalog]);

  // Load any runtime additions from /data/phones-extra.json without rebuilding UI
  useEffect(() => {
    let active = true;
    loadExpandablePhoneCatalog().then((updatedCatalog) => {
      if (!active) return;
      setCatalog(updatedCatalog);
      if (initialSelection.deviceId && !selectedDevice) {
        const matched = getDeviceById(initialSelection.deviceId, updatedCatalog);
        if (matched) setSelectedDevice(matched);
      }
    });
    return () => {
      active = false;
    };
  }, [initialSelection.deviceId, selectedDevice]);

  // Persist user's current selection in localStorage
  useEffect(() => {
    saveLastSelection({
      platform,
      brand: selectedBrand,
      deviceId: selectedDevice?.id ?? null,
      gameEdition: selectedGame,
    });
  }, [platform, selectedBrand, selectedDevice, selectedGame]);

  const scrollToTop = useCallback(() => {
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, []);

  const handleSelectPlatform = (nextPlatform: DevicePlatform) => {
    setValidationError(null);
    setPlatform(nextPlatform);

    if (nextPlatform === 'iPhone') {
      setSelectedBrand('Apple / iPhone');
      if (selectedDevice && selectedDevice.operating_system !== 'iOS') {
        setSelectedDevice(null);
      }
    } else {
      if (selectedBrand === 'Apple / iPhone') {
        setSelectedBrand(null);
        setSelectedDevice(null);
      } else if (selectedDevice && selectedDevice.operating_system !== 'Android') {
        setSelectedDevice(null);
      }
    }
  };

  const handleSelectBrand = (nextBrand: BrandName | null) => {
    setValidationError(null);
    if (nextBrand !== selectedBrand) {
      setSelectedDevice(null);
    }
    setSelectedBrand(nextBrand);
  };

  const handleSelectDevice = (nextDevice: PhoneDevice | null) => {
    setValidationError(null);
    setSelectedDevice(nextDevice);
    if (nextDevice) {
      setSelectedBrand(nextDevice.brand);
    }
  };

  const handleSelectGame = (nextGame: GameEdition) => {
    setValidationError(null);
    setSelectedGame(nextGame);
  };

  const handleGenerate = () => {
    if (platform !== 'Android' && platform !== 'iPhone') {
      setValidationError('Please select Android or iPhone.');
      return;
    }
    if (!selectedBrand) {
      setValidationError('Please select your phone brand in Select Your Device.');
      return;
    }
    if (!selectedDevice) {
      setValidationError('Please choose your phone model in Select Your Model.');
      return;
    }
    if (!selectedGame) {
      setValidationError('Please choose Free Fire India or Free Fire MAX.');
      return;
    }

    setValidationError(null);
    setPageView('unlock');
    scrollToTop();
  };

  const handleMarkChannelCompleted = (channel: SocialChannelId) => {
    setSocialUnlockState((prev) => ({
      ...prev,
      [channel]: true,
    }));
  };

  const handleUnlockContinue = () => {
    if (
      !selectedDevice ||
      !selectedGame ||
      !socialUnlockState.youtube ||
      !socialUnlockState.instagram ||
      !socialUnlockState.telegram
    ) {
      return;
    }

    const result = generateSensitivityResult({
      device: selectedDevice,
      gameEdition: selectedGame,
      calibrationPass: 0,
    });

    setCalibrationPass(0);
    setActiveResult(result);
    saveLastResult(result);
    setSavedProfiles(saveProfile(result));
    if (authUser) {
      saveProfileToFirestore(authUser.uid, result).catch(() => {
        // Local profile remains available if network fails
      });
    }
    setPageView('loading');
    scrollToTop();
  };

  const handleGenerateAgain = () => {
    if (!activeResult) return;
    const nextPass = (calibrationPass + 1) % 3;
    const updated = generateSensitivityResult({
      device: activeResult.device,
      gameEdition: activeResult.gameEdition,
      calibrationPass: nextPass,
    });
    setCalibrationPass(nextPass);
    setActiveResult(updated);
    saveLastResult(updated);
    setSavedProfiles(saveProfile(updated));
    if (authUser) {
      saveProfileToFirestore(authUser.uid, updated).catch(() => {
        // Local profile remains available if network fails
      });
    }
    setPageView('loading');
    scrollToTop();
  };

  const handleLoadingComplete = useCallback(() => {
    setPageView('results');
    scrollToTop();
  }, [scrollToTop]);

  const handleOpenSavedProfile = (profile: SavedProfile) => {
    const nextPlatform: DevicePlatform =
      profile.result.device.operating_system === 'iOS' ? 'iPhone' : 'Android';
    setPlatform(nextPlatform);
    setSelectedBrand(profile.brand);
    setSelectedDevice(profile.result.device);
    setSelectedGame(profile.gameEdition);
    setCalibrationPass(0);
    setActiveResult(profile.result);
    saveLastResult(profile.result);
    setPageView('results');
    scrollToTop();
  };

  const handleDeleteSaved = (profileId: string) => {
    const target = savedProfiles.find((p) => p.id === profileId);
    setSavedProfiles(deleteSavedProfile(profileId));
    if (authUser) {
      const firestoreDocId = target
        ? sanitizeFirestoreProfileId(target.deviceId, target.gameEdition)
        : profileId;
      deleteProfileFromFirestore(authUser.uid, firestoreDocId).catch(() => {
        // Ignore deletion failure when offline
      });
    }
  };

  const handleClearAll = () => {
    clearAllStoredData();
    setPlatform('Android');
    setSelectedBrand(null);
    setSelectedDevice(null);
    setSelectedGame(null);
    setActiveResult(null);
    setSavedProfiles([]);
    setCalibrationPass(0);
    setValidationError(null);
    setSocialUnlockState({youtube: false, instagram: false, telegram: false});
    setPageView('generator');
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setPageView('generator');
  };

  if (!isAuthReady) {
    return (
      <div className="ump-backdrop min-h-screen flex items-center justify-center px-4">
        <div className="ump-glass-card rounded-[28px] px-8 py-7 flex flex-col items-center gap-3 text-center">
          <div className="font-display font-extrabold italic tracking-tight text-2xl leading-none">
            <span className="text-white">UMP </span>
            <span className="text-[#9333ea]">BHAI</span>
          </div>
          <Loader2 className="w-6 h-6 animate-spin text-purple-400" />
          <p className="text-xs text-slate-300">Checking your Google sign-in session...</p>
        </div>
      </div>
    );
  }

  if (!authUser) {
    return <LoginGatePage />;
  }

  return (
    <div className="ump-backdrop min-h-screen flex flex-col relative overflow-x-hidden">
      {/* Diagonal Ambient Light Beams matching reference background */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden -z-10">
        <div className="absolute -top-24 -left-20 w-[420px] h-[560px] rotate-[28deg] bg-gradient-to-b from-purple-600/22 via-indigo-500/10 to-transparent blur-3xl" />
        <div className="absolute -top-28 -right-24 w-[420px] h-[560px] -rotate-[32deg] bg-gradient-to-b from-blue-500/24 via-purple-600/12 to-transparent blur-3xl" />
        <div className="absolute -bottom-32 -right-20 w-[460px] h-[520px] rotate-[30deg] bg-gradient-to-t from-purple-600/25 via-indigo-600/10 to-transparent blur-3xl" />
        <div className="absolute -bottom-28 -left-24 w-[420px] h-[480px] -rotate-[28deg] bg-gradient-to-t from-blue-600/22 via-purple-600/10 to-transparent blur-3xl" />
      </div>

      <Header
        isMenuOpen={isMenuOpen}
        onToggleMenu={() => setIsMenuOpen((prev) => !prev)}
        onLogoClick={() => {
          setPageView('generator');
          scrollToTop();
        }}
      />

      <main className="flex-1 flex flex-col justify-center">
        {pageView === 'generator' && (
          <GeneratorCard
            platform={platform}
            selectedBrand={selectedBrand}
            selectedDevice={selectedDevice}
            selectedGame={selectedGame}
            catalog={catalog}
            validationError={validationError}
            onSelectPlatform={handleSelectPlatform}
            onSelectBrand={handleSelectBrand}
            onSelectDevice={handleSelectDevice}
            onSelectGame={handleSelectGame}
            onGenerate={handleGenerate}
          />
        )}

        {pageView === 'unlock' && selectedDevice && selectedGame && (
          <SocialUnlockPage
            selectedDevice={selectedDevice}
            selectedGame={selectedGame}
            unlockState={socialUnlockState}
            onMarkChannelCompleted={handleMarkChannelCompleted}
            onUnlockContinue={handleUnlockContinue}
            onBack={() => {
              setPageView('generator');
              scrollToTop();
            }}
          />
        )}

        {pageView === 'loading' && activeResult && (
          <GeneratingLoadingPage
            selectedDevice={activeResult.device}
            selectedGame={activeResult.gameEdition}
            onComplete={handleLoadingComplete}
          />
        )}

        {pageView === 'results' && activeResult && (
          <ResultsPage
            result={activeResult}
            calibrationPass={calibrationPass}
            onGenerateAgain={handleGenerateAgain}
            onChangeDevice={() => {
              setPageView('generator');
              scrollToTop();
            }}
            onBack={() => {
              setPageView('generator');
              scrollToTop();
            }}
          />
        )}
      </main>

      <MenuDrawer
        isOpen={isMenuOpen}
        user={authUser}
        savedProfiles={savedProfiles}
        onClose={() => setIsMenuOpen(false)}
        onGoToGenerator={() => {
          setPageView('generator');
          scrollToTop();
        }}
        onOpenSavedProfile={handleOpenSavedProfile}
        onDeleteSavedProfile={handleDeleteSaved}
        onClearAll={handleClearAll}
        onSignOut={handleSignOut}
      />
    </div>
  );
}

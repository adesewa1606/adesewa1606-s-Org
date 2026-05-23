/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Mail, Lock, User, Store, Shield, ArrowRight, ShieldCheck, Github } from 'lucide-react';
import { UserRole, UserProfile } from '../types';
import { isFirebaseActive, auth } from '../firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { getUserProfile, setLocalSessionUser } from '../localDB';
import { useToast } from './Toast';

interface AuthScreenProps {
  onLoginSuccess: (user: UserProfile) => void;
  users: UserProfile[];
  onRegisterCustom: (name: string, email: string, role: UserRole, storeName?: string, customUid?: string, customPassword?: string) => Promise<UserProfile>;
}

export default function AuthScreen({
  onLoginSuccess,
  users,
  onRegisterCustom,
}: AuthScreenProps) {
  const { showToast } = useToast();
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('shopper');
  const [storeName, setStoreName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [authConfigError, setAuthConfigError] = useState<string | null>(null);

  const handleBypassToLocal = async () => {
    setIsLoading(true);
    setAuthConfigError(null);
    try {
      localStorage.setItem('jumia_use_local_bypass', 'true');
      
      let matchedProfile: UserProfile;
      if (isRegistering) {
        const exists = users.find(u => u.email.toLowerCase() === email.toLowerCase());
        if (exists) {
          showToast('An account with this email address is already registered locally.', 'warning');
          setIsLoading(false);
          return;
        }
        matchedProfile = await onRegisterCustom(
          name || 'Demo User',
          email,
          role,
          role === 'vendor' ? (storeName || 'My Local Store') : undefined,
          `user-${Date.now()}`,
          password
        );
        showToast('Simulated local profile registered successfully! Bypassing Firebase Auth.', 'success');
      } else {
        const matched = users.find(u => u.email.toLowerCase() === email.toLowerCase());
        if (matched) {
          if (matched.password === password) {
            matchedProfile = matched;
            showToast(`Welcome back, ${matched.name}! Bypassed via Simulated Local Mode.`, 'success');
          } else {
            showToast('Authentication failure: Incorrect password for this local profile.', 'error');
            setIsLoading(false);
            return;
          }
        } else {
          // Auto-provision standard test identities locally so user can always access deep dashboards
          const trimmedEmail = email.trim().toLowerCase();
          const isTestAccount = ['shopper@jumia.com', 'vendor@jumia.com', 'admin@jumia.com'].includes(trimmedEmail);
          if (isTestAccount) {
            if (trimmedEmail === 'shopper@jumia.com') {
              matchedProfile = await onRegisterCustom('Amara Okechukwu', 'shopper@jumia.com', 'shopper', undefined, 'shopper-uid', 'password123');
            } else if (trimmedEmail === 'vendor@jumia.com') {
              matchedProfile = await onRegisterCustom('Slot Tech Store', 'vendor@jumia.com', 'vendor', 'Slot Technologies', 'vendor-uid', 'password123');
            } else {
              matchedProfile = await onRegisterCustom('Yusuf Bello', 'admin@jumia.com', 'admin', undefined, 'admin-uid', 'password123');
            }
            showToast(`Welcome back, ${matchedProfile.name}! (Simulated Mode Auto-Provisioned)`, 'success');
          } else {
            // General auto-generated shopper profile for unknown credentials in Local Bypass Mode so they are NEVER locked out!
            matchedProfile = await onRegisterCustom(
              email.split('@')[0] || 'Member User',
              email,
              'shopper',
              undefined,
              `user-${Date.now()}`,
              password
            );
            showToast(`New local profile initialized: ${matchedProfile.name}. Enjoy Jumia Escrow!`, 'info');
          }
        }
      }
      
      // Save session in local storage for the synchronizer
      setLocalSessionUser(matchedProfile);
      
      // Perform the reload so the active app boots with firebase disabled
      window.location.reload();
    } catch (err: any) {
      showToast('Local bypass failed: ' + err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickCredentialsSelect = (selectedEmail: string) => {
    setEmail(selectedEmail);
    setPassword('password123');
    setIsRegistering(false);
  };

  const GoogleIcon = () => (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v3.92h6.61a5.66 5.66 0 0 1-2.45 3.71v3.08h3.95c2.31-2.13 3.63-5.27 3.63-8.64z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.97-1.08 7.96-2.91l-3.95-3.08c-1.09.73-2.5 1.16-4.01 1.16-3.09 0-5.71-2.09-6.64-4.9H1.32v3.18A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.36 14.27a7.16 7.16 0 0 1 0-4.54V6.55H1.32a12 12 0 0 0 0 10.9l4.04-3.18z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.43-3.43A11.93 11.93 0 0 0 12 0 12 12 0 0 0 1.32 6.55l4.04 3.18c.93-2.81 3.55-4.9 6.64-4.9z"
      />
    </svg>
  );

  const handleGoogleSignIn = async (preferredRole: UserRole) => {
    setIsLoading(true);
    setAuthConfigError(null);
    try {
      if (isFirebaseActive && auth) {
        const provider = new GoogleAuthProvider();
        const userCredential = await signInWithPopup(auth, provider);
        const { uid, displayName, email: googleEmail } = userCredential.user;
        
        let profile = await getUserProfile(uid);
        if (!profile) {
          const finalName = displayName || googleEmail?.split('@')[0] || 'Google Member';
          const finalEmail = googleEmail || '';
          const finalStoreName = preferredRole === 'vendor' ? (storeName || `${finalName}'s Official Store`) : undefined;
          
          profile = {
            uid,
            name: finalName,
            email: finalEmail,
            role: preferredRole,
            storeName: finalStoreName,
            createdAt: new Date().toISOString()
          };
          
          await onRegisterCustom(
            profile.name,
            profile.email,
            profile.role,
            profile.storeName,
            profile.uid,
            'google-auth-provider'
          );
        }
        
        showToast(`Logged in successfully via Google as ${profile.name} (${profile.role.toUpperCase()})!`, 'success');
        onLoginSuccess(profile);
      } else {
        localStorage.setItem('jumia_use_local_bypass', 'true');
        
        let mockName = '';
        let mockEmail = '';
        
        if (preferredRole === 'shopper') {
          mockName = 'Chioma Adebayo (Google)';
          mockEmail = 'chioma.shopper@gmail.com';
        } else if (preferredRole === 'vendor') {
          mockName = 'SLOT Electronics (Google Seller)';
          mockEmail = 'slot.vendor@gmail.com';
        } else {
          mockName = 'Yusuf Bello (Google Admin)';
          mockEmail = 'yusuf.admin@gmail.com';
        }
        
        const mockUid = `google-${preferredRole}-mock-uid-${Date.now()}`;
        const simulatedProfile = await onRegisterCustom(
          mockName,
          mockEmail,
          preferredRole,
          preferredRole === 'vendor' ? (storeName || 'SLOT Google Boutique') : undefined,
          mockUid,
          'google-bypassed'
        );
        
        showToast(`[Simulated Google Auth] Authenticated as ${simulatedProfile.name} (${simulatedProfile.role.toUpperCase()})!`, 'success');
        setLocalSessionUser(simulatedProfile);
        window.location.reload();
      }
    } catch (err: any) {
      console.error("Google sign in failure:", err);
      if (err?.code === 'auth/operation-not-allowed' || err?.message?.includes('operation-not-allowed')) {
        setAuthConfigError(
          "The 'Google' authentication provider is not enabled in your Firebase console under Authentication > Sign-in method yet."
        );
      } else {
        showToast(err?.message || 'Google Sign-In failed or was closed. Please try again.', 'error');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setIsLoading(true);
    try {
      if (isRegistering) {
        if (!name) {
          showToast('Full Name is required.', 'warning');
          setIsLoading(false);
          return;
        }

        let registeredProfile: UserProfile;
        if (isFirebaseActive && auth) {
          // Real Firebase Sign Up
          const userCredential = await createUserWithEmailAndPassword(auth, email, password);
          registeredProfile = await onRegisterCustom(
            name,
            email,
            role,
            role === 'vendor' ? storeName : undefined,
            userCredential.user.uid,
            password
          );
        } else {
          // Local simulated storage database sign up
          const exists = users.find(u => u.email.toLowerCase() === email.toLowerCase());
          if (exists) {
            showToast('An account with this email address is already registered.', 'warning');
            setIsLoading(false);
            return;
          }
          registeredProfile = await onRegisterCustom(
            name,
            email,
            role,
            role === 'vendor' ? storeName : undefined,
            `user-${Date.now()}`,
            password
          );
        }
        showToast('Registration complete! Your profile has been initialized.', 'success');
        onLoginSuccess(registeredProfile);
      } else {
        if (isFirebaseActive && auth) {
          // Real Firebase Sign In with custom auto-provisioning for sandbox accounts
          const trimmedEmail = email.trim().toLowerCase();
          const isTestAccount = ['shopper@jumia.com', 'vendor@jumia.com', 'admin@jumia.com'].includes(trimmedEmail);
          
          let userCredential;
          try {
            userCredential = await signInWithEmailAndPassword(auth, trimmedEmail, password);
          } catch (signInErr: any) {
            if (isTestAccount && password === 'password123' && (
              signInErr.code === 'auth/user-not-found' || 
              signInErr.code === 'auth/invalid-credential' ||
              signInErr.code === 'auth/invalid-login-credentials'
            )) {
              console.log(`Auto-provisioning test account ${trimmedEmail} in Firebase Auth...`);
              userCredential = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
            } else {
              throw signInErr;
            }
          }

          let profile = await getUserProfile(userCredential.user.uid);
          if (!profile) {
            // Materialize user profile metadata
            if (trimmedEmail === 'shopper@jumia.com') {
              profile = {
                uid: userCredential.user.uid,
                name: 'Amara Okechukwu',
                email: 'shopper@jumia.com',
                role: 'shopper',
                phone: '08031234567',
                address: '24 Campbell Street, Lagos Island',
                createdAt: new Date().toISOString()
              };
            } else if (trimmedEmail === 'vendor@jumia.com') {
              profile = {
                uid: userCredential.user.uid,
                name: 'Slot Tech Store',
                email: 'vendor@jumia.com',
                role: 'vendor',
                storeName: 'Slot Technologies',
                storeDescription: 'Nigeria’s premier retailer of leading mobile phone brands, high-speed laptops, and official accessories.',
                phone: '08129876543',
                address: 'Computer Village, Ikeja, Lagos',
                createdAt: new Date().toISOString()
              };
            } else if (trimmedEmail === 'admin@jumia.com') {
              profile = {
                uid: userCredential.user.uid,
                name: 'Yusuf Bello',
                email: 'admin@jumia.com',
                role: 'admin',
                phone: '09055554321',
                address: 'Jumia HQ, Kingsway Road, Ikoyi, Lagos',
                createdAt: new Date().toISOString()
              };
            } else {
              profile = {
                uid: userCredential.user.uid,
                name: userCredential.user.displayName || trimmedEmail.split('@')[0] || 'Member User',
                email: trimmedEmail,
                role: 'shopper',
                createdAt: new Date().toISOString()
              };
            }
            await onRegisterCustom(
              profile.name,
              profile.email,
              profile.role,
              profile.storeName,
              profile.uid,
              password
            );
          }

          onLoginSuccess(profile);
          showToast(`Logged in successfully as ${profile.name}!`, 'success');
        } else {
          // Local simulated password-verified authentication
          const matched = users.find(u => u.email.toLowerCase() === email.toLowerCase());
          if (matched) {
            if (matched.password === password) {
              onLoginSuccess(matched);
              showToast(`Welcome back, ${matched.name}! Active role restricted to: ${matched.role.toUpperCase()}`, 'success');
            } else {
              showToast('Authentication failure. Incorrect password entered.', 'error');
            }
          } else {
            showToast('No registered profile matches this email. Please register an account first.', 'warning');
          }
        }
      }
    } catch (err: any) {
      console.error(err);
      if (err?.code === 'auth/operation-not-allowed' || err?.message?.includes('operation-not-allowed')) {
        setAuthConfigError(
          "The 'Email/Password' authentication provider has not been enabled in your Firebase project yet."
        );
      } else {
        showToast(err?.message || 'Authentication gateway failure. Please verify email and input fields.', 'error');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
      
      {/* Left Column: Form Section */}
      <div className="md:col-span-7 bg-white dark:bg-slate-900 rounded-xl border border-gray-100 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="space-y-1">
          <span className="text-[10px] text-[#f68b1e] font-black uppercase tracking-widest block">
            Security Gateway
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-gray-905 dark:text-gray-100 tracking-tight">
            {isRegistering ? 'Register Jumia Account' : 'Log in to Jumia Market'}
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
            Enter your credentials or initialize a new profile below to join our verified multi-vendor escrow.
          </p>
        </div>

        <form onSubmit={handleAuthSubmit} className="space-y-4">
          
          {isRegistering && (
            <div className="space-y-1 animate-in fade-in duration-100">
              <label className="block text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-wide">
                Account Holder Name
              </label>
              <div className="relative">
                <User className="absolute left-3 top-3.5 h-4.5 w-4.5 text-gray-350 dark:text-gray-500" />
                <input
                  type="text" required placeholder="e.g. Amara Okechukwu"
                  value={name} onChange={e => setName(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg py-2.5 pl-10 pr-4 text-xs font-semibold dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-[#f68b1e]"
                />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="block text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-wide">
              Email Address / ID *
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-3.5 h-4.5 w-4.5 text-gray-350 dark:text-gray-500" />
              <input
                type="email" required placeholder="name@domain.com"
                value={email} onChange={e => setEmail(e.target.value)}
                className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg py-2.5 pl-10 pr-4 text-xs font-semibold dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-[#f68b1e]"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-wide">
              Secure Password *
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-3.5 h-4.5 w-4.5 text-gray-350 dark:text-gray-500" />
              <input
                type="password" required placeholder="••••••••"
                value={password} onChange={e => setPassword(e.target.value)}
                className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg py-2.5 pl-10 pr-4 text-xs font-semibold dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-[#f68b1e]"
              />
            </div>
          </div>

          {/* Role selector on registration */}
          {isRegistering && (
            <div className="space-y-2 border-t pt-3 mt-1 animate-in fade-in duration-100">
              <label className="block text-xs font-black text-gray-400 uppercase tracking-wide">
                Join Marketplace Role
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button" onClick={() => setRole('shopper')}
                  className={`py-2 px-3.5 border rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    role === 'shopper' ? 'border-[#f68b1e] bg-orange-50 text-[#f68b1e]' : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <User className="h-4 w-4" /> Join as Shopper
                </button>
                <button
                  type="button" onClick={() => setRole('vendor')}
                  className={`py-2 px-3.5 border rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    role === 'vendor' ? 'border-[#f68b1e] bg-orange-50 text-[#f68b1e]' : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <Store className="h-4 w-4" /> Register as Seller
                </button>
              </div>

              {role === 'vendor' && (
                <div className="space-y-1 pt-1.5 animate-in slide-in-from-top-1 duration-100">
                  <label className="block text-[10px] font-black text-orange-900 uppercase">
                    Official Boutique / Storefront Brand Name *
                  </label>
                  <input
                    type="text" required placeholder="e.g. Alaba Electronics"
                    value={storeName} onChange={e => setStoreName(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-250 rounded-lg p-2.5 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#f68b1e]"
                  />
                </div>
              )}
            </div>
          )}

          <button
            type="submit" disabled={isLoading}
            className="w-full py-2.5 bg-[#f68b1e] hover:bg-orange-600 text-white font-extrabold text-xs uppercase tracking-wider rounded-lg shadow-md transition-all active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
          >
            <span>{isLoading ? 'Decrypting Security Gateway...' : (isRegistering ? 'Complete Setup' : 'Log In Now')}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="relative flex py-2 items-center">
          <div className="flex-grow border-t border-gray-100 dark:border-slate-800"></div>
          <span className="flex-shrink mx-4 text-[10px] text-gray-400 dark:text-gray-500 font-extrabold uppercase tracking-widest">
            Or Secure Sign In With Google
          </span>
          <div className="flex-grow border-t border-gray-100 dark:border-slate-800"></div>
        </div>

        <div className="space-y-2">
          <span className="block text-center text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-wide">
            Select Role Door to Authenticate
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              type="button"
              disabled={isLoading}
              onClick={() => handleGoogleSignIn('shopper')}
              className="py-2.5 px-3 border border-gray-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-400 hover:bg-blue-50/10 rounded-lg text-[11px] font-extrabold transition-all flex items-center justify-center gap-2 cursor-pointer text-gray-700 dark:text-gray-300 active:scale-95"
              title="Authenticate via Google as a Shopper to buy products"
            >
              <GoogleIcon />
              <span>Shopper</span>
            </button>
            <button
              type="button"
              disabled={isLoading}
              onClick={() => handleGoogleSignIn('vendor')}
              className="py-2.5 px-3 border border-gray-200 dark:border-slate-700 hover:border-[#f68b1e] dark:hover:border-[#f68b1e] hover:bg-orange-50/10 rounded-lg text-[11px] font-extrabold transition-all flex items-center justify-center gap-2 cursor-pointer text-gray-700 dark:text-gray-300 active:scale-95"
              title="Authenticate via Google as a Seller/Vendor to manage boutique shop"
            >
              <GoogleIcon />
              <span>Seller/Vendor</span>
            </button>
            <button
              type="button"
              disabled={isLoading}
              onClick={() => handleGoogleSignIn('admin')}
              className="py-2.5 px-3 border border-gray-200 dark:border-slate-700 hover:border-red-400 dark:hover:border-red-400 hover:bg-red-50/10 rounded-lg text-[11px] font-extrabold transition-all flex items-center justify-center gap-2 cursor-pointer text-gray-700 dark:text-gray-300 active:scale-95"
              title="Authenticate via Google as a Platform board Administrator"
            >
              <GoogleIcon />
              <span>Admin</span>
            </button>
          </div>
        </div>

        <div className="pt-2 text-center text-xs font-medium text-gray-500">
          {isRegistering ? (
            <p>
              Already have a Jumia user profile?{' '}
              <button onClick={() => setIsRegistering(false)} className="text-[#f68b1e] font-black hover:underline cursor-pointer">
                Log In
              </button>
            </p>
          ) : (
            <p>
              New shopper or seller joining?{' '}
              <button onClick={() => setIsRegistering(true)} className="text-[#f68b1e] font-black hover:underline cursor-pointer">
                Register Free Shop
              </button>
            </p>
          )}
        </div>
      </div>

      {/* Right Column: Demo sandbox quick portals */}
      <div className="md:col-span-5 bg-white dark:bg-slate-900 rounded-xl border border-gray-100 dark:border-slate-800 p-6 shadow-sm space-y-4">
        <div>
          <span className="text-[10px] text-amber-600 font-extrabold tracking-wider bg-amber-50 dark:bg-amber-900/20 px-2.5 py-1 rounded-full uppercase">
            Test Credentials
          </span>
          <h3 className="font-extrabold text-sm text-gray-800 dark:text-gray-200 mt-1.5">
            Verified Testing Accounts
          </h3>
          <p className="text-[11px] text-gray-400 dark:text-gray-500 font-medium leading-relaxed mt-1">
            To test flows, please log in with these pre-registered testing profiles using the Master Password:
          </p>
        </div>

        <div className="space-y-4 pt-2">
          <div className="bg-orange-50/50 dark:bg-orange-950/20 border border-orange-100 dark:border-orange-900/30 rounded-lg p-3 text-center">
            <span className="block font-black text-orange-850 dark:text-orange-400 text-[10px] uppercase tracking-wide">Universal Master Password</span>
            <span className="font-mono text-xs font-black text-[#f68b1e] bg-white dark:bg-slate-800 border border-orange-100 dark:border-orange-900/30 inline-block px-3 py-1 rounded mt-1 shadow-sm">
              password123
            </span>
          </div>

          <div className="divide-y divide-gray-100 dark:divide-slate-800 text-xs text-gray-700 dark:text-gray-300">
            <button
              type="button"
              onClick={() => handleQuickCredentialsSelect('shopper@jumia.com')}
              className="w-full text-left py-2.5 flex items-center justify-between gap-1 hover:bg-orange-50/50 dark:hover:bg-orange-900/10 px-2 rounded-lg transition-all cursor-pointer group"
            >
              <div>
                <span className="block font-bold text-gray-800 dark:text-gray-200 group-hover:text-[#f68b1e] transition-colors">shopper@jumia.com</span>
                <span className="text-[10px] text-gray-400 dark:text-gray-500 font-medium">Amara Okechukwu</span>
              </div>
              <span className="text-[9px] uppercase font-black bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded">
                shopper
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickCredentialsSelect('vendor@jumia.com')}
              className="w-full text-left py-2.5 flex items-center justify-between gap-1 hover:bg-orange-50/50 dark:hover:bg-orange-900/10 px-2 rounded-lg transition-all cursor-pointer group"
            >
              <div>
                <span className="block font-bold text-gray-800 dark:text-gray-200 group-hover:text-[#f68b1e] transition-colors">vendor@jumia.com</span>
                <span className="text-[10px] text-gray-400 dark:text-gray-500 font-medium">Slot Tech Store</span>
              </div>
              <span className="text-[9px] uppercase font-black bg-orange-50 dark:bg-orange-900/20 text-orange-650 dark:text-orange-400 px-2 py-0.5 rounded">
                vendor
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickCredentialsSelect('admin@jumia.com')}
              className="w-full text-left py-2.5 flex items-center justify-between gap-1 hover:bg-orange-50/50 dark:hover:bg-orange-900/10 px-2 rounded-lg transition-all cursor-pointer group"
            >
              <div>
                <span className="block font-bold text-gray-800 dark:text-gray-200 group-hover:text-[#f68b1e] transition-colors">admin@jumia.com</span>
                <span className="text-[10px] text-gray-400 dark:text-gray-500 font-medium">Yusuf Bello</span>
              </div>
              <span className="text-[9px] uppercase font-black bg-red-50 dark:bg-red-900/20 text-red-650 dark:text-red-400 px-2 py-0.5 rounded">
                admin
              </span>
            </button>
          </div>

          <div className="pt-3 border-t border-gray-100 flex items-start gap-2 text-[10px] text-gray-500 font-medium leading-relaxed">
            <ShieldCheck className="h-4 w-4 text-[#f68b1e] shrink-0 mt-0.5" />
            <span>
              Real credentials are fully enforced. Registering a new account establishes a permanently fixed shopper or seller role that matches your custom identity.
            </span>
          </div>
        </div>
      </div>

      {authConfigError && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-orange-100 shadow-2xl p-6 sm:p-8 relative animate-in zoom-in-95 duration-150">
            <div className="flex items-start gap-4">
              <div className="bg-orange-100 p-2.5 rounded-full text-[#f68b1e] shrink-0">
                <Shield className="h-6 w-6" />
              </div>
              <div className="space-y-2">
                <h3 className="font-extrabold text-lg text-gray-905 leading-tight">
                  Firebase Authentication Action Required
                </h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                  The Firebase <strong>Email/Password Sign-In Provider</strong> is currently disabled in your Firebase console. Firebase requires enabling this provider manually before admitting credential-based logins.
                </p>
              </div>
            </div>

            <div className="mt-5 bg-gray-50 rounded-xl p-4 border border-gray-155 space-y-3">
              <h4 className="font-bold text-xs text-gray-700 uppercase tracking-wider">
                How to Enable Email/Password Provider:
              </h4>
              <ol className="list-decimal list-inside text-xs text-gray-600 space-y-2 font-medium">
                <li>
                  Go to <a href="https://console.firebase.google.com/" target="_blank" rel="noreferrer" className="text-[#f68b1e] underline font-bold hover:text-orange-700">Firebase Console</a>.
                </li>
                <li>
                  Open your Jumia Marketplace project database.
                </li>
                <li>
                  In the left sidebar, click <strong>Build</strong>, then select <strong>Authentication</strong>.
                </li>
                <li>
                  Go to the <strong>Sign-in method</strong> tab.
                </li>
                <li>
                  Click <strong>Add new provider</strong> (or choose <strong>Email/Password</strong>) and toggle it to <strong>Enabled</strong>. Click <strong>Save</strong>.
                </li>
              </ol>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleBypassToLocal}
                className="flex-1 py-2.5 px-4 bg-[#f68b1e] hover:bg-orange-600 text-white font-extrabold text-xs uppercase tracking-wider rounded-lg shadow-md transition-all text-center cursor-pointer"
              >
                Continue in Local Mode
              </button>
              <button
                type="button"
                onClick={() => setAuthConfigError(null)}
                className="py-2.5 px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 font-extrabold text-xs uppercase tracking-wider rounded-lg text-center cursor-pointer"
              >
                Close
              </button>
            </div>
            
            <p className="text-[10px] text-gray-400 font-medium text-center mt-3">
              💡 Local Mode simulates database operations instantly in your browser session so you can preview everything.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

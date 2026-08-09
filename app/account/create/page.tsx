"use client";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FaGoogle, FaApple, FaGithub, FaFacebook, FaEnvelope, FaCheck, FaInfoCircle, FaEye, FaEyeSlash } from "react-icons/fa";

export interface Plan {
  id: string;
  code: string;
  name: string;
  description: string;
  monthlyPrice: number;
  yearlyPrice: number;
  currency: string;
  storageQuota: number;
  mailboxLimit: number;
  features: string[];
  isPublic: boolean;
}

const IosSpinner = ({ className = "w-5 h-5" }) => (
  <svg className={`animate-spin ${className}`} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48 2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48 2.83-2.83" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default function CreateAccount() {
  const router = useRouter();
  const [isLoadingGoogle, setIsLoadingGoogle] = useState(false);
  const [isPageLoading, setIsPageLoading] = useState(false);
  const [showUsernameModal, setShowUsernameModal] = useState(false);
  const [isDomainOpen, setIsDomainOpen] = useState(false);
  const [showPlans, setShowPlans] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");
  const [activePlanIndex, setActivePlanIndex] = useState(0);

  const [plans, setPlans] = useState<Plan[]>([]);

  useEffect(() => {
    // Mock implementation - set mock plans
    const mockPlans: Plan[] = [
      {
        id: 'free',
        code: 'free',
        name: 'Free',
        description: 'Basic email service for personal use',
        monthlyPrice: 0,
        yearlyPrice: 0,
        currency: 'USD',
        storageQuota: 1073741824, // 1GB
        mailboxLimit: 1,
        features: ['1 Email Address', '1GB Storage', 'Basic Support'],
        isPublic: true
      },
      {
        id: 'pro',
        code: 'pro',
        name: 'Pro',
        description: 'Professional email service for individuals',
        monthlyPrice: 9.99,
        yearlyPrice: 99.99,
        currency: 'USD',
        storageQuota: 10737418240, // 10GB
        mailboxLimit: 5,
        features: ['5 Email Addresses', '10GB Storage', 'Priority Support', 'Custom Domain'],
        isPublic: true
      },
      {
        id: 'business',
        code: 'business',
        name: 'Business',
        description: 'Advanced email service for teams',
        monthlyPrice: 29.99,
        yearlyPrice: 299.99,
        currency: 'USD',
        storageQuota: 107374182400, // 100GB
        mailboxLimit: 25,
        features: ['25 Email Addresses', '100GB Storage', '24/7 Support', 'Custom Domain', 'Advanced Security'],
        isPublic: true
      }
    ];
    setPlans(mockPlans);
  }, []);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const validatePassword = (pass: string) => {
    if (!pass) return "";
    if (pass.length < 8) return "Must be at least 8 characters.";
    if (!/[A-Z]/.test(pass)) return "Must contain at least one uppercase letter.";
    if (!/[a-z]/.test(pass)) return "Must contain at least one lowercase letter.";
    if (!/\d/.test(pass)) return "Must contain at least one number.";
    if (!/[@$!%*?&]/.test(pass)) return "Must contain at least one symbol (e.g. @, #, $).";
    return "";
  };
  const [domain, setDomain] = useState("@norestmail.com");
  const [domainsList, setDomainsList] = useState<string[]>([]);

  const [isChecking, setIsChecking] = useState(false);
  const [availabilityMessage, setAvailabilityMessage] = useState("");
  const [isUsernameAvailable, setIsUsernameAvailable] = useState<boolean | null>(null);
  const [pinCode, setPinCode] = useState("");
  const pinInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Fetch domains when modal opens
  useEffect(() => {
    if (showUsernameModal) {
      // Mock implementation - set mock domains
      const mockDomains = ['norestmail.com', 'norest.in'];
      setDomainsList(mockDomains);
      if (!mockDomains.some((d: string) => "@" + d === domain)) {
        setDomain("@" + mockDomains[0]);
      }
    }
  }, [showUsernameModal]);

  // Debounced username check
  useEffect(() => {
    if (!username) {
      setAvailabilityMessage("");
      setIsUsernameAvailable(null);
      return;
    }

    const check = async () => {
      try {
        setIsChecking(true);
        // Mock implementation - simulate username check
        await new Promise(resolve => setTimeout(resolve, 300));
        // For demo, assume username is available if it's not empty
        if (username.length >= 3) {
          setAvailabilityMessage("Username is available!");
          setIsUsernameAvailable(true);
        } else {
          setAvailabilityMessage("Username must be at least 3 characters.");
          setIsUsernameAvailable(false);
        }
      } catch (e) {
        setAvailabilityMessage("Error checking availability.");
        setIsUsernameAvailable(false);
      } finally {
        setIsChecking(false);
      }
    };

    const timeoutId = setTimeout(check, 500);
    return () => clearTimeout(timeoutId);
  }, [username, domain]);

  const handleGoogleClick = () => {
    setIsLoadingGoogle(true);
    setTimeout(() => {
      setIsLoadingGoogle(false);
      setIsPageLoading(true);
      setTimeout(() => {
        setIsPageLoading(false);
        setShowUsernameModal(true);
      }, 3000); // 3 seconds full page loader
    }, 2000); // 2 seconds button loader
  };

  const handleSkipSocial = () => {
    setShowUsernameModal(true);
  };

  const handleCheckAvailability = async () => {
    if (!username || !password || isUsernameAvailable === false) return;
    if (domain === "@norest.in" && pinCode.length !== 8) return;

    // In the new flow, we just check availability (which is already done by the debouncer) 
    // and then show the plans. We do NOT reserve yet.
    if (isUsernameAvailable) {
      setShowPlans(true);
    }
  };

  const handleFinalContinue = async () => {
    if (!selectedPlan) return;
    setIsPageLoading(true);

    try {
      const cleanDomain = domain.replace("@", "");

      if (selectedPlan.monthlyPrice === 0) {
        // Free flow - mock implementation
        await new Promise(resolve => setTimeout(resolve, 1000));

        if (typeof window !== "undefined") {
          localStorage.setItem("reservedUsername", username);
          localStorage.setItem("reservedDomain", cleanDomain);
          localStorage.setItem("registeredPassword", password);
          localStorage.setItem("accessToken", "mock-access-token");
        }
        router.push("/account/create/complete-profile");
      } else {
        // Paid flow
        if (typeof window !== "undefined") {
          localStorage.setItem("pendingUsername", username);
          localStorage.setItem("pendingDomain", cleanDomain);
          localStorage.setItem("pendingPassword", password);
          localStorage.setItem("pendingPlanId", selectedPlan.id);
          localStorage.setItem("pendingBillingCycle", billingCycle);
        }
        router.push(`/account/create/subscription/${selectedPlan.id}/${billingCycle}/pay`);
      }
    } catch (e: any) {
      alert(e.message || "An error occurred");
      setIsPageLoading(false);
    }
  };

  return (
    <>
      {/* 1. Full Page Spinner */}
      {isPageLoading && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/30 backdrop-blur-sm transition-all duration-500">
          <div className="bg-transparent p-5 rounded-[20px] shadow-2xl flex items-center justify-center border border-gray-100">
            <IosSpinner className="w-9 h-9 text-white" />
          </div>
        </div>
      )}


      <div className="flex min-h-screen w-full bg-[#fff] p-2 md:p-6 items-center justify-center font-sans">

        {/* Main Container */}
        <div className="flex w-full max-w-[1440px] h-[calc(100vh-24px)] md:h-[calc(100vh-48px)] bg-white rounded-[32px] overflow-hidden relative">

          {/* Left Pane - Auth Form */}
          <div className="flex w-full lg:w-[45%] flex-col items-center justify-center p-8 md:p-12 relative z-20 bg-white overflow-hidden">

            {/* Blur Overlay when plans are shown but none selected */}
            <AnimatePresence>
              {showPlans && !selectedPlan && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="absolute inset-0 z-[100] bg-white/40 backdrop-blur-[3px]"
                ></motion.div>
              )}
            </AnimatePresence>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="w-full max-w-[380px] flex flex-col items-center text-center"
            >

              {/* Logo */}
              <div className="mb-10 flex items-center justify-center gap-3 text-[22px] font-medium tracking-tight text-gray-900">
                <img
                  src="/logo/logo-01.png"
                  alt="Norest Mail Logo"
                  className="h-7 w-auto object-contain brightness-0"
                />
                Norest Mail
              </div>

              <AnimatePresence mode="wait">
                {!showUsernameModal ? (
                  <motion.div
                    key="step-1"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                    className="w-full flex flex-col items-center"
                  >
                    {/* Heading */}
                    <h1 className="mb-10 text-[28px] md:text-[32px] font-medium leading-[1.2] tracking-tight text-gray-900">
                      One inbox for focused communication, team collaboration, and complete email visibility.
                    </h1>

                    {/* Auth Buttons */}
                    <div className="w-full flex flex-col gap-3">
                      <button
                        onClick={handleSkipSocial}
                        className="cursor-pointer flex w-full items-center justify-center gap-3 rounded-[14px] bg-[#09090b] px-4 py-4 text-[15px] font-medium text-white transition-all hover:bg-black/80"
                      >
                        Create a new email address
                      </button>

                      <button
                        onClick={() => router.push('/account/create/custom-domain')}
                        className="cursor-pointer flex w-full items-center justify-center gap-3 rounded-[14px] bg-white border-2 border-gray-200 px-4 py-4 text-[15px] font-medium text-gray-800 transition-all hover:bg-gray-50 hover:border-gray-300"
                      >
                        Use your own custom domain
                      </button>
                    </div>

                    {/* Footer */}
                    <p className="mt-12 text-[13px] text-gray-500 font-medium leading-relaxed">
                      By continuing, you agree to our<br />
                      <Link href="#" className="text-gray-900 underline underline-offset-2 hover:text-black">Terms of Service</Link> and <Link href="#" className="text-gray-900 underline underline-offset-2 hover:text-black">Privacy Policy.</Link>
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="step-2"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.3 }}
                    className="w-full flex flex-col items-center"
                  >
                    <h1 className="mb-2 text-[28px] md:text-[32px] font-medium leading-[1.2] tracking-tight text-gray-900">
                      Secure your username
                    </h1>
                    <p className="mb-10 text-[14px] text-black font-medium leading-relaxed">
                      Set up your primary Norest Mail address <br />for your first mailbox.
                    </p>

                    <div className="w-full flex flex-col gap-5 text-left">
                      {/* Username Input Row */}
                      <div className="relative z-[70]">
                        <label className="block text-[13px] font-bold text-gray-900 mb-2">Username</label>
                        <div className="flex w-full items-center bg-[#fff] border border-black/5 rounded-[14px] transition-colors h-[52px] focus-within:bg-[#fff]">
                          <input
                            type="text"
                            placeholder="username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className={`w-full h-full bg-transparent font-bold placeholder:font-medium px-4 text-[14px] outline-none placeholder:text-gray-400 transition-colors ${isUsernameAvailable === false ? 'text-red-700' : isUsernameAvailable === true ? 'text-black' : 'text-gray-900'}`}
                          />
                          <div className="relative h-full shrink-0 flex items-center">
                            <div className="h-6 w-[1px] bg-gray-300 mr-1"></div>
                            <button
                              type="button"
                              onClick={() => setIsDomainOpen(!isDomainOpen)}
                              className="cursor-pointer flex items-center gap-2 h-full px-4 text-[14px] font-bold text-black hover:text-gray-600 transition-colors outline-none"
                            >
                              {domain}
                              <motion.svg animate={{ rotate: isDomainOpen ? 180 : 0 }} width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></motion.svg>
                            </button>

                            <AnimatePresence>
                              {isDomainOpen && (
                                <motion.div
                                  initial={{ opacity: 0, y: 5 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  exit={{ opacity: 0, y: 5 }}
                                  className="absolute right-0 top-[calc(100%+8px)] w-[160px] bg-white rounded-none shadow-[0_10px_40px_rgba(0,0,0,0.1)] border border-gray-100 overflow-hidden z-50 p-1.5"
                                >
                                  {domainsList.length > 0 ? (
                                    domainsList.map(d => (
                                      <button
                                        key={d}
                                        type="button"
                                        onClick={() => { setDomain("@" + d); setIsDomainOpen(false); }}
                                        className={`cursor-pointer w-full text-left px-3 py-2.5 rounded-none text-[13px] font-semibold transition-colors ${domain === "@" + d ? "bg-gray-100 text-gray-900" : "text-gray-600 hover:bg-gray-50"}`}
                                      >
                                        @{d}
                                      </button>
                                    ))
                                  ) : (
                                    <div className="px-3 py-2.5 text-[13px] text-gray-400">No domains available</div>
                                  )}
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        </div>
                        <AnimatePresence>
                          {(availabilityMessage || isChecking) && (
                            <motion.div
                              initial={{ opacity: 0, y: -5 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -5 }}
                              className="mt-2.5 flex items-center gap-2"
                            >
                              {isChecking && <IosSpinner className="w-3.5 h-3.5 text-gray-400" />}
                              {!isChecking && availabilityMessage && (
                                <p className={`text-[13px] font-bold ${isUsernameAvailable === false ? 'bg-rose-900 text-white p-2' : 'bg-black text-white p-2'}`}>
                                  {availabilityMessage}
                                </p>
                              )}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      {/* Password Field */}
                      <div>
                        <label className="block text-[13px] font-bold text-gray-900 mb-2">Password</label>
                        <div className="relative flex items-center w-full">
                          <input
                            type={showPassword ? "text" : "password"}
                            placeholder="Enter a strong password"
                            value={password}
                            onChange={(e) => {
                              const val = e.target.value;
                              setPassword(val);
                              setPasswordError(validatePassword(val));
                            }}
                            className={`w-full h-[52px] bg-[#fff] border ${passwordError ? 'border-red-400 focus:border-red-500' : 'border-black/5 focus:border-black/20'} rounded-[14px] px-4 pr-12 text-[14px] font-bold placeholder:font-medium text-gray-900 outline-none transition-colors placeholder:text-gray-400`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-4 cursor-pointer text-black hover:opacity-70 transition-opacity"
                          >
                            {showPassword ? <FaEyeSlash className="text-[18px]" /> : <FaEye className="text-[18px]" />}
                          </button>
                        </div>
                        <AnimatePresence>
                          {passwordError && (
                            <motion.div
                              initial={{ opacity: 0, y: -5 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -5 }}
                              className="mt-2.5"
                            >
                              <p className="text-[13px] font-bold text-red-700">
                                {passwordError}
                              </p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      {/* Invite Pin Code Field */}
                      <AnimatePresence>
                        {domain === "@norest.in" && (
                          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                            <label className="block text-[13px] font-bold text-gray-900 mb-2 mt-2">Invite Code</label>
                            <div className="flex justify-between gap-1.5 sm:gap-2">
                              {Array.from({ length: 8 }).map((_, i) => (
                                <input
                                  key={i}
                                  ref={(el) => {
                                    pinInputRefs.current[i] = el;
                                  }}
                                  type="text"
                                  maxLength={1}
                                  value={pinCode[i] || ""}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    const newPin = pinCode.split("");
                                    newPin[i] = val;
                                    setPinCode(newPin.join(""));
                                    if (val && i < 7) {
                                      pinInputRefs.current[i + 1]?.focus();
                                    }
                                  }}
                                  onKeyDown={(e) => {
                                    if (e.key === "Backspace" && !pinCode[i] && i > 0) {
                                      pinInputRefs.current[i - 1]?.focus();
                                    }
                                  }}
                                  onPaste={(e) => {
                                    e.preventDefault();
                                    const pasted = e.clipboardData.getData("text").slice(0, 8);
                                    setPinCode(pasted);
                                    pinInputRefs.current[Math.max(0, Math.min(pasted.length - 1, 7))]?.focus();
                                  }}
                                  className="flex-1 w-full h-[52px] bg-transparent border-b-2 border-gray-300 text-center text-[20px] font-bold text-gray-900 outline-none focus:border-black transition-all rounded-none"
                                />
                              ))}
                            </div>
                            <p className="text-[12px] text-gray-500 font-medium mt-2 leading-tight">
                              Note: The <span className="text-black font-semibold">@norest.in</span> domain is invite-only and requires an 8-character code.
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Buttons */}
                      <div className="flex flex-col gap-3 mt-6 relative z-[60]">
                        <button
                          onClick={selectedPlan ? handleFinalContinue : handleCheckAvailability}
                          disabled={isChecking || !username || !password || passwordError !== "" || (domain === "@norest.in" && pinCode.length !== 8) || (showPlans && !selectedPlan) || isUsernameAvailable === false}
                          className="cursor-pointer w-full h-[52px] bg-[#09090b] text-white font-semibold text-[15px] hover:bg-black transition-all rounded-[14px] flex justify-center items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                          {isChecking ? <IosSpinner className="w-[18px] h-[18px] text-white" /> : null}
                          {isChecking ? "Checking availability..." : selectedPlan ? `Continue with ${selectedPlan.name}` : showPlans ? "Select a Plan to Continue" : "Continue & Select Plan"}
                        </button>
                        <button
                          onClick={() => router.push("/account/create/custom-domain/config")}
                          className="cursor-pointer w-full h-[52px] bg-[#f4f4f5] text-gray-800 font-semibold text-[15px] hover:bg-[#e4e4e7] transition-all rounded-[14px]"
                        >
                          Connect custom domain
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

            </motion.div>
          </div>

          {/* Right Pane - Visuals & Gradient or Plan Selection */}
          <div className="relative hidden w-[55%] lg:flex items-center justify-center m-3 ml-0 rounded-[24px] overflow-hidden">
            <AnimatePresence mode="wait">
              {!showPlans ? (
                <motion.div
                  key="visuals"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20, scale: 0.95 }}
                  transition={{ duration: 0.4 }}
                  className="w-full h-full bg-gray-900 rounded-[24px] overflow-hidden relative flex items-center justify-center"
                >
                  {/* Background Image */}
                  <div className="absolute inset-0 pointer-events-none overflow-hidden">
                    <div
                      className="absolute inset-[-5%] w-[110%] h-[110%] bg-cover bg-center blur-sm"
                      style={{ backgroundImage: "url('https://plus.unsplash.com/premium_photo-1711987596276-330281dfa17f?w=900&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTgwfHxzY2VuZXJ5JTIwcGFpbnR8ZW58MHx8MHx8fDA%3D')" }}
                    ></div>
                    <div className="absolute inset-0 bg-black/70 mix-blend-overlay"></div>
                  </div>

                  <div className="relative z-10 w-full h-full flex flex-col items-center justify-between py-12">
                    {/* Top Badge */}
                    <div className="flex flex-col items-center mt-6">
                      <div className="flex items-center gap-3 text-[26px] font-bold text-white">
                        60K+ users worldwide
                      </div>
                      <p className="text-[13px] text-white/80 font-medium max-w-[280px] text-center mt-2 leading-tight">
                        A Norest Corporation product, seamlessly connecting thousands.
                      </p>
                    </div>

                    {/* Center Feature Mockup */}
                    <div className="relative w-full flex-1 flex flex-col items-center justify-center my-6 px-8 lg:px-12 z-10">
                      <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className="w-full text-center mb-8 max-w-[380px]"
                      >
                        <h2 className="text-[26px] font-bold text-white mb-4 tracking-tight">Never miss a follow-up</h2>
                        <p className="text-[16px] text-white/80 leading-relaxed font-medium">
                          Norest Mail automatically brings unanswered conversations back at the right time, so important replies never disappear inside your inbox.
                        </p>
                      </motion.div>

                      {/* UI Mockup Card */}
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.6, delay: 0.4 }}
                        className="w-full max-w-[380px] bg-white/20 backdrop-blur-md rounded-[24px] p-6 shadow-sm border border-white/30 relative z-10"
                      >
                        <div className="w-full bg-white rounded-[16px] shadow-[0_10px_40px_rgba(0,0,0,0.05)] p-6 relative border border-gray-100">
                          <div className="flex items-center gap-2 mb-3">
                            <div className="w-2 h-2 rounded-full bg-gray-800"></div>
                            <span className="text-[14px] font-bold text-gray-900">Follow-up</span>
                          </div>
                          <h3 className="text-[20px] font-bold text-gray-800 mb-10">Partnership proposal</h3>
                          {/* Floating 'Remind me' element */}
                          <div className="absolute -bottom-6 left-6 right-6 bg-white rounded-[16px] shadow-[0_16px_50px_rgba(0,0,0,0.1)] p-4 flex items-center justify-between border border-gray-50 z-20">
                            <span className="text-[16px] font-medium text-gray-800">Remind me</span>
                            <div className="bg-[#f8f9fa] px-3 py-2 rounded-[10px] text-[13px] font-semibold text-gray-900 text-center leading-snug">
                              Tomorrow,<br />9:00 AM
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    </div>

                    {/* Bottom Stats */}
                    <div className="flex gap-12 text-[18px] font-medium text-white/80 mb-6 z-10">
                      <div className="flex flex-col items-center">
                        <span className="text-[22px] font-bold text-white">40k+</span>
                        <span className="text-[14px]">teams</span>
                      </div>
                      <div className="flex flex-col items-center">
                        <span className="text-[22px] font-bold text-white">20k+</span>
                        <span className="text-[14px]">individuals</span>
                      </div>
                      <div className="flex flex-col items-center">
                        <span className="text-[22px] font-bold text-white">99%</span>
                        <span className="text-[14px]">uptime</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="plans"
                  initial={{ opacity: 0, x: 20, scale: 0.95 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className="w-full h-full bg-[#000] rounded-[24px] border border-gray-700/50 p-6 flex flex-col"
                >
                  <div className="flex flex-col mb-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-[28px] font-bold text-white tracking-tight">Select your plan</h2>
                        <p className="text-[14px] text-white font-medium">Choose a plan that scales with your needs.</p>
                      </div>

                      {/* Billing Toggle */}
                      <div className="bg-[#1a1a1a] rounded-full p-1 flex items-center shrink-0 relative">
                        <button
                          onClick={() => setBillingCycle("monthly")}
                          className={`relative z-10 px-4 py-1.5 text-[12px] font-bold rounded-full transition-colors ${billingCycle === "monthly" ? "text-black" : "text-gray-400 hover:text-white"}`}
                        >
                          Monthly
                        </button>
                        <button
                          onClick={() => setBillingCycle("yearly")}
                          className={`relative z-10 px-4 py-1.5 text-[12px] font-bold rounded-full transition-colors ${billingCycle === "yearly" ? "text-black" : "text-gray-400 hover:text-white"}`}
                        >
                          Yearly
                        </button>
                        <div
                          className={`absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-full bg-white shadow-sm transition-transform duration-300 ${billingCycle === "monthly" ? "translate-x-0 left-1" : "translate-x-full left-1"}`}
                        ></div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 grid-rows-2 gap-5 w-full flex-1 min-h-0 overflow-y-auto custom-scrollbar mt-6 pb-4 px-1">
                    {plans.map((plan, idx) => (
                      <div
                        key={plan.id}
                        onClick={() => setSelectedPlan(plan)}
                        className="bg-[#151515] rounded-[24px] flex flex-col overflow-hidden transition-all cursor-pointer shadow-sm hover:shadow-md hover:bg-[#1a1a1a]"
                      >
                        {/* Top Illustration Area */}
                        <div className="h-[100px] bg-[#0a0a0a] relative p-5 flex flex-col justify-between">
                          <div className="flex items-center justify-between">
                            <h3 className="text-[14px] font-semibold text-white">{plan.name}</h3>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedPlan(plan);
                              }}
                              className={`px-3 py-1.5 rounded-full cursor-pointer text-[11px] font-bold transition-colors ${selectedPlan?.id === plan.id
                                ? 'bg-blue-700 text-white'
                                : 'bg-white/10 text-white hover:bg-white/20'
                                }`}
                            >
                              {selectedPlan?.id === plan.id ? 'Selected' : 'Select'}
                            </button>
                          </div>

                          <div className="flex items-baseline gap-1 mt-auto">
                            <span className={`font-semibold text-white tracking-tight ${plan.name === 'Enterprise' ? 'text-[20px]' : 'text-[24px]'}`}>
                              {plan.name === 'Enterprise' ? 'Custom' : (billingCycle === 'monthly' ? `₹${plan.monthlyPrice / 100}` : `₹${plan.yearlyPrice / 100}`)}
                            </span>
                            {plan.name !== 'Enterprise' && <span className="text-[12px] font-medium text-gray-500">/ {billingCycle === 'monthly' ? 'mo' : 'yr'}</span>}
                          </div>
                        </div>

                        {/* Content Area */}
                        <div className="p-5 flex-1 flex flex-col bg-transparent">
                          <ul className="grid grid-cols-2 gap-x-4 gap-y-2 flex-1 min-h-0 overflow-y-auto pr-1 content-start">
                            {(plan.features || []).map((f: string, i: number) => {
                              const isSpecial = f.startsWith("Everything in");
                              return (
                                <li key={i} className={`flex items-start gap-1.5 ${isSpecial ? 'col-span-2 mb-1 pb-1' : ''}`}>
                                  {isSpecial ? (
                                    <FaCheck className="mt-[2px] shrink-0 text-[10px] text-white" />
                                  ) : (
                                    <div className="mt-[2px] shrink-0 bg-[#2a2a2a] rounded-full p-[2px]">
                                      <FaCheck className="text-[7px] text-white" />
                                    </div>
                                  )}
                                  <span className={`${isSpecial ? 'text-[11px] font-semibold text-white' : 'text-[10px] text-white'} leading-tight`}>{f}</span>
                                </li>
                              );
                            })}
                          </ul>
                        </div>

                      </div>
                    ))}
                  </div>

                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </>
  );
}

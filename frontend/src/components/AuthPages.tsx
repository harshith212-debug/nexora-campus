import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  GraduationCap, Mail, Lock, Eye, EyeOff, User as UserIcon,
  BookOpen, Code2, Calendar, ArrowRight, KeyRound
} from 'lucide-react';
import { apiFetch, setToken } from '../api';
import { User } from '../types';

interface Props {
  mode: 'signin' | 'register';
  onSuccess: (user: User) => void;
}

export const AuthPages: React.FC<Props> = ({ mode: initialMode, onSuccess }) => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const requested = params.get('redirect');
  const redirectPath = requested && /^\/[a-z][a-z0-9/-]*$/.test(requested) ? requested : '/dashboard';

  const [subMode, setSubMode] = useState<'signin' | 'register' | 'forgot' | 'reset'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [university, setUniversity] = useState('');
  const [degree, setDegree] = useState('B.Tech');
  const [branch, setBranch] = useState('');
  const [semester, setSemester] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const [demoTokenHint, setDemoTokenHint] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (subMode === 'register') {
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      if (!agreed) {
        setError('Please accept the Terms of Service and Privacy Policy.');
        return;
      }
    }

    setLoading(true);
    try {
      if (subMode === 'signin') {
        const res = await apiFetch('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        });
        setToken(res.token, rememberMe);
        onSuccess(res.user);
        navigate(redirectPath);
      } else if (subMode === 'register') {
        const res = await apiFetch('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify({
            name,
            email,
            password,
            university: university || 'University',
            degree: degree || 'B.Tech',
            branch: branch || 'General',
            semester: semester || 'Semester 1',
          }),
        });
        setToken(res.token);
        onSuccess(res.user);
        navigate(redirectPath);
      } else if (subMode === 'forgot') {
        const res = await apiFetch('/api/auth/forgot-password', {
          method: 'POST',
          body: JSON.stringify({ email }),
        });
        setMessage(res.message);
        if (res.demoResetToken) setDemoTokenHint(res.demoResetToken);
        setSubMode('reset');
      } else if (subMode === 'reset') {
        const res = await apiFetch('/api/auth/reset-password', {
          method: 'POST',
          body: JSON.stringify({ token: resetToken, newPassword: password }),
        });
        setMessage(res.message);
        setSubMode('signin');
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const loginDemo = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: 'demo@edusphere.edu', password: 'Nexora Campus@2026' }),
      });
      setToken(res.token);
      onSuccess(res.user);
      navigate(redirectPath);
    } catch (err: any) {
      setError(err.message || 'Sample login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="theme-dark auth-university min-h-screen relative bg-[#F1F5FA] flex items-center justify-center overflow-hidden">
      {/* Full-bleed Campus Photo Background on Left & Center */}
      <img
        src="/images/sapphire-student.webp"
        alt="University student studying with laptop"
        className="auth-photo absolute inset-y-0 left-0 h-full object-cover object-center"
      />
      <div className="auth-shade absolute inset-y-0 left-0" />

      <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Branding & Feature Pills */}
        <div className="lg:col-span-6 text-white space-y-6 hidden lg:block pr-8">
          <Link to="/" className="inline-flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-white/15 border border-white/25 flex items-center justify-center text-white">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight block leading-none">Nexora Campus</span>
              <span className="text-[11px] text-slate-300">Student Academic Workspace</span>
            </div>
          </Link>

          <div className="w-10 h-1 bg-[#0056D2] rounded-full" />

          <h2 className="text-4xl font-extrabold leading-tight">
            {subMode === 'register' ? 'Join Nexora Campus' : 'Sign In to Nexora Campus'}
          </h2>

          <p className="text-sm text-slate-200 leading-relaxed max-w-md">
            Access your study hub, tools, planner and more — all in one place.
          </p>

          <div className="space-y-3 pt-2 max-w-xs">
            {[
              { icon: Code2, label: 'Code & Practice' },
              { icon: BookOpen, label: 'Smart Notes' },
              { icon: Calendar, label: 'Plan & Track' },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#0B2545]/75 border border-white/15 text-xs font-semibold">
                <item.icon className="w-4 h-4 text-[#EAF2FC]" />
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Floating White Card */}
        <div className="lg:col-span-6 flex justify-center lg:justify-end">
          <div className="w-full max-w-md bg-white border border-[#DCE3EC] rounded-lg shadow-sm p-8 space-y-5 text-[#172033]">
            <div className="text-center space-y-2">
              <div className="w-11 h-11 rounded-xl bg-[#EAF2FC] text-[#0056D2] flex items-center justify-center mx-auto">
                <GraduationCap className="w-6 h-6" />
              </div>
              <h1 className="text-2xl font-bold text-[#0B2545]">
                {subMode === 'signin'
                  ? 'Welcome Back'
                  : subMode === 'register'
                  ? 'Create Student Account'
                  : subMode === 'forgot'
                  ? 'Reset Password'
                  : 'Enter Recovery Token'}
              </h1>
              <p className="text-xs text-[#64748B]">
                {subMode === 'signin'
                  ? 'Sign in to continue your learning journey'
                  : 'Set up your personal academic workspace'}
              </p>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">{error}</div>
            )}
            {message && (
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs">
                {message}
                {demoTokenHint && (
                  <div className="mt-1 font-mono text-emerald-900">
                    Recovery Token: <strong>{demoTokenHint}</strong>
                  </div>
                )}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {subMode === 'register' && (
                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1">Full Name</label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-[#64748B] absolute left-3 top-2.5" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full pl-9 pr-3 py-2 border border-[#DCE3EC] rounded-lg text-sm focus:outline-none focus:border-[#0056D2]"
                    />
                  </div>
                </div>
              )}

              {(subMode === 'signin' || subMode === 'register' || subMode === 'forgot') && (
                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1">College Email / Username</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#64748B] absolute left-3 top-2.5" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your college email or username"
                      className="w-full pl-9 pr-3 py-2 border border-[#DCE3EC] rounded-lg text-sm focus:outline-none focus:border-[#0056D2]"
                    />
                  </div>
                </div>
              )}

              {subMode === 'reset' && (
                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1">Recovery Token</label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-[#64748B] absolute left-3 top-2.5" />
                    <input
                      type="text"
                      required
                      value={resetToken}
                      onChange={(e) => setResetToken(e.target.value)}
                      placeholder="8-character token"
                      className="w-full pl-9 pr-3 py-2 border border-[#DCE3EC] rounded-lg text-sm focus:outline-none focus:border-[#0056D2]"
                    />
                  </div>
                </div>
              )}

              {(subMode === 'signin' || subMode === 'register' || subMode === 'reset') && (
                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1">
                    {subMode === 'reset' ? 'New Password' : 'Password'}
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#64748B] absolute left-3 top-2.5" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-9 pr-10 py-2 border border-[#DCE3EC] rounded-lg text-sm focus:outline-none focus:border-[#0056D2]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-2.5 text-[#64748B] hover:text-[#172033] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}

              {subMode === 'register' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-[#172033] mb-1">Confirm Password</label>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full px-3 py-2 border border-[#DCE3EC] rounded-lg text-sm focus:outline-none focus:border-[#0056D2]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <input value={university} onChange={(e) => setUniversity(e.target.value)} placeholder="University (Optional)" className="px-3 py-1.5 border border-[#DCE3EC] rounded-lg text-xs" />
                    <input value={degree} onChange={(e) => setDegree(e.target.value)} placeholder="Degree (B.Tech)" className="px-3 py-1.5 border border-[#DCE3EC] rounded-lg text-xs" />
                    <input value={branch} onChange={(e) => setBranch(e.target.value)} placeholder="Branch (Optional)" className="px-3 py-1.5 border border-[#DCE3EC] rounded-lg text-xs" />
                    <input value={semester} onChange={(e) => setSemester(e.target.value)} placeholder="Semester (Optional)" className="px-3 py-1.5 border border-[#DCE3EC] rounded-lg text-xs" />
                  </div>
                  <label className="flex items-center gap-2 text-xs text-[#64748B] cursor-pointer">
                    <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="accent-[#0056D2]" />
                    <span>I accept the Terms of Service & Privacy Policy.</span>
                  </label>
                </>
              )}

              {subMode === 'signin' && (
                <div className="flex items-center justify-between text-xs">
                  <label className="flex items-center gap-2 text-[#64748B] cursor-pointer">
                    <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} className="accent-[#0056D2]" />
                    Remember me
                  </label>
                  <button type="button" onClick={() => setSubMode('forgot')} className="text-[#0056D2] font-semibold hover:underline cursor-pointer">
                    Forgot password?
                  </button>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-lg bg-[#0056D2] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition cursor-pointer disabled:opacity-60"
              >
                {loading
                  ? 'Please wait...'
                  : subMode === 'signin'
                  ? 'Sign In'
                  : subMode === 'register'
                  ? 'Create Account'
                  : subMode === 'forgot'
                  ? 'Send Recovery Token'
                  : 'Update Password'}
              </button>
            </form>

            {subMode === 'signin' && (
              <div className="pt-2 border-t border-[#DCE3EC] space-y-3">
                <button
                  type="button"
                  onClick={loginDemo}
                  disabled={loading}
                  className="w-full py-2.5 px-4 rounded-lg bg-[#EAF2FC] hover:bg-[#DCE3EC]/60 border border-[#DCE3EC] text-[#0B2545] text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  Explore with Sample Student Profile <ArrowRight className="w-3.5 h-3.5 text-[#0056D2]" />
                </button>
                <p className="text-center text-xs text-[#64748B]">
                  New to Nexora Campus?{' '}
                  <button type="button" onClick={() => { setSubMode('register'); navigate('/register'); }} className="text-[#0056D2] font-semibold hover:underline cursor-pointer">
                    Create an account
                  </button>
                </p>
              </div>
            )}

            {subMode !== 'signin' && (
              <p className="text-center text-xs text-[#64748B]">
                Already have an account?{' '}
                <button type="button" onClick={() => { setSubMode('signin'); navigate('/signin'); }} className="text-[#0056D2] font-semibold hover:underline cursor-pointer">
                  Sign In
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

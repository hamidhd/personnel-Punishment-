import React, { useState } from 'react';
import { AppSettings } from '../types';
import { TRANSLATIONS, DEFAULT_COMPANY_LOGO } from '../constants';
import { Lock, User as UserIcon, LogIn, Server, Info } from 'lucide-react';
import CompanyLogo from './CompanyLogo';

interface LoginPageProps {
  onLogin: (username: string, password: string) => void;
  settings: AppSettings;
  error?: string;
  onOpenDatacenter?: () => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ 
  onLogin, 
  settings, 
  error,
  onOpenDatacenter,
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showForgotNotice, setShowForgotNotice] = useState(false);
  const t = TRANSLATIONS[settings.language];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(username.trim(), password.trim());
  };

  // Dynamic background style based on theme
  const getGradient = () => {
    switch(settings.themeColor) {
      case 'blue': return 'from-blue-900 to-slate-900';
      case 'green': return 'from-emerald-900 to-slate-900';
      case 'violet': return 'from-violet-900 to-slate-900';
      case 'slate': return 'from-slate-800 to-black';
      default: return 'from-red-900 to-slate-900';
    }
  };

  const getAccentColor = () => {
      switch(settings.themeColor) {
      case 'blue': return 'text-blue-500 group-focus-within:text-blue-500';
      case 'green': return 'text-emerald-500 group-focus-within:text-emerald-500';
      case 'violet': return 'text-violet-500 group-focus-within:text-violet-500';
      default: return 'text-red-500 group-focus-within:text-red-500';
    }
  }

  const getButtonColor = () => {
       switch(settings.themeColor) {
      case 'blue': return 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/30';
      case 'green': return 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/30';
      case 'violet': return 'bg-violet-600 hover:bg-violet-700 shadow-violet-500/30';
      case 'slate': return 'bg-slate-600 hover:bg-slate-700 shadow-slate-500/30';
      default: return 'bg-red-600 hover:bg-red-700 shadow-red-500/30';
    }
  }

  return (
    <div className={`min-h-screen flex items-center justify-center bg-gradient-to-br ${getGradient()} relative overflow-hidden font-sans px-4`} dir={settings.language === 'fa' ? 'rtl' : 'ltr'}>
      {/* Background Poster Cover */}
      <div 
        className="absolute inset-0 bg-cover bg-center opacity-30 z-0 scale-105 pointer-events-none"
        style={{ 
          backgroundImage: `url(${settings.companyLogo || DEFAULT_COMPANY_LOGO})`,
          filter: 'blur(12px) brightness(0.35)'
        }}
      />

      {/* Animated Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-10 left-10 w-72 h-72 bg-white/5 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-white/5 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
      </div>

      <div className="relative z-10 w-full max-w-4xl my-4">
        <div className="bg-slate-950/45 backdrop-blur-2xl border border-white/10 rounded-2xl md:rounded-3xl shadow-2xl overflow-hidden md:grid md:grid-cols-12">
          
          {/* Brand Presentation Column (Desktop Split Screen Layout) */}
          <div className="hidden md:flex md:col-span-6 flex-col items-center justify-center p-8 bg-black/40 border-r border-white/10 text-center relative overflow-hidden">
            <div 
              className="absolute inset-0 bg-cover bg-center brightness-[0.4] opacity-50 hover:scale-105 transition-transform duration-1000"
              style={{ backgroundImage: `url(${settings.companyLogo || DEFAULT_COMPANY_LOGO})` }}
            />
            <div className="relative z-10 space-y-5 max-w-xs">
              <div className="w-56 h-56 rounded-2xl bg-slate-950/70 p-2 border border-white/20 shadow-2xl mx-auto overflow-hidden group flex items-center justify-center">
                <CompanyLogo 
                  src={settings.companyLogo} 
                  alt="HSE Professional Logo" 
                  className="w-full h-full object-contain rounded-xl transition-all duration-700 ease-out group-hover:scale-105" 
                />
              </div>
              <h2 className="text-lg font-extrabold text-white leading-snug tracking-wide">{settings.companyName}</h2>
              <div className="h-px bg-gradient-to-r from-transparent via-white/20 to-transparent my-3" />
              <p className="text-white/80 text-xs font-light leading-relaxed">
                {settings.language === 'fa' 
                  ? 'سامانه هوشمند و پیشرفته مدیریت پایش عملکرد، ثبت عدم انطباقات و تخلفات سازمانی به همراه سیستم انگیزش و پاداش پرسنلی.' 
                  : 'Advanced and intelligent enterprise platform for organizational compliance logs, performance auditing, and local AI-driven worker reward systems.'}
              </p>
            </div>
          </div>

          {/* Secure Login Form Column */}
          <div className="col-span-12 md:col-span-6 p-6 md:p-10 flex flex-col justify-between min-h-[500px]">
            <div>
              <div className="flex flex-col items-center mb-6 md:mb-8 text-center">
                {/* Mobile/Tablet Logo indicator */}
                <div className="w-24 h-24 md:hidden rounded-2xl bg-slate-950/70 flex items-center justify-center mb-4 shadow-lg border border-white/10 p-1">
                  <CompanyLogo 
                    src={settings.companyLogo} 
                    alt="Logo" 
                    className="w-full h-full object-contain rounded-xl" 
                  />
                </div>
                <h1 className="text-xl md:text-2xl font-bold text-white tracking-wide">{settings.companyName}</h1>
                <p className="text-white/60 text-xs md:text-sm mt-1">{t.loginTitle}</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6">
                <div className="space-y-3 md:space-y-4">
                  <div className="group relative">
                    <div className={`absolute ${settings.language === 'fa' ? 'right-4' : 'left-4'} top-3 md:top-3.5 transition-colors duration-300 text-white/40 ${getAccentColor()}`}>
                      <UserIcon className="w-4 h-4 md:w-5 md:h-5" />
                    </div>
                    <input 
                      type="text" 
                      placeholder={t.username}
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      className={`w-full bg-black/25 border border-white/10 rounded-xl py-2.5 md:py-3 ${settings.language === 'fa' ? 'pr-10 md:pr-12 pl-4' : 'pl-10 md:pl-12 pr-4'} text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-white/20 focus:bg-black/35 transition-all text-base md:text-sm`}
                    />
                  </div>
                  
                  <div className="group relative">
                    <div className={`absolute ${settings.language === 'fa' ? 'right-4' : 'left-4'} top-3 md:top-3.5 transition-colors duration-300 text-white/40 ${getAccentColor()}`}>
                      <Lock className="w-4 h-4 md:w-5 md:h-5" />
                    </div>
                    <input 
                      type="password" 
                      placeholder={t.password}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      className={`w-full bg-black/25 border border-white/10 rounded-xl py-2.5 md:py-3 ${settings.language === 'fa' ? 'pr-10 md:pr-12 pl-4' : 'pl-10 md:pl-12 pr-4'} text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-white/20 focus:bg-black/35 transition-all text-base md:text-sm`}
                    />
                  </div>

                  {/* Forgot Password Info Link (Developer-Managed) */}
                  <div className="flex justify-end text-xs px-1">
                    <button 
                      type="button" 
                      onClick={() => setShowForgotNotice(!showForgotNotice)}
                      className="text-white/45 hover:text-indigo-300 transition-colors hover:underline decoration-dotted underline-offset-4 font-medium cursor-pointer"
                    >
                      {settings.language === 'fa' ? 'فراموشی رمز عبور؟' : 'Forgot password?'}
                    </button>
                  </div>

                  {showForgotNotice && (
                    <div className="bg-indigo-500/15 border border-indigo-400/30 text-indigo-100 text-xs py-2.5 px-3 rounded-xl flex items-start gap-2 animate-in fade-in slide-in-from-top-1 leading-relaxed">
                      <Info className="w-4 h-4 shrink-0 text-indigo-300 mt-0.5" />
                      <span>
                        {settings.language === 'fa'
                          ? 'بازیابی و ریست رمز عبور کاربران منحصراً از طریق مدیر سیستم (دولوپر) انجام می‌شود. لطفاً در صورت فراموشی رمز با دولوپر سامانه تماس بگیرید.'
                          : 'Password resets are managed exclusively by the System Developer. Please contact the Developer to reset your password.'}
                      </span>
                    </div>
                  )}
                </div>

                {error && (
                  <div className="bg-red-500/20 border border-red-500/30 text-red-200 text-xs md:text-sm py-2 px-3 rounded-lg text-center animate-in fade-in slide-in-from-top-1">
                    {error}
                  </div>
                )}

                <button 
                  type="submit"
                  className={`w-full py-3 md:py-3.5 rounded-xl font-bold text-white shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 text-sm md:text-base cursor-pointer ${getButtonColor()}`}
                >
                  <span>{t.loginBtn}</span>
                  <LogIn className={`w-4 h-4 md:w-5 md:h-5 ${settings.language === 'fa' ? 'rotate-180' : ''}`} />
                </button>
              </form>
            </div>
            
            <div className="mt-8 pt-4 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-2 text-center">
               <p className="text-white/30 text-[10px] md:text-xs">Protected by SafetyGuard v2.0</p>
               {onOpenDatacenter && (
                 <button
                   type="button"
                   onClick={onOpenDatacenter}
                   className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 hover:bg-white/10 text-white/70 hover:text-white border border-white/10 text-[11px] font-bold transition-all active:scale-95 cursor-pointer"
                   title={settings.language === 'fa' ? 'مرکز داده، تفکیک نسخه سرور/کلاینت و باز کردن پورت فایروال' : 'Datacenter, Server/Client Mode & Firewall Setup'}
                 >
                   <Server className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
                   <span>{settings.language === 'fa' ? 'مرکز داده و پورت شبکه' : 'Datacenter & Port Setup'}</span>
                 </button>
               )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default LoginPage;
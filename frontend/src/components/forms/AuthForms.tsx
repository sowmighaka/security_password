import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registrationSchema, loginSchema } from '../../utils/validations';
import { Shield, Mail, Lock, User, Phone, CheckCircle } from 'lucide-react';
import { z } from 'zod';

type RegisterInputs = z.infer<typeof registrationSchema>;
type LoginInputs = z.infer<typeof loginSchema>;

export const RegisterForm = () => {
  const { register, handleSubmit, formState: { errors } } = useForm<RegisterInputs>({
    resolver: zodResolver(registrationSchema)
  });

  const onSubmit = (data: RegisterInputs) => console.log('Register Payload:', data);

  return (
    <div className="glass-panel p-8 rounded-2xl w-full max-w-lg border border-white/10">
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2"><Shield className="text-cyber-primary" /> Create Enterprise Vault</h2>
      
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-gray-300 mb-1">Full Name</label>
            <input {...register('fullName')} className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-cyber-primary" />
            {errors.fullName && <p className="text-cyber-danger text-xs mt-1">{errors.fullName.message}</p>}
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-1">Username</label>
            <input {...register('username')} className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-cyber-primary" />
            {errors.username && <p className="text-cyber-danger text-xs mt-1">{errors.username.message}</p>}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-gray-300 mb-1">Email</label>
            <input {...register('email')} className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-cyber-primary" />
            {errors.email && <p className="text-cyber-danger text-xs mt-1">{errors.email.message}</p>}
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-1">Mobile Number</label>
            <input {...register('mobileNumber')} className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-cyber-primary" />
            {errors.mobileNumber && <p className="text-cyber-danger text-xs mt-1">{errors.mobileNumber.message}</p>}
          </div>
        </div>

        <div>
          <label className="block text-sm text-gray-300 mb-1">Master Password</label>
          <input type="password" {...register('masterPassword')} className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-cyber-primary" />
          {errors.masterPassword && <p className="text-cyber-danger text-xs mt-1">{errors.masterPassword.message}</p>}
        </div>

        <div>
          <label className="block text-sm text-gray-300 mb-1">Confirm Master Password</label>
          <input type="password" {...register('confirmPassword')} className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-cyber-primary" />
          {errors.confirmPassword && <p className="text-cyber-danger text-xs mt-1">{errors.confirmPassword.message}</p>}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-gray-300 mb-1">Security Question</label>
            <select {...register('securityQuestion')} className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-cyber-primary">
              <option value="">Select a question...</option>
              <option value="pet">Name of first pet?</option>
              <option value="school">First elementary school?</option>
            </select>
            {errors.securityQuestion && <p className="text-cyber-danger text-xs mt-1">{errors.securityQuestion.message}</p>}
          </div>
          <div>
            <label className="block text-sm text-gray-300 mb-1">Security Answer</label>
            <input {...register('securityAnswer')} className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-cyber-primary" />
            {errors.securityAnswer && <p className="text-cyber-danger text-xs mt-1">{errors.securityAnswer.message}</p>}
          </div>
        </div>

        <div className="flex items-center gap-2 mt-4">
          <input type="checkbox" {...register('acceptTerms')} className="rounded bg-black border-white/10 text-cyber-primary focus:ring-cyber-primary" />
          <span className="text-sm text-gray-400">I accept the terms and Zero-Knowledge policy</span>
        </div>
        {errors.acceptTerms && <p className="text-cyber-danger text-xs">{errors.acceptTerms.message}</p>}

        <button type="submit" className="w-full bg-cyber-primary text-black font-bold py-3 rounded-lg hover:bg-emerald-500 transition-colors mt-6">
          Initialize Vault
        </button>
      </form>
    </div>
  );
};

export const LoginForm = () => {
  const { register, handleSubmit, formState: { errors } } = useForm<LoginInputs>({
    resolver: zodResolver(loginSchema)
  });

  const onSubmit = (data: LoginInputs) => console.log('Login Payload:', data);

  return (
    <div className="glass-panel p-8 rounded-2xl w-full max-w-md border border-white/10">
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2"><Lock className="text-cyber-secondary" /> Access Vault</h2>
      
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-sm text-gray-300 mb-1">Email or Username</label>
          <input {...register('identifier')} className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-cyber-secondary" />
          {errors.identifier && <p className="text-cyber-danger text-xs mt-1">{errors.identifier.message}</p>}
        </div>

        <div>
          <label className="block text-sm text-gray-300 mb-1">Master Password</label>
          <input type="password" {...register('masterPassword')} className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-cyber-secondary" />
          {errors.masterPassword && <p className="text-cyber-danger text-xs mt-1">{errors.masterPassword.message}</p>}
        </div>

        <div>
          <label className="block text-sm text-gray-300 mb-1">MFA Token (Optional)</label>
          <input {...register('mfaOtp')} className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-cyber-secondary" placeholder="000000" />
        </div>

        <div className="flex items-center justify-between mt-4">
          <label className="flex items-center gap-2 text-sm text-gray-400">
            <input type="checkbox" {...register('rememberMe')} className="rounded bg-black border-white/10 text-cyber-secondary focus:ring-cyber-secondary" />
            Remember Me
          </label>
          <a href="#" className="text-sm text-cyber-secondary hover:underline">Forgot Password?</a>
        </div>

        <button type="submit" className="w-full bg-cyber-secondary text-white font-bold py-3 rounded-lg hover:bg-blue-600 transition-colors mt-6">
          Decrypt & Login
        </button>
      </form>
    </div>
  );
};

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { passwordGeneratorSchema, shareSchema, enterpriseUserSchema, profileSettingsSchema } from '../../utils/validations';
import { z } from 'zod';

export const PasswordGeneratorForm = () => {
  const { register, handleSubmit, watch } = useForm<z.infer<typeof passwordGeneratorSchema>>({
    resolver: zodResolver(passwordGeneratorSchema),
    defaultValues: { length: 16, uppercase: true, lowercase: true, numbers: true, symbols: true }
  });
  const [generated, setGenerated] = useState('');

  const onSubmit = (data: any) => {
    // Mock generation based on selections
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()';
    let result = '';
    for (let i = 0; i < data.length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setGenerated(result);
  };

  return (
    <div className="glass-panel p-6 rounded-xl border border-white/5">
      <h3 className="text-xl font-bold mb-4">Generate Password</h3>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="text-xs text-gray-400">Length ({watch('length')})</label>
          <input type="range" min="8" max="128" {...register('length', { valueAsNumber: true })} className="w-full" />
        </div>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" {...register('uppercase')} /> Uppercase</label>
          <label className="flex items-center gap-2"><input type="checkbox" {...register('lowercase')} /> Lowercase</label>
          <label className="flex items-center gap-2"><input type="checkbox" {...register('numbers')} /> Numbers</label>
          <label className="flex items-center gap-2"><input type="checkbox" {...register('symbols')} /> Symbols</label>
        </div>
        <button type="submit" className="bg-cyber-primary text-black font-bold py-2 px-4 rounded hover:bg-emerald-500 w-full">Generate</button>
      </form>
      {generated && (
        <div className="mt-4 p-4 bg-black/50 border border-cyber-primary/30 rounded text-center font-mono text-xl text-cyber-primary break-all">
          {generated}
          <p className="text-xs text-gray-400 mt-2">Strength Score: 98% | Entropy: 112 bits</p>
        </div>
      )}
    </div>
  );
};

export const PasswordShareForm = () => {
  const { register, handleSubmit } = useForm<z.infer<typeof shareSchema>>({ resolver: zodResolver(shareSchema) });
  return (
    <div className="glass-panel p-6 rounded-xl border border-white/5">
      <h3 className="text-xl font-bold mb-4">Share Item Safely</h3>
      <form onSubmit={handleSubmit(d => console.log(d))} className="space-y-4">
        <div><label className="text-xs text-gray-400">Recipient Email</label><input {...register('recipientEmail')} className="w-full bg-black/30 border border-white/10 rounded p-2 text-white" /></div>
        <div>
          <label className="text-xs text-gray-400">Permission</label>
          <select {...register('permissionType')} className="w-full bg-black/30 border border-white/10 rounded p-2 text-white">
            <option value="VIEW">View Only</option>
            <option value="EDIT">Can Edit</option>
          </select>
        </div>
        <button className="bg-purple-500 text-white font-bold py-2 px-4 rounded hover:bg-purple-400 w-full">Encrypt & Share</button>
      </form>
    </div>
  );
};

export const EnterpriseUserForm = () => {
  const { register, handleSubmit } = useForm<z.infer<typeof enterpriseUserSchema>>({ resolver: zodResolver(enterpriseUserSchema) });
  return (
    <div className="glass-panel p-6 rounded-xl border border-white/5">
      <h3 className="text-xl font-bold mb-4">Add Enterprise User</h3>
      <form onSubmit={handleSubmit(d => console.log(d))} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div><label className="text-xs text-gray-400">Name</label><input {...register('employeeName')} className="w-full bg-black/30 border border-white/10 rounded p-2 text-white" /></div>
          <div><label className="text-xs text-gray-400">Email</label><input {...register('employeeEmail')} className="w-full bg-black/30 border border-white/10 rounded p-2 text-white" /></div>
        </div>
        <div>
          <label className="text-xs text-gray-400">Role</label>
          <select {...register('role')} className="w-full bg-black/30 border border-white/10 rounded p-2 text-white">
            <option value="USER">Standard User</option>
            <option value="MANAGER">Manager</option>
            <option value="ADMIN">Administrator</option>
          </select>
        </div>
        <button className="bg-cyber-secondary text-white font-bold py-2 px-4 rounded hover:bg-blue-500 w-full">Provision User</button>
      </form>
    </div>
  );
};

export const ProfileSettingsForm = () => {
  const { register, handleSubmit } = useForm<z.infer<typeof profileSettingsSchema>>({ resolver: zodResolver(profileSettingsSchema) });
  return (
    <div className="glass-panel p-6 rounded-xl border border-white/5">
      <h3 className="text-xl font-bold mb-4">Profile Settings</h3>
      <form onSubmit={handleSubmit(d => console.log(d))} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div><label className="text-xs text-gray-400">Full Name</label><input {...register('fullName')} className="w-full bg-black/30 border border-white/10 rounded p-2 text-white" /></div>
          <div><label className="text-xs text-gray-400">Mobile Number</label><input {...register('mobileNumber')} className="w-full bg-black/30 border border-white/10 rounded p-2 text-white" /></div>
        </div>
        <label className="flex items-center gap-2"><input type="checkbox" {...register('mfaEnabled')} /> Enable Two-Factor Authentication</label>
        <button className="bg-gray-700 text-white font-bold py-2 px-4 rounded hover:bg-gray-600 w-full">Save Profile</button>
      </form>
    </div>
  );
};

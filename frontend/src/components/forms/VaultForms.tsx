import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { vaultEntrySchema, secureNoteSchema, creditCardSchema, bankAccountSchema, apiKeySchema } from '../../utils/validations';
import { z } from 'zod';

export const VaultEntryForm = () => {
  const { register, handleSubmit, formState: { errors } } = useForm<z.infer<typeof vaultEntrySchema>>({
    resolver: zodResolver(vaultEntrySchema)
  });
  return (
    <div className="glass-panel p-6 rounded-xl border border-white/5">
      <h3 className="text-xl font-bold mb-4">Add Password Entry</h3>
      <form onSubmit={handleSubmit(d => console.log(d))} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div><label className="text-xs text-gray-400">App Name</label><input {...register('appName')} className="w-full bg-black/30 border border-white/10 rounded p-2 text-white" />
          {errors.appName && <p className="text-cyber-danger text-xs mt-1">{errors.appName.message}</p>}</div>
          <div><label className="text-xs text-gray-400">URL</label><input {...register('url')} className="w-full bg-black/30 border border-white/10 rounded p-2 text-white" />
          {errors.url && <p className="text-cyber-danger text-xs mt-1">{errors.url.message}</p>}</div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="text-xs text-gray-400">Username</label><input {...register('username')} className="w-full bg-black/30 border border-white/10 rounded p-2 text-white" /></div>
          <div><label className="text-xs text-gray-400">Password</label><input type="password" {...register('password')} className="w-full bg-black/30 border border-white/10 rounded p-2 text-white" /></div>
        </div>
        <div><label className="text-xs text-gray-400">Category</label><input {...register('category')} className="w-full bg-black/30 border border-white/10 rounded p-2 text-white" />
        {errors.category && <p className="text-cyber-danger text-xs mt-1">{errors.category.message}</p>}</div>
        <div><label className="text-xs text-gray-400">Notes</label><textarea {...register('notes')} className="w-full bg-black/30 border border-white/10 rounded p-2 text-white h-20" /></div>
        <button className="bg-cyber-primary text-black font-bold py-2 px-4 rounded hover:bg-emerald-500 w-full">Encrypt & Save</button>
      </form>
    </div>
  );
};

export const CreditCardForm = () => {
  const { register, handleSubmit, formState: { errors } } = useForm<z.infer<typeof creditCardSchema>>({ resolver: zodResolver(creditCardSchema) });
  return (
    <div className="glass-panel p-6 rounded-xl border border-white/5">
      <h3 className="text-xl font-bold mb-4">Add Credit Card</h3>
      <form onSubmit={handleSubmit(d => console.log(d))} className="space-y-4">
        <div><label className="text-xs text-gray-400">Card Holder</label><input {...register('cardHolderName')} className="w-full bg-black/30 border border-white/10 rounded p-2 text-white" />
        {errors.cardHolderName && <p className="text-cyber-danger text-xs mt-1">{errors.cardHolderName.message}</p>}</div>
        <div><label className="text-xs text-gray-400">Card Number</label><input {...register('cardNumber')} className="w-full bg-black/30 border border-white/10 rounded p-2 text-white" />
        {errors.cardNumber && <p className="text-cyber-danger text-xs mt-1">{errors.cardNumber.message}</p>}</div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="text-xs text-gray-400">Expiry (MM/YY)</label><input {...register('expiryDate')} className="w-full bg-black/30 border border-white/10 rounded p-2 text-white" />
          {errors.expiryDate && <p className="text-cyber-danger text-xs mt-1">{errors.expiryDate.message}</p>}</div>
          <div><label className="text-xs text-gray-400">CVV</label><input {...register('cvv')} className="w-full bg-black/30 border border-white/10 rounded p-2 text-white" />
          {errors.cvv && <p className="text-cyber-danger text-xs mt-1">{errors.cvv.message}</p>}</div>
        </div>
        <button className="bg-cyber-secondary text-white font-bold py-2 px-4 rounded hover:bg-blue-500 w-full">Save Card Safely</button>
      </form>
    </div>
  );
};

export const BankAccountForm = () => {
  const { register, handleSubmit, formState: { errors } } = useForm<z.infer<typeof bankAccountSchema>>({ resolver: zodResolver(bankAccountSchema) });
  return (
    <div className="glass-panel p-6 rounded-xl border border-white/5">
      <h3 className="text-xl font-bold mb-4">Add Bank Account</h3>
      <form onSubmit={handleSubmit(d => console.log(d))} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div><label className="text-xs text-gray-400">Bank Name</label><input {...register('bankName')} className="w-full bg-black/30 border border-white/10 rounded p-2 text-white" /></div>
          <div><label className="text-xs text-gray-400">Account Holder</label><input {...register('accountHolderName')} className="w-full bg-black/30 border border-white/10 rounded p-2 text-white" /></div>
        </div>
        <div><label className="text-xs text-gray-400">Account Number</label><input type="password" {...register('accountNumber')} className="w-full bg-black/30 border border-white/10 rounded p-2 text-white" /></div>
        <div><label className="text-xs text-gray-400">Routing / IFSC</label><input {...register('routingNumber')} className="w-full bg-black/30 border border-white/10 rounded p-2 text-white" /></div>
        <button className="bg-indigo-500 text-white font-bold py-2 px-4 rounded hover:bg-indigo-400 w-full">Save Bank Details</button>
      </form>
    </div>
  );
};

export const ApiKeyForm = () => {
  const { register, handleSubmit, formState: { errors } } = useForm<z.infer<typeof apiKeySchema>>({ resolver: zodResolver(apiKeySchema) });
  return (
    <div className="glass-panel p-6 rounded-xl border border-white/5">
      <h3 className="text-xl font-bold mb-4">Add API Key</h3>
      <form onSubmit={handleSubmit(d => console.log(d))} className="space-y-4">
        <div><label className="text-xs text-gray-400">Service (AWS, Stripe, etc.)</label><input {...register('serviceName')} className="w-full bg-black/30 border border-white/10 rounded p-2 text-white" /></div>
        <div><label className="text-xs text-gray-400">API Key</label><input {...register('apiKey')} className="w-full bg-black/30 border border-white/10 rounded p-2 text-white" /></div>
        <div><label className="text-xs text-gray-400">Secret Key</label><input type="password" {...register('secretKey')} className="w-full bg-black/30 border border-white/10 rounded p-2 text-white" /></div>
        <button className="bg-orange-500 text-white font-bold py-2 px-4 rounded hover:bg-orange-400 w-full">Secure API Keys</button>
      </form>
    </div>
  );
};

export const SecureNoteForm = () => {
  const { register, handleSubmit, formState: { errors } } = useForm<z.infer<typeof secureNoteSchema>>({ resolver: zodResolver(secureNoteSchema) });
  return (
    <div className="glass-panel p-6 rounded-xl border border-white/5">
      <h3 className="text-xl font-bold mb-4">Add Secure Note</h3>
      <form onSubmit={handleSubmit(d => console.log(d))} className="space-y-4">
        <div><label className="text-xs text-gray-400">Title</label><input {...register('title')} className="w-full bg-black/30 border border-white/10 rounded p-2 text-white" /></div>
        <div><label className="text-xs text-gray-400">Content</label><textarea {...register('content')} className="w-full bg-black/30 border border-white/10 rounded p-2 text-white h-32" /></div>
        <button className="bg-yellow-500 text-black font-bold py-2 px-4 rounded hover:bg-yellow-400 w-full">Save Encrypted Note</button>
      </form>
    </div>
  );
};

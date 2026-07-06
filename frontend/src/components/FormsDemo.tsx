import React from 'react';
import { RegisterForm, LoginForm } from './forms/AuthForms';
import { VaultEntryForm, SecureNoteForm, CreditCardForm, BankAccountForm, ApiKeyForm } from './forms/VaultForms';
import { PasswordGeneratorForm, PasswordShareForm, EnterpriseUserForm, ProfileSettingsForm } from './forms/EnterpriseForms';
import { SecurityMonitoring } from './dashboard/SecurityMonitoring';

export const FormsDemo = () => {
  return (
    <div className="min-h-screen bg-cyber-dark text-white p-8">
      <div className="max-w-7xl mx-auto space-y-16">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-cyber-primary mb-4">SecureVault AI - Input Systems</h1>
          <p className="text-gray-400">All 12 advanced forms built with React Hook Form + Zod</p>
        </div>

        <section>
          <h2 className="text-2xl font-bold border-b border-white/10 pb-2 mb-6">1. Authentication Forms</h2>
          <div className="flex flex-col md:flex-row gap-8 items-start">
            <RegisterForm />
            <LoginForm />
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-bold border-b border-white/10 pb-2 mb-6">2. Vault Entry Forms</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <VaultEntryForm />
            <CreditCardForm />
            <BankAccountForm />
            <ApiKeyForm />
            <SecureNoteForm />
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-bold border-b border-white/10 pb-2 mb-6">3. Enterprise & Tools</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            <PasswordGeneratorForm />
            <PasswordShareForm />
            <EnterpriseUserForm />
            <ProfileSettingsForm />
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-bold border-b border-white/10 pb-2 mb-6">4. Dashboards</h2>
          <SecurityMonitoring />
        </section>
      </div>
    </div>
  );
};

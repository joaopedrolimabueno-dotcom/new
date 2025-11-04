import React from 'react';
import Layout from '../../components/Layout/Layout';
import { SubscriptionCard } from '../../components/subscription/SubscriptionCard';
import { Crown } from 'lucide-react';

export function SubscriptionPage() {
  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <Crown className="h-8 w-8 text-yellow-500 mr-3" />
            <h1 className="text-3xl font-bold text-gray-900">Assinatura</h1>
          </div>
          <p className="text-gray-600">
            Gerencie sua assinatura e acesse recursos premium do Obra Gestor.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <SubscriptionCard />
          </div>
          
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Recursos Inclusos
            </h3>
            <ul className="space-y-3">
              <li className="flex items-start">
                <div className="flex-shrink-0 w-5 h-5 bg-green-100 rounded-full flex items-center justify-center mt-0.5">
                  <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                </div>
                <span className="ml-3 text-gray-700">Gestão completa de obras</span>
              </li>
              <li className="flex items-start">
                <div className="flex-shrink-0 w-5 h-5 bg-green-100 rounded-full flex items-center justify-center mt-0.5">
                  <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                </div>
                <span className="ml-3 text-gray-700">Controle de gastos detalhado</span>
              </li>
              <li className="flex items-start">
                <div className="flex-shrink-0 w-5 h-5 bg-green-100 rounded-full flex items-center justify-center mt-0.5">
                  <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                </div>
                <span className="ml-3 text-gray-700">Relatórios e análises</span>
              </li>
              <li className="flex items-start">
                <div className="flex-shrink-0 w-5 h-5 bg-green-100 rounded-full flex items-center justify-center mt-0.5">
                  <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                </div>
                <span className="ml-3 text-gray-700">Gerenciamento de documentos</span>
              </li>
              <li className="flex items-start">
                <div className="flex-shrink-0 w-5 h-5 bg-green-100 rounded-full flex items-center justify-center mt-0.5">
                  <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                </div>
                <span className="ml-3 text-gray-700">Suporte prioritário</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </Layout>
  );
}
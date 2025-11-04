import React, { useState } from 'react';
import { Bug, ChevronDown, ChevronUp, RefreshCw } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { supabase } from '../../lib/supabase';

const DebugPanel: React.FC = () => {
  const { state, refreshObras } = useAppContext();
  const [isOpen, setIsOpen] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResults, setTestResults] = useState<any>(null);

  const runDiagnostics = async () => {
    setTesting(true);
    const results: any = {
      timestamp: new Date().toISOString(),
      auth: {},
      database: {},
      state: {}
    };

    try {
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      results.auth.sessionExists = !!sessionData.session;
      results.auth.userId = sessionData.session?.user?.id || null;
      results.auth.userEmail = sessionData.session?.user?.email || null;
      results.auth.error = sessionError?.message || null;

      if (sessionData.session?.user?.id) {
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', sessionData.session.user.id)
          .maybeSingle();

        results.database.profile = profileData;
        results.database.profileError = profileError?.message || null;

        const { data: obrasData, error: obrasError } = await supabase
          .from('obras')
          .select('*')
          .eq('user_id', sessionData.session.user.id);

        results.database.obrasCount = obrasData?.length || 0;
        results.database.obrasError = obrasError?.message || null;
        results.database.obrasData = obrasData || [];

        if (obrasData && obrasData.length > 0) {
          const { data: gastosData, error: gastosError } = await supabase
            .from('gastos_obra')
            .select('*')
            .eq('obra_id', obrasData[0].id);

          results.database.gastosCount = gastosData?.length || 0;
          results.database.gastosError = gastosError?.message || null;
        }

        const { data: finalizadasData, error: finalizadasError } = await supabase
          .from('obras_finalizadas')
          .select('*')
          .eq('user_id', sessionData.session.user.id);

        results.database.obrasFinalizadasCount = finalizadasData?.length || 0;
        results.database.obrasFinalizadasError = finalizadasError?.message || null;
      }

      results.state.isLoggedIn = state.isLoggedIn;
      results.state.isLoading = state.isLoading;
      results.state.userId = state.usuario.id;
      results.state.userName = state.usuario.nome;
      results.state.userEmail = state.usuario.email;
      results.state.isAdmin = state.usuario.isAdmin;
      results.state.obrasCount = state.obras.length;
      results.state.obrasFinalizadasCount = state.obrasFinalizadas.length;
      results.state.obras = state.obras.map(o => ({
        id: o.id,
        nome: o.nome,
        status: o.status,
        gastosCount: o.gastos.length
      }));

    } catch (error) {
      results.error = error instanceof Error ? error.message : 'Unknown error';
    }

    setTestResults(results);
    setTesting(false);
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 bg-orange-500 hover:bg-orange-600 text-white p-3 rounded-full shadow-lg z-50 transition-colors"
        title="Debug Panel"
      >
        <Bug className="h-5 w-5" />
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 bg-white border-2 border-orange-500 rounded-lg shadow-2xl z-50 w-96 max-h-[80vh] overflow-hidden flex flex-col">
      <div className="bg-orange-500 text-white p-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bug className="h-5 w-5" />
          <h3 className="font-semibold">Debug Panel</h3>
        </div>
        <button
          onClick={() => setIsOpen(false)}
          className="hover:bg-orange-600 p-1 rounded transition-colors"
        >
          <ChevronDown className="h-5 w-5" />
        </button>
      </div>

      <div className="p-4 overflow-y-auto flex-1">
        <div className="space-y-4">
          <div>
            <h4 className="font-semibold text-gray-900 mb-2">Current State</h4>
            <div className="bg-gray-50 p-3 rounded text-xs space-y-1">
              <div><strong>Logged In:</strong> {state.isLoggedIn ? '✅ Yes' : '❌ No'}</div>
              <div><strong>Loading:</strong> {state.isLoading ? '⏳ Yes' : '✅ No'}</div>
              <div><strong>User ID:</strong> {state.usuario.id || 'None'}</div>
              <div><strong>User Name:</strong> {state.usuario.nome || 'None'}</div>
              <div><strong>User Email:</strong> {state.usuario.email || 'None'}</div>
              <div><strong>Is Admin:</strong> {state.usuario.isAdmin ? '✅ Yes' : '❌ No'}</div>
              <div><strong>Obras Count:</strong> {state.obras.length}</div>
              <div><strong>Obras Finalizadas:</strong> {state.obrasFinalizadas.length}</div>
            </div>
          </div>

          {state.obras.length > 0 && (
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Obras Loaded</h4>
              <div className="bg-gray-50 p-3 rounded text-xs space-y-2">
                {state.obras.map((obra, idx) => (
                  <div key={obra.id} className="border-b border-gray-200 pb-2 last:border-0">
                    <div><strong>{idx + 1}. {obra.nome}</strong></div>
                    <div>Status: {obra.status}</div>
                    <div>Gastos: {obra.gastos.length}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <button
              onClick={runDiagnostics}
              disabled={testing}
              className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 text-white py-2 px-4 rounded flex items-center justify-center gap-2 transition-colors"
            >
              {testing ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  Testing...
                </>
              ) : (
                <>
                  <Bug className="h-4 w-4" />
                  Run Full Diagnostics
                </>
              )}
            </button>

            <button
              onClick={() => {
                refreshObras();
                alert('Refreshing obras from database...');
              }}
              className="w-full bg-green-500 hover:bg-green-600 text-white py-2 px-4 rounded flex items-center justify-center gap-2 transition-colors"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh Obras
            </button>
          </div>

          {testResults && (
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Diagnostic Results</h4>
              <div className="bg-gray-50 p-3 rounded text-xs overflow-auto max-h-64">
                <pre className="whitespace-pre-wrap break-words">
                  {JSON.stringify(testResults, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DebugPanel;

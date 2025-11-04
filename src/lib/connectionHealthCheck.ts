import { supabase } from './supabase';

export interface HealthCheckResult {
  isHealthy: boolean;
  latency: number;
  error?: string;
  timestamp: Date;
}

export const checkSupabaseConnection = async (): Promise<HealthCheckResult> => {
  const startTime = performance.now();

  try {
    console.log('[HealthCheck] Checking Supabase connection...');

    const { error } = await supabase.from('profiles').select('id').limit(1);

    const latency = performance.now() - startTime;

    if (error) {
      console.error('[HealthCheck] Connection failed:', error);
      return {
        isHealthy: false,
        latency,
        error: error.message,
        timestamp: new Date()
      };
    }

    console.log(`[HealthCheck] Connection healthy (${latency.toFixed(0)}ms)`);
    return {
      isHealthy: true,
      latency,
      timestamp: new Date()
    };
  } catch (error) {
    const latency = performance.now() - startTime;
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    console.error('[HealthCheck] Exception during health check:', errorMessage);
    return {
      isHealthy: false,
      latency,
      error: errorMessage,
      timestamp: new Date()
    };
  }
};

export const checkAuthConnection = async (): Promise<HealthCheckResult> => {
  const startTime = performance.now();

  try {
    console.log('[HealthCheck] Checking auth connection...');

    const { error } = await supabase.auth.getSession();

    const latency = performance.now() - startTime;

    if (error) {
      console.error('[HealthCheck] Auth connection failed:', error);
      return {
        isHealthy: false,
        latency,
        error: error.message,
        timestamp: new Date()
      };
    }

    console.log(`[HealthCheck] Auth connection healthy (${latency.toFixed(0)}ms)`);
    return {
      isHealthy: true,
      latency,
      timestamp: new Date()
    };
  } catch (error) {
    const latency = performance.now() - startTime;
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    console.error('[HealthCheck] Exception during auth check:', errorMessage);
    return {
      isHealthy: false,
      latency,
      error: errorMessage,
      timestamp: new Date()
    };
  }
};

export const performFullHealthCheck = async (): Promise<{
  auth: HealthCheckResult;
  database: HealthCheckResult;
  overall: boolean;
}> => {
  console.log('[HealthCheck] Starting full health check...');

  const [authResult, dbResult] = await Promise.all([
    checkAuthConnection(),
    checkSupabaseConnection()
  ]);

  const overall = authResult.isHealthy && dbResult.isHealthy;

  console.log('[HealthCheck] Full health check complete:', {
    auth: authResult.isHealthy,
    database: dbResult.isHealthy,
    overall
  });

  return {
    auth: authResult,
    database: dbResult,
    overall
  };
};

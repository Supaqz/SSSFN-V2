interface Env {
  APP_ENV?: string;
}

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  return Response.json({
    ok: true,
    service: 'sssfn-v2-api',
    environment: env.APP_ENV ?? 'preview',
    mode: 'foundation',
    databaseConnected: false,
    timestamp: new Date().toISOString()
  }, {
    headers: {
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff'
    }
  });
};
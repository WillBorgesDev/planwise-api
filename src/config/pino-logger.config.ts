export const PINO_CONFIG = Object.freeze({
  pinoHttp: {
    autoLogging: {
      ignore: req => {
        return ['/health/api', '/health', '/api'].some(e =>
          req.originalUrl.includes(e),
        );
      },
    },
    customProps: (req: any) => ({
      context: 'HTTP',
      body: req?.body,
      params: req?.params,
      query: req?.query,
    }),
    transport: {
      target: 'pino-pretty',
      options: {
        singleLine: true,
      },
    },
  },
});

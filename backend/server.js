const app = require('./src/app');
const config = require('./src/config/env');
const { checkDbConnection } = require('./src/config/db');
const { seedKhulnaMedicalData } = require('./src/database/seed');

const PORT = config.port;

async function startServer() {
  try {
    const dbStatus = await checkDbConnection();
    console.log(
      dbStatus.connected
        ? `✅ PostgreSQL Connected: "${dbStatus.database}" (${dbStatus.latencyMs}ms)`
        : `ℹ️ Database running in fallback/standby mode (${dbStatus.message})`
    );

    // Ensure verified Khulna medical registry is ready on startup
    await seedKhulnaMedicalData({ silent: true });

    const server = app.listen(PORT, () => {
      console.log('='.repeat(70));
      console.log('🏥 MedNex – AI-Powered Healthcare Assistance & Doctor Recommendation');
      console.log('   Tagline: "Understand Your Symptoms. Find the Right Care."');
      console.log('   Course: CSE 4104 – Software Development III | Section: 7F');
      console.log('   Team: CSE4104-7F-T01 | Backend Lead: Indrojit Sana (11230321391)');
      console.log(`   Regional Hub: ${config.deploymentHub}`);
      console.log('='.repeat(70));
      console.log(` • Server listening on  : http://localhost:${PORT}`);
      console.log(` • Health Check Endpoint: http://localhost:${PORT}/api/health`);
      console.log(` • Emergency Helpline   : ${config.emergencyHotline} (National Emergency)`);
      console.log(` • Clinical Tenet       : ${config.medicalDisclaimer}`);
      console.log('='.repeat(70));
    });

    // Graceful shutdown handlers
    const shutdown = (signal) => {
      console.log(`🛑 ${signal} received: Closing HTTP server gracefully...`);
      server.close(() => {
        console.log('HTTP server closed.');
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (err) {
    console.error('❌ Fatal error during server bootstrap:', err);
    process.exit(1);
  }
}

process.on('unhandledRejection', (reason) => {
  console.error('[Unhandled Rejection]', reason);
});

process.on('uncaughtException', (err) => {
  console.error('[Uncaught Exception]', err);
});

startServer();

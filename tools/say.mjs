// For the commands of the kit: whatever goes wrong is told in a line of its own, without our source around it. Import it first. STACK=1 shows where it came from.
for (const k of ['uncaughtException', 'unhandledRejection']) process.on(k, e => { for (const x of e?.all || [e]) console.error(process.env.STACK ? x?.stack || x : `STOP: ${x?.message ?? x}`); process.exit(1); });

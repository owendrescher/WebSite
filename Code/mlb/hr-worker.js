import {buildProjections, validateSnapshot} from './hr-model.js?v=20261209hr5';

self.onmessage = async ({data}) => {
  try {
    const date = data.context.date;
    const response = await fetch(`./data/hr-projections/${date.slice(0, 4)}/${date}.json.gz`);
    if (!response.ok) throw new Error(`No historical snapshot for ${date}. Build that date before projecting it.`);
    let bytes = await response.arrayBuffer();
    // Some hosts transparently decompress .gz resources; accept either representation.
    const prefix = new Uint8Array(bytes, 0, Math.min(2, bytes.byteLength));
    if (prefix[0] === 31 && prefix[1] === 139) {
      if (!self.DecompressionStream) throw new Error('This tool needs a browser with gzip DecompressionStream support.');
      bytes = await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    }
    const snapshot = JSON.parse(new TextDecoder().decode(bytes));
    validateSnapshot(snapshot, date);
    const result = buildProjections(snapshot, data.context);
    self.postMessage({result, audit: {snapshot: `data/hr-projections/${date.slice(0, 4)}/${date}.json.gz`,
      start: snapshot.start, through: snapshot.through, excludedDelayedGames: snapshot.excludedDelayedGames,
      metrics: snapshot.metrics, leaguePA: snapshot.leaguePA}});
  } catch (error) { self.postMessage({error: error.message}); }
};

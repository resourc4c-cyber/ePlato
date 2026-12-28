'use strict';
const { initDatabase } = require('../server/src/db');
const { createApp } = require('../server/src/app');

const app = createApp();
let databaseReady;

module.exports = async function handler(req, res) {
  const url = new URL(req.url, 'http://vercel.local');
  const routedPath = url.searchParams.get('__eplato_path');
  if (routedPath !== null) {
    url.searchParams.delete('__eplato_path');
    const path = routedPath.split('/').map((segment) => encodeURIComponent(segment)).join('/');
    url.pathname = `/api/${path}`;
    req.url = `${url.pathname}${url.search}`;
  }

  if (!databaseReady) {
    databaseReady = initDatabase().catch((error) => {
      databaseReady = null;
      throw error;
    });
  }
  await databaseReady;
  return app(req, res);
};

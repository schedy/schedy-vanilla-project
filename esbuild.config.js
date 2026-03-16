
const path = require('path');
const civetPlugin = require('@danielx/civet/esbuild-plugin');
require("esbuild").build({
  entryPoints: [{in:"javascript/project.js",out:"project"},{in:"stylesheet/project.css",out:"project"}],
  bundle: true,
  logLevel: "verbose",
  format: 'esm',
  external: ["jquery","schedy","config","mithril","underscore"],
  define: {
    __ETHERPAD_SERVER__: JSON.stringify(process.env.ETHERPAD_SERVER || ""),
    __ETHERPAD_API_KEY__: JSON.stringify(process.env.ETHERPAD_API_KEY || ""),
    __SCHEDY_SERVER__: JSON.stringify(process.env.SCHEDY_SERVER || ""),
  },
  outdir: path.join(process.cwd(), "public/project/view"),
  absWorkingDir: path.join(process.cwd(), "app"),
  // custom plugins will be inserted is this array
  plugins: [civetPlugin],
}).catch(() => process.exit(1));

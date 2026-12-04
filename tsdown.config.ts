import { clientBundle } from './shared/tsdown.client.ts'

// The client bundle registers itself with `window.__ModuleLoader__.load`,
// whose `id` MUST equal the package name of the active Loader row. Keep this
// string in sync with package.json and cordis.patch.yml.
export default clientBundle('@koco-co/dsh-ocgo-usage', ['src/index.ts'], {
  lib: {
    // The host half resolves cordis and the web-server route seam at runtime
    // from the dsh profile tree, not from this repo's install. Their built
    // declarations carry .ts-suffixed relative imports rolldown cannot
    // follow, so they stay external.
    external: ['@deepseek-ai/cordis', '@deepseek-ai/dsh-host-webserver'],
  },
})

import { Config } from '@remotion/cli/config'
// The cloud container's Chromium (no download needed).
Config.setBrowserExecutable(process.env.REMOTION_BROWSER ?? '/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell')
Config.setCrf(18)

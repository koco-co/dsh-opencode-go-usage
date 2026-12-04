#!/usr/bin/env node
// Remove generated output before a build so artefacts from removed source files never linger in
// lib/ (the directory is committed, so stale chunks would otherwise be published).

import { rmSync } from 'node:fs'

rmSync(new URL('../lib', import.meta.url), { recursive: true, force: true })

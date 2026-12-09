// SPDX-FileCopyrightText: 2026 Consiglio Nazionale delle Ricerche
// SPDX-License-Identifier: AGPL-3.0-or-later

import { bootstrapApplication } from '@angular/platform-browser';

import { buildAppConfig } from './app/app.config';
import { App } from './app/app';
import { loadRuntimeConfig } from './app/runtime-config';

loadRuntimeConfig()
  .then((runtimeConfig) => bootstrapApplication(App, buildAppConfig(runtimeConfig)))
  .catch((err: unknown) => console.error(err));

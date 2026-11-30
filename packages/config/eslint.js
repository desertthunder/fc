import path from 'node:path';
import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import svelte from 'eslint-plugin-svelte';
import { defineConfig, includeIgnoreFile } from 'eslint/config';
import globals from 'globals';
import ts from 'typescript-eslint';

/**
 * Build the ESLint config shared by every workspace.
 *
 * @param {string} rootDir Absolute path of the repo root, used to find `.gitignore` and tsconfigs.
 */
export const createConfig = (rootDir) =>
	defineConfig(
		includeIgnoreFile(path.resolve(rootDir, '.gitignore')),
		js.configs.recommended,
		ts.configs.recommendedTypeChecked,
		svelte.configs.recommended,
		prettier,
		svelte.configs.prettier,
		{
			languageOptions: {
				parserOptions: { projectService: true, tsconfigRootDir: rootDir },
				globals: { ...globals.browser, ...globals.node }
			},
			rules: {
				'no-undef': 'off'
			}
		},
		{
			files: ['**/*.svelte', '**/*.svelte.ts', '**/*.svelte.js'],
			languageOptions: {
				parserOptions: {
					projectService: true,
					extraFileExtensions: ['.svelte'],
					parser: ts.parser
				}
			}
		},
		{
			files: ['**/*.js'],
			extends: [ts.configs.disableTypeChecked]
		}
	);

import { definePreview, ReactRenderer } from "@storybook/react-vite";
import { themes } from 'storybook/theming';
import { DocsContainer } from '@storybook/addon-docs/blocks';
import { http, HttpResponse, passthrough } from 'msw';
import { initialize, mswLoader } from 'msw-storybook-addon';
import { OdinErrorContext } from '../lib/components/OdinErrorContext';
import { apiVersionHandler, getHandler, getHandlerUpdate, putHandler, putHandlerUpdate } from './stories.mock';

import 'bootstrap/dist/css/bootstrap.min.css';
import type { ParamNode } from '../lib/components/AdapterEndpoint';
import addonA11y from "@storybook/addon-a11y";
import addonDocs from "@storybook/addon-docs";
import addonThemes, { withThemeByDataAttribute } from "@storybook/addon-themes";


/*
 * Initializes MSW
 * See https://github.com/mswjs/msw-storybook-addon#configuring-msw
 * to learn how to customize it
 */
initialize({
  quiet: true,
  serviceWorker: {
    //change URL to support MSW mocking on Github Pages, the ./ in front is IMPORTANT
    //otherwise it looks for the file in the root of the organisation Github Page, which doesn't exist
    url: "./mockServiceWorker.js"
  },
  onUnhandledRequest: "bypass"
});

const ThemedDocsContainer: typeof DocsContainer = (props) => {

  return (
    <DocsContainer {...props} />
  )
}

export default definePreview({
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    msw: {
      handlers: [
        http.get("/lib/assets/*", passthrough),
        http.get("/lib/components/*", passthrough),
        http.all("/index.json", passthrough),
        http.all("*/storybook-stories.js*", passthrough),
        // API version checking
        http.get<{ port: string }>("http://localhost\\::port/api", apiVersionHandler),
        // pre Odin 2.0 GET/PUT requests
        http.get<{ adapter: string }>("http://localhost:1337/api/0.1/:adapter", getHandler),
        http.get<{ adapter: string, path: string[] }>("http://localhost:1337/api/0.1/:adapter/:path+", getHandler),
        http.put<{ adapter: string }, ParamNode>("http://localhost:1337/api/0.1/:adapter", putHandler),
        http.put<{ adapter: string, path: string[] }, ParamNode>("http://localhost:1337/api/0.1/:adapter/:path+", putHandler),
        http.get<{ adapter: string }>("http://localhost:1337/api/:adapter", () => { return HttpResponse.error() }),

        // Odin 2.0 GET/PUT requests. Note different path (no API version)
        http.get<{ adapter: string }>("http://localhost:1338/api/:adapter", getHandlerUpdate),
        http.get<{ adapter: string, path: string[] }>("http://localhost:1338/api/:adapter/:path+", getHandlerUpdate),
        http.put<{ adapter: string }, ParamNode>("http://localhost:1338/api/:adapter", putHandlerUpdate),
        http.put<{ adapter: string, path: string[] }, ParamNode>("http://localhost:1338/api/:adapter/:path+", putHandlerUpdate),

      ]
    },
    docs: {
      theme: themes.normal,
      codePanel: true,
      source: {
        excludeDecorators: false,
        language: "tsx",
        transform: async (source: string) => {

          if (source.includes("args: {")) {
            return "INVALID";
          }

          const prettier = await import('prettier/standalone');
          const prettierPluginBabel = await import('prettier/plugins/babel');
          const prettierPluginEstree = await import('prettier/plugins/estree');

          return prettier.format(source,
            {
              parser: 'babel-ts',
              plugins: [prettierPluginBabel, prettierPluginEstree],
              printWidth: 100,
              objectWrap: "collapse"
            }
          )
        }
      }
    },
    backgrounds: {
      options: {
        "auto": {
          name: "Auto",
          value: "var(--bs-body-bg)"
        }
      }
    }
  },
  initialGlobals: {
    backgrounds: {value : "auto"}
  },
  decorators: [
    (Story) => {
      return (
          <OdinErrorContext>
            <Story />
          </OdinErrorContext>
      )
    },
    withThemeByDataAttribute<ReactRenderer>({
      themes: {
        light: 'light',
        dark: 'dark',
      },
      defaultTheme: window.matchMedia('(prefers-color-scheme: dark)').matches ? "dark" : "light",
      attributeName: "data-bs-theme"
    })
  ],
  tags: ['autodocs'],
  loaders: [mswLoader],
  addons: [addonA11y(), addonDocs(), addonThemes()]
});
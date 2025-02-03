import { defineVuetifyConfiguration } from "vuetify-nuxt-module/custom-configuration";


export default defineVuetifyConfiguration({
  theme: {
    defaultTheme: 'blueTheme',
    themes: {
      blueTheme: {
        dark: false,
        colors: {
          primary: '#8BD5EC',
          secondary: '#4298EE',
          background: '#4298EE',
          // surface: '#4298EE',
        },
      }
    },

  }
})
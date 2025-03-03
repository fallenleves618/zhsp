import { defineVuetifyConfiguration } from "vuetify-nuxt-module/custom-configuration";
// import "@mdi/font/css/materialdesignicons.css"; // Ensure you are using css-loader
export default defineVuetifyConfiguration({
  locale: {
    locale: "zhHans",
    fallback: "en",
    messages: {
      zhHans: {
        datePicker: {
          title: "日期选择器",
          header: "选择日期",
          nextMonth: "下个月",
          prevMonth: "上个月",
        },
      },
    },
  },
  localeMessages: ["zhHans", "pl"],
  theme: {
    defaultTheme: "blueTheme",
    themes: {
      blueTheme: {
        dark: false,
        colors: {
          primary: "#8BD5EC",
          secondary: "#4298EE",
        },
      },
    },
  },
  defaults: {
    global: {
      rounded: "lg",
    },
    VBtn: {
      // class: 'blue-btn'
      activeColor: "secondary",
    },
    VTabs: {
      color: "secondary",
    },
    VIcon: {},
    VCardTitle: {},
  },
  icons: { defaultSet: "mdi" },
});

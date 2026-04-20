var logger = require("./utils/logger");

App({
  globalData: {
    apiBaseUrl: "https://kuroneko.chat/pynah",
  },

  onError: function (err) {
    logger.error("APP", "globalError", err);
  },

  onUnhandledRejection: function (res) {
    logger.error(
      "APP",
      "unhandledRejection",
      (res.reason && res.reason.message) || String(res.reason)
    );
  },
});

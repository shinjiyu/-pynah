var app = getApp();
var logger = require("./logger");

function getBaseUrl() {
  return app.globalData.apiBaseUrl;
}

function getAudioUrl(filename) {
  return getBaseUrl() + "/audio/" + filename;
}

function getConfig() {
  return new Promise(function (resolve, reject) {
    var url = getBaseUrl() + "/api/v1/config";
    wx.request({
      url: url,
      method: "GET",
      success: function (res) {
        if (res.statusCode === 200) {
          logger.info(
            "API",
            "config loaded, categories=" + (res.data.categories || []).length
          );
          resolve(res.data);
        } else {
          logger.error("API", "config HTTP " + res.statusCode, url);
          reject(new Error("HTTP " + res.statusCode));
        }
      },
      fail: function (err) {
        logger.error("API", "config request fail", err.errMsg || String(err));
        reject(err);
      },
    });
  });
}

module.exports = {
  getBaseUrl: getBaseUrl,
  getAudioUrl: getAudioUrl,
  getConfig: getConfig,
};

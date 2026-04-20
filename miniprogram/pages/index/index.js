var AudioManager = require("../../utils/audio");
var api = require("../../utils/api");
var storage = require("../../utils/storage");
var defaultData = require("../../data/default-sounds");
var logger = require("../../utils/logger");

var audioManager = new AudioManager(5);
var fileManager = wx.getFileSystemManager();
var AUDIO_CACHE_DIR = wx.env.USER_DATA_PATH + "/audio";

Page({
  data: {
    statusBarHeight: 20,
    navHeight: 80,
    categories: [],
    activeCategory: 0,
    showFavorites: false,
    currentSounds: [],
    playingId: null,
    favoritesMap: {},
    loading: true,
    downloadingId: null,
    downloadProgress: 0,
  },

  soundsConfig: null,

  onLoad: function () {
    wx.showShareMenu({
      withShareTicket: true,
      menus: ["shareAppMessage", "shareTimeline"],
    });
    this._initNavBar();
    this._ensureAudioDir();
    this.refreshFavorites();
    this.loadData();
  },

  onShareAppMessage: function () {
    return {
      title: "电子八哥 - 超有趣的音效板",
      path: "/pages/index/index",
      imageUrl: "/images/share.jpg",
    };
  },

  onShareTimeline: function () {
    return {
      title: "电子八哥 - 超有趣的音效板",
      imageUrl: "/images/share.jpg",
    };
  },

  _initNavBar: function () {
    var sys = wx.getSystemInfoSync();
    var menu = wx.getMenuButtonBoundingClientRect();
    var gap = menu.top - sys.statusBarHeight;
    this.setData({
      statusBarHeight: sys.statusBarHeight,
      navHeight: sys.statusBarHeight + gap + menu.height + gap + 8,
    });
  },

  _ensureAudioDir: function () {
    try {
      fileManager.mkdirSync(AUDIO_CACHE_DIR, true);
    } catch (e) {
      logger.warn("INDEX", "mkdirSync fail", e.message || String(e));
    }
  },

  _getCachedPath: function (filename) {
    var path = AUDIO_CACHE_DIR + "/" + filename;
    try {
      fileManager.accessSync(path);
      return path;
    } catch (e) {
      return null;
    }
  },

  _playFromPath: function (soundId, localPath) {
    var that = this;
    that.setData({ playingId: soundId });
    audioManager.play(localPath, {
      onEnded: function () {
        if (that.data.playingId === soundId) that.setData({ playingId: null });
      },
      onError: function () {
        if (that.data.playingId === soundId) that.setData({ playingId: null });
        wx.showToast({ title: "播放失败", icon: "none" });
      },
    });
  },

  onShow: function () {
    this.refreshFavorites();
    if (this.data.showFavorites) this.showFavoriteSounds();
  },

  loadData: function () {
    var that = this;
    that.setData({ loading: true });
    api
      .getConfig()
      .then(function (config) {
        wx.setStorageSync("sounds_config", config);
        that.applyConfig(config);
      })
      .catch(function (err) {
        logger.warn(
          "INDEX",
          "config fetch failed, using fallback",
          (err && err.message) || String(err)
        );
        var cached = wx.getStorageSync("sounds_config");
        that.applyConfig(cached || defaultData);
      });
  },

  applyConfig: function (config) {
    this.soundsConfig = config;
    var categories = config.categories || [];
    this.setData({ categories: categories, loading: false });
    if (categories.length > 0) this.switchCategory(0);
  },

  switchCategory: function (index) {
    var cat = this.soundsConfig.categories[index];
    if (!cat) return;
    var color = cat.color;
    var sounds = [];
    for (var i = 0; i < cat.sounds.length; i++) {
      var s = cat.sounds[i];
      sounds.push({
        id: s.id,
        name: s.name,
        emoji: s.emoji,
        filename: s.filename,
        url: s.url || "",
        duration: s.duration,
        color: color,
      });
    }
    this.setData({
      activeCategory: index,
      showFavorites: false,
      currentSounds: sounds,
    });
  },

  showFavoriteSounds: function () {
    var favoriteIds = storage.getFavorites();
    var allSounds = [];
    var config = this.soundsConfig;
    if (!config) return;
    config.categories.forEach(function (cat) {
      cat.sounds.forEach(function (s) {
        if (favoriteIds.indexOf(s.id) !== -1) {
          allSounds.push({
            id: s.id,
            name: s.name,
            emoji: s.emoji,
            filename: s.filename,
            url: s.url || "",
            duration: s.duration,
            color: cat.color,
          });
        }
      });
    });
    this.setData({
      activeCategory: -1,
      showFavorites: true,
      currentSounds: allSounds,
    });
  },

  refreshFavorites: function () {
    var list = storage.getFavorites();
    var map = {};
    list.forEach(function (id) {
      map[id] = true;
    });
    this.setData({ favoritesMap: map });
  },

  onCategoryTap: function (e) {
    this.switchCategory(e.currentTarget.dataset.index);
  },

  onFavoriteTap: function () {
    if (this.data.showFavorites) {
      this.switchCategory(0);
    } else {
      this.showFavoriteSounds();
    }
  },

  onSoundPlay: function (e) {
    var sound = e.detail.sound;
    var url = sound.url || api.getAudioUrl(sound.filename);
    var that = this;

    var cached = this._getCachedPath(sound.filename);
    if (cached) {
      this._playFromPath(sound.id, cached);
      return;
    }

    that.setData({ downloadingId: sound.id, downloadProgress: 0 });
    var savePath = AUDIO_CACHE_DIR + "/" + sound.filename;

    var task = wx.downloadFile({
      url: url,
      success: function (res) {
        if (res.statusCode === 200) {
          try {
            fileManager.saveFileSync(res.tempFilePath, savePath);
          } catch (e) {
            logger.error(
              "INDEX",
              "saveFile fail " + sound.filename,
              e.message || String(e)
            );
          }
          that.setData({ downloadingId: null, downloadProgress: 0 });
          that._playFromPath(sound.id, savePath);
        } else {
          logger.error("INDEX", "download HTTP " + res.statusCode, url);
          that.setData({ downloadingId: null, downloadProgress: 0 });
          wx.showToast({ title: "下载失败", icon: "none" });
        }
      },
      fail: function (err) {
        logger.error(
          "INDEX",
          "download fail " + sound.filename,
          err.errMsg || String(err)
        );
        that.setData({ downloadingId: null, downloadProgress: 0 });
        wx.showToast({ title: "下载失败", icon: "none" });
      },
    });

    task.onProgressUpdate(function (res) {
      that.setData({ downloadProgress: res.progress });
    });
  },

  onSoundToggleFavorite: function (e) {
    var sound = e.detail.sound;
    if (this.data.favoritesMap[sound.id]) {
      storage.removeFavorite(sound.id);
      wx.showToast({ title: "已取消收藏", icon: "none" });
    } else {
      storage.addFavorite(sound.id);
      wx.showToast({ title: "已收藏", icon: "none" });
    }
    this.refreshFavorites();
    if (this.data.showFavorites) this.showFavoriteSounds();
  },

  onUnload: function () {
    audioManager.stopAll();
  },
});

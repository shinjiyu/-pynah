var FAVORITES_KEY = "dp_favorites";

function getFavorites() {
  return wx.getStorageSync(FAVORITES_KEY) || [];
}

function addFavorite(soundId) {
  var favorites = getFavorites();
  if (favorites.indexOf(soundId) === -1) {
    favorites.push(soundId);
    wx.setStorageSync(FAVORITES_KEY, favorites);
  }
}

function removeFavorite(soundId) {
  var favorites = getFavorites();
  var idx = favorites.indexOf(soundId);
  if (idx !== -1) {
    favorites.splice(idx, 1);
    wx.setStorageSync(FAVORITES_KEY, favorites);
  }
}

function isFavorite(soundId) {
  return getFavorites().indexOf(soundId) !== -1;
}

module.exports = {
  getFavorites: getFavorites,
  addFavorite: addFavorite,
  removeFavorite: removeFavorite,
  isFavorite: isFavorite,
};

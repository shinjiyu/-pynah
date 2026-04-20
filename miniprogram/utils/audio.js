var logger = require("./logger");

function AudioManager(poolSize) {
  this.poolSize = poolSize || 5;
  this.pool = [];
  this.index = 0;
  this._initPool();
}

AudioManager.prototype._initPool = function () {
  for (var i = 0; i < this.poolSize; i++) {
    this.pool.push(wx.createInnerAudioContext());
  }
};

AudioManager.prototype.play = function (url, callbacks) {
  var ctx = this.pool[this.index];
  ctx.offEnded();
  ctx.offError();
  ctx.stop();
  ctx.src = url;

  if (callbacks) {
    if (callbacks.onEnded) ctx.onEnded(callbacks.onEnded);
    if (callbacks.onError) {
      ctx.onError(function (err) {
        logger.error(
          "AUDIO",
          "playback error",
          url + " | " + (err.errMsg || err.errCode || JSON.stringify(err))
        );
        callbacks.onError(err);
      });
    }
  }

  ctx.play();
  this.index = (this.index + 1) % this.poolSize;
  return ctx;
};

AudioManager.prototype.stopAll = function () {
  for (var i = 0; i < this.pool.length; i++) {
    this.pool[i].stop();
  }
};

AudioManager.prototype.destroy = function () {
  for (var i = 0; i < this.pool.length; i++) {
    this.pool[i].destroy();
  }
  this.pool = [];
};

module.exports = AudioManager;

var rt = wx.getRealtimeLogManager ? wx.getRealtimeLogManager() : null;

function _tag(tag) {
  if (rt) rt.addFilterMsg(tag);
}

module.exports = {
  info: function (tag, msg, extra) {
    _tag(tag);
    if (rt) rt.info("[" + tag + "]", msg, extra !== undefined ? extra : "");
  },
  warn: function (tag, msg, extra) {
    _tag(tag);
    if (rt) rt.warn("[" + tag + "]", msg, extra !== undefined ? extra : "");
  },
  error: function (tag, msg, extra) {
    _tag(tag);
    if (rt) rt.error("[" + tag + "]", msg, extra !== undefined ? extra : "");
  },
};

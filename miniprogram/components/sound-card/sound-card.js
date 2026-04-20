Component({
  properties: {
    sound: { type: Object, value: {} },
    color: { type: String, value: "#999999" },
    playing: { type: Boolean, value: false },
    favorited: { type: Boolean, value: false },
    downloading: { type: Boolean, value: false },
    progress: { type: Number, value: 0 },
  },

  methods: {
    onTap: function () {
      if (this.data.downloading) return;
      this.triggerEvent("play", { sound: this.data.sound });
    },
    onLongPress: function () {
      this.triggerEvent("togglefavorite", { sound: this.data.sound });
    },
  },
});

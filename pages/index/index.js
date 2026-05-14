const characters = [
  {
    id: "dragon",
    name: "Laughing Dragon",
    videoSrc: "/assets/videos/dragon.mp4",
    audioSrc: "/assets/audio/dragon.mp3",
    poster: "/assets/images/dragon-poster.png",
    freezeTime: 2.4
  }
];

Page({
  data: {
    characters,
    currentIndex: 0,
    currentCharacter: characters[0],
    playState: "idle"
  },

  videoContext: null,
  audioContext: null,
  runtimeState: "idle",
  isSwitching: false,

  onReady() {
    this.videoContext = wx.createVideoContext("characterVideo", this);
    this.createAudioContext(this.data.currentCharacter);
  },

  onUnload() {
    this.destroyAudioContext();
  },

  handleCharacterTap() {
    if (this.isSwitching) {
      return;
    }

    if (this.runtimeState === "laughing") {
      this.freezeCharacter();
      return;
    }

    this.startLaughing();
  },

  handleNextCharacter() {
    const nextIndex = (this.data.currentIndex + 1) % this.data.characters.length;
    this.switchCharacter(nextIndex);
  },

  handleRandomCharacter() {
    const total = this.data.characters.length;
    if (total <= 1) {
      this.switchCharacter(0);
      return;
    }

    let nextIndex = this.data.currentIndex;
    while (nextIndex === this.data.currentIndex) {
      nextIndex = Math.floor(Math.random() * total);
    }

    this.switchCharacter(nextIndex);
  },

  startLaughing() {
    const audio = this.ensureAudioContext();
    if (!audio || !this.videoContext) {
      return;
    }

    this.safeStopAudio();
    audio.seek(0);
    this.videoContext.seek(0);
    this.runtimeState = "laughing";

    this.setData({ playState: "laughing" }, () => {
      this.videoContext.play();
      audio.play();
    });
  },

  freezeCharacter() {
    const { currentCharacter } = this.data;

    this.safeStopAudio();

    if (this.videoContext) {
      this.videoContext.pause();
      this.videoContext.seek(currentCharacter.freezeTime);
    }

    this.runtimeState = "frozen";
    this.setData({ playState: "frozen" });
  },

  switchCharacter(nextIndex) {
    if (this.isSwitching) {
      return;
    }

    const nextCharacter = this.data.characters[nextIndex];
    if (!nextCharacter) {
      return;
    }

    this.isSwitching = true;
    this.runtimeState = "idle";
    this.safeStopAudio();

    if (this.videoContext) {
      this.videoContext.pause();
    }

    this.destroyAudioContext();

    this.setData(
      {
        currentIndex: nextIndex,
        currentCharacter: nextCharacter,
        playState: "idle"
      },
      () => {
        this.videoContext = wx.createVideoContext("characterVideo", this);
        this.createAudioContext(nextCharacter);

        if (this.videoContext) {
          this.videoContext.pause();
          this.videoContext.seek(nextCharacter.freezeTime);
        }

        this.isSwitching = false;
      }
    );
  },

  createAudioContext(character) {
    const audio = wx.createInnerAudioContext();
    audio.autoplay = false;
    audio.loop = true;
    audio.src = character.audioSrc;
    audio.onError((error) => {
      console.warn("Audio playback error:", error);
    });

    this.audioContext = audio;
  },

  ensureAudioContext() {
    if (!this.audioContext) {
      this.createAudioContext(this.data.currentCharacter);
    }

    return this.audioContext;
  },

  safeStopAudio() {
    const audio = this.audioContext;
    if (!audio) {
      return;
    }

    try {
      audio.stop();
      audio.seek(0);
    } catch (error) {
      console.warn("Audio stop error:", error);
    }
  },

  destroyAudioContext() {
    const audio = this.audioContext;
    if (!audio) {
      return;
    }

    try {
      audio.stop();
      audio.destroy();
    } catch (error) {
      console.warn("Audio destroy error:", error);
    }

    this.audioContext = null;
  }
});

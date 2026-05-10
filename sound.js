const sounds = {
    eat: new Audio('sounds/eat.wav'),
    end: new Audio('sounds/end.mp3'),
    meow: new Audio('sounds/meow.ogg'),
    music: new Audio('sounds/music.wav'),
    powerUp: new Audio('sounds/power up.wav'),
    squeak: new Audio('sounds/squeak.wav')
};


Object.keys(sounds).forEach(key => {
    sounds[key].loop = false;
    sounds[key].volume = 1.0;
});

sounds.music.loop = true;
sounds.music.volume = 0.2;

function playSound(name) {
    if (sounds[name]) {
        const s = sounds[name];

        s.pause();
        s.currentTime = 0;
        s.loop = false;

        let playPromise = s.play();

        if (name === 'eat') {
            setTimeout(() => {
                s.pause();
                s.currentTime = 0;
            }, 500);
        }

        if (playPromise !== undefined) {
            playPromise.catch(e => console.warn(`${name} hang hiba:`, e));
        }
    }
}

function startBackgroundMusic() {
    if (sounds.music.paused) {
        sounds.music.play();
    }
}
const sounds = {
    click: new Audio("assets/sfx/click.ogg"),
    swap: new Audio("assets/sfx/swap.ogg"),
    complete: new Audio("assets/sfx/complete.ogg"),
    error: new Audio("assets/sfx/error.ogg"),
    warn: new Audio("assets/sfx/warn.ogg"),
    inform: new Audio("assets/sfx/info.ogg"),
    system: new Audio("assets/sfx/system.ogg")
};

function playFile(file) {
    const baseAudio = sounds[file];
    
    if (baseAudio && window.sfxOn) {
        const audio = baseAudio.cloneNode();
        audio.volume = window.sfxVol;
        audio.play().catch(err => console.warn("Audio playback blocked:", err));
    } else if (!baseAudio) {
        consoles.error("Invalid Argument Passed.");
    }
}
function sendClick(){
    playFile("click");
}
function sendSwap(){
    playFile("swap");
}
function sendComplete(){
    playFile("complete");
}
function sendError(){
    playFile("error");
}
function sendWarn(){
    playFile("warn");
}
function sendSys(){
    playFile("system");
}
function sendInfo(){
    playFile("inform");
}